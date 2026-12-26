import { VENUE } from "./venue.js";

/*
  The order as a chat message, for WhatsApp or LINE.

  Always in ENGLISH, whatever language the guest reads: the team rings it up on
  an English till (the same reason Cart.jsx prints the English name under a
  translated one). It only opens the chat app with the text filled in; the guest
  presses send, so nothing is ordered by a stray tap here.
*/
export function orderMessage({ lines, total, note }, currency = "฿") {
  const out = ["Hello SHiSHKA! I would like to order:", ""];
  for (const l of lines) {
    const unit = l.price != null ? l.price : Number(l.dish?.price) || 0;
    const name = l.kind === "bundle" ? l.labelEn ?? l.label : l.dish.name_en ?? l.dish.name;
    out.push(`${l.qty} x ${name} - ${currency}${unit * l.qty}`);
    if (l.kind === "bundle") {
      for (const c of l.children) out.push(`   - ${c.qty} x ${c.dish.name_en ?? c.dish.name}`);
    }
    for (const o of l.config?.options ?? []) out.push(`   - ${o.nameEn ?? o.name}`);
  }
  out.push("", `Total: ${currency}${total}`);
  if (note?.trim()) out.push("", `Note: ${note.trim()}`);
  return out.join("\n");
}

/*
  LINE's documented form: opens the chat with an OFFICIAL account, text filled in.
  It works in the phone apps only, not LINE for PC, so the desktop panel does not
  offer it. null while VENUE.lineId is empty, and then no button is drawn.
  https://developers.line.biz/en/docs/messaging-api/using-line-url-scheme/
*/
export function lineOrderUrl(order, currency) {
  if (!VENUE.lineId) return null;
  return `https://line.me/R/oaMessage/${encodeURIComponent(VENUE.lineId)}/?${encodeURIComponent(orderMessage(order, currency))}`;
}

export function whatsappOrderUrl(order, currency) {
  return `https://wa.me/${VENUE.whatsapp}?text=${encodeURIComponent(orderMessage(order, currency))}`;
}
