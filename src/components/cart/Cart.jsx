import { useEffect, useRef, useState } from "react";
import { useCart } from "../../state/cart.jsx";
import { IconButton } from "../primitives/IconButton.jsx";
import { XIcon, BagIcon, WhatsAppIcon, LineIcon } from "../Icons.jsx";
import { CalorieDonut } from "../nutrition/CalorieDonut.jsx";
import { MacroBar } from "../nutrition/MacroBar.jsx";
import { BenefitPills } from "../menu/BenefitPills.jsx";
import { optimizedSrc } from "../../lib/img.js";
import { lineOrderUrl, whatsappOrderUrl } from "../../lib/orderMessage.js";
import { useTableOrder } from "../../state/tableOrder.jsx";
import { TableOrderSend, TableOrderSent, sentState } from "./TableOrder.jsx";
import { t, tp, LANG, DEFAULT_LANG } from "../../i18n/index.js";

// The guest shows this screen to the cashier, who reads the POS in English. In
// any other language each name gets its English original underneath, so the
// order can be rung up without guessing what "Цезарь с курицей" is.
const SHOW_EN = LANG !== DEFAULT_LANG;
function EnName({ text, of }) {
  if (!SHOW_EN || !text || text === of) return null;
  return <span className="shk-cart__en" lang="en">{text}</span>;
}

/*
  Order builder UI. An always-visible floating "Order" button (food-app style):
  shows "Order" when empty, or the item count + running total once dishes are
  added; tapping opens the order drawer. No payment — guests pay at the counter.

  The drawer mirrors the dish window: each line has a thumbnail, and the whole
  order rolls up into a nutrition donut + macro bars + the combined real-food
  benefit pills, so guests see what the order gives them.
*/

const round1 = (n) => Math.round(n * 10) / 10;
const dishThumb = (l) =>
  l.kind === "bundle" ? l.children?.[0]?.dish?.image_url : l.dish?.image_url;

// Roll the whole order up into totals + the union of its real-food benefits.
function orderInfo(lines) {
  let calories = 0, protein = 0, carbs = 0, fat = 0;
  const bm = new Map();
  const add = (dish, qty) => {
    if (!dish) return;
    calories += (Number(dish.calories) || 0) * qty;
    protein += (Number(dish.protein) || 0) * qty;
    carbs += (Number(dish.carbs) || 0) * qty;
    fat += (Number(dish.fat) || 0) * qty;
    (dish.benefits || []).forEach((b) => {
      if (!bm.has(b.slug)) bm.set(b.slug, { slug: b.slug, label: b.label, icon: b.icon, tone: b.tone });
    });
  };
  for (const l of lines) {
    if (l.kind === "bundle") (l.children || []).forEach((c) => add(c.dish, (c.qty || 1) * l.qty));
    else {
      add(l.dish, l.qty);
      // A build adds its chosen options on top of the base dish — otherwise a
      // smoothie with yogurt, whey and fruit read as the bare 114 kcal base.
      const n = l.config?.nutrition;
      if (n) {
        calories += (Number(n.calories) || 0) * l.qty;
        protein += (Number(n.protein) || 0) * l.qty;
        carbs += (Number(n.carbs) || 0) * l.qty;
        fat += (Number(n.fat) || 0) * l.qty;
      }
    }
  }
  const benefits = [...bm.values()];
  const proteinPill = benefits.find((b) => b.slug === "protein");
  if (proteinPill) proteinPill.value = `${Math.round(protein)} ${t("unit.g")}`;
  return { calories: Math.round(calories), protein: round1(protein), carbs: round1(carbs), fat: round1(fat), benefits };
}

function Thumb({ src }) {
  return (
    <span className="shk-cart__thumb">
      {src ? <img src={optimizedSrc(src, 128)} alt="" loading="lazy" /> : <span className="shk-cart__thumb-ph" aria-hidden="true" />}
    </span>
  );
}

/* The order lines + the "what you'll get" roll-up. Shared by the mobile drawer
   and the desktop panel (SPEC §5): same order, same arithmetic, two frames. */
function OrderLines({ cart, info, currency }) {
  return (
    <div className="shk-cart__scroll">
      {cart.dropped && <p className="shk-cart__dropped" role="status">{t("cart.dropped")}</p>}
      <ul className="shk-cart__lines">
        {cart.lines.map((l) => (
          <li key={l.id} className="shk-cart__line">
            {l.kind === "bundle" ? (
              <div className="shk-cart__line-main">
                <div className="shk-cart__line-lead">
                  <Thumb src={dishThumb(l)} />
                  <div className="shk-cart__line-info">
                    <span className="shk-cart__line-name">{l.label}</span>
                    <EnName text={l.labelEn} of={l.label} />
                    <ul className="shk-cart__sub">
                      {l.children.map((c, i) => (
                        <li key={`${c.dish.id}-${i}`}>
                          {c.qty}× {c.dish.name}
                          {c.role === "sauce" ? t("cart.free") : ""}
                          <EnName text={c.dish.name_en} of={c.dish.name} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="shk-cart__line-right">
                  <span className="shk-cart__line-price num">{currency}{cart.lineTotal(l)}</span>
                  <button type="button" className="shk-cart__rm" onClick={() => cart.remove(l.id)}>
                    {t("cart.remove")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="shk-cart__line-main">
                <div className="shk-cart__line-lead">
                  <Thumb src={dishThumb(l)} />
                  <div className="shk-cart__line-info">
                    <span className="shk-cart__line-name">{l.dish.name}</span>
                    <EnName text={l.dish.name_en} of={l.dish.name} />
                    {l.config?.options?.length > 0 && (
                      <ul className="shk-cart__sub">
                        {l.config.options.map((o, i) => (
                          <li key={`${o.name}-${i}`}>
                            {o.priceDelta > 0
                              ? `+ ${o.name} (${currency}${o.priceDelta})`
                              : o.name}
                            <EnName text={o.nameEn} of={o.name} />
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className="shk-cart__line-unit num">
                      {currency}{l.price != null ? l.price : l.dish.price}
                    </span>
                  </div>
                </div>
                <div className="shk-cart__stepper">
                  <button type="button" aria-label={t("cart.decrease")} onClick={() => cart.setQty(l.id, l.qty - 1)}>–</button>
                  <span className="num">{l.qty}</span>
                  <button type="button" aria-label={t("cart.increase")} onClick={() => cart.setQty(l.id, l.qty + 1)}>+</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      {(info.calories > 0 || info.benefits.length > 0) && (
        <div className="shk-cart__nutri-wrap">
          <div className="shk-dlg__section-label">{t("cart.whatYouGet")}</div>
          {info.calories > 0 && (
            <div className="shk-cart__nutri">
              <CalorieDonut kcal={info.calories} protein={info.protein} carbs={info.carbs} fat={info.fat} size={104} thickness={11} />
              <div className="shk-cart__nutri-bars">
                <MacroBar protein={info.protein} carbs={info.carbs} fat={info.fat} />
              </div>
            </div>
          )}
          <BenefitPills benefits={info.benefits} />
        </div>
      )}
    </div>
  );
}

/*
  Note, total, and the ways to hand the order over: send it on WhatsApp or LINE, or
  show this screen at the counter. Shared by the drawer and the panel, so desktop
  guests can leave an allergy note too.

  Both are plain links that open a chat with the order written out in English
  (lib/orderMessage.js). LINE is phone only: its link does nothing in LINE for PC. The guest presses send there; the site sends
  nothing and takes no payment.
*/
function OrderFoot({ cart, info, currency, panel = false }) {
  const { note, setNote } = cart;
  const { seated } = useTableOrder();
  const lineUrl = panel ? null : lineOrderUrl(cart, currency);
  const noteId = panel ? "shk-order-note-panel" : "shk-order-note";
  return (
    <footer className="shk-cart__foot">
      <div className="shk-cart__comment">
        <label htmlFor={noteId}>{t("cart.noteLabel")}</label>
        <textarea
          id={noteId}
          className="shk-cart__comment-input"
          rows={2}
          placeholder={t("cart.notePlaceholder")}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <div className="shk-cart__total-row">
        <span>{t("cart.total")}</span>
        <span className="shk-cart__total-num num">{currency}{cart.total}</span>
      </div>
      {panel && info.calories > 0 && (
        <div className="shk-cart__total-row shk-cart__total-row--kcal">
          <span>{t("card.kcal")}</span>
          <span className="num">{info.calories}</span>
        </div>
      )}
      {seated ? (
        <TableOrderSend cart={cart} panel={panel} />
      ) : (
        <>
          {lineUrl && <p className="shk-cart__send-label">{t("cart.sendOn")}</p>}
          <div className="shk-cart__send">
            {lineUrl && (
              <a className="shk-cart__send-btn" href={lineUrl} target="_blank" rel="noopener noreferrer">
                <LineIcon />
                LINE
              </a>
            )}
            <a className="shk-cart__send-btn" href={whatsappOrderUrl(cart, currency)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              {lineUrl ? "WhatsApp" : t("cart.whatsapp")}
            </a>
          </div>
          <p className="shk-cart__note">{t("cart.sendHint")}</p>
          <p className="shk-cart__note">{note.trim() ? t("cart.payNoteWithNote") : t("cart.payNote")}</p>
        </>
      )}
      <button type="button" className="shk-cart__clear" onClick={cart.clear}>{t("cart.clear")}</button>
    </footer>
  );
}

/*
  The order, in one of two placements (SPEC §5).

    variant="fab"    (default) the floating order bar + the drawer it opens.
                     The mobile placement, and what the site shipped before.
    variant="panel"  the desktop right column: the same order, always open,
                     sticky, no scrim and no close button — there is nothing to
                     close, it is part of the page (§4.6).

  The bar's copy is §8's: "Your order · Empty" when there is nothing in it,
  "3 items · ฿447" once there is. It pulses once when a dish lands, because on a
  13-screen menu the bar is often the only part of the page that changed.
*/
export function Cart({ currency = "฿", variant = "fab" }) {
  const cart = useCart();
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const empty = cart.count === 0;
  const { sent } = useTableOrder();
  const info = orderInfo(cart.lines);

  // Pulse on a RISING count only: removing a line is not something to celebrate,
  // and re-pulsing on every render would make the bar twitch.
  const prevCount = useRef(cart.count);
  useEffect(() => {
    if (cart.count > prevCount.current) {
      setPulse(true);
      const id = setTimeout(() => setPulse(false), 520);
      prevCount.current = cart.count;
      return () => clearTimeout(id);
    }
    prevCount.current = cart.count;
  }, [cart.count]);

  if (variant === "panel") {
    return (
      <aside className="shk-cart shk-cart--panel" aria-labelledby="order-title">
        <header className="shk-cart__head">
          <h2 className="shk-cart__title" id="order-title">{t("cart.title")}</h2>
          {!empty && <span className="shk-cart__head-total num">{currency}{cart.total}</span>}
        </header>

        <TableOrderSent currency={currency} />
        {empty ? (
          <div className="shk-cart__empty">
            <span className="shk-cart__empty-icon"><BagIcon /></span>
            {!sent && <p className="shk-cart__empty-sub">{t("cart.emptyHint")}</p>}
          </div>
        ) : (
          <>
            <OrderLines cart={cart} info={info} currency={currency} />
            <OrderFoot cart={cart} info={info} currency={currency} panel />
          </>
        )}
      </aside>
    );
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          className={`shk-orderfab ${empty ? "shk-orderfab--empty" : ""}${pulse ? " is-pulse" : ""}`}
          onClick={() => setOpen(true)}
          aria-label={empty ? (sent ? t(`table.bar.${sentState(sent)}`, { code: sent.code }) : t("cart.start")) : t("cart.viewAria", { n: cart.count, total: `${currency}${cart.total}` })}
        >
          <span className="shk-orderfab__icon"><BagIcon /></span>
          {empty ? (
            <span className="shk-orderfab__label">{sent ? t(`table.bar.${sentState(sent)}`, { code: sent.code }) : t("order.empty")}</span>
          ) : (
            <span className="shk-orderfab__label">
              {tp("order.filled", cart.count, { total: `${currency}${cart.total}` })}
            </span>
          )}
        </button>
      )}

      {open && (
        <div className="shk-cart__scrim" onClick={() => setOpen(false)}>
          <aside className="shk-cart" role="dialog" aria-modal="true" aria-label={t("cart.title")} onClick={(e) => e.stopPropagation()}>
            <header className="shk-cart__head">
              <h2 className="shk-cart__title">{t("cart.title")}</h2>
              <IconButton label={t("cart.close")} variant="solid" onClick={() => setOpen(false)}>
                <XIcon />
              </IconButton>
            </header>

            <TableOrderSent currency={currency} />
            {empty && (
              <div className="shk-cart__empty">
                {!sent && (
                  <>
                    <span className="shk-cart__empty-icon"><BagIcon /></span>
                    <p className="shk-cart__empty-title">{t("cart.emptyTitle")}</p>
                    <p className="shk-cart__empty-sub">{t("cart.emptyHint")}</p>
                  </>
                )}
                <button type="button" className="shk-cart__empty-btn" onClick={() => setOpen(false)}>
                  {t("cart.browse")}
                </button>
              </div>
            )}

            {!empty && (<>
              <OrderLines cart={cart} info={info} currency={currency} />

              <OrderFoot cart={cart} info={info} currency={currency} />
            </>)}
          </aside>
        </div>
      )}
    </>
  );
}
