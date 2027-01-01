import { useState } from "react";
import { useTableOrder } from "../../state/tableOrder.jsx";
import { orderItems } from "../../lib/tableOrder.js";
import { t } from "../../i18n/index.js";

/* The dictionary key for where a sent order stands. */
export function sentState({ orderStatus, late }) {
  if (orderStatus === "accepted" || orderStatus === "paid") return "accepted";
  if (orderStatus === "declined" || orderStatus === "cancelled") return "declined";
  return late ? "late" : "waiting";
}

/* The order the guest already sent: its number, and whether the shop has answered. */
export function TableOrderSent({ currency }) {
  const { sent } = useTableOrder();
  if (!sent) return null;
  return (
    <div className="shk-cart__sent" role="status">
      <strong>{t("table.sentTitle", { code: sent.code, table: sent.table })}</strong>
      <span>{t(`table.${sentState(sent)}`, { total: `${currency}${sent.total}` })}</span>
    </div>
  );
}

const MENU_CHANGED = ["price_changed", "unavailable", "choices"];

/* Table picker and "Send order", in place of the chat buttons for a guest at a table. */
export function TableOrderSend({ cart, panel }) {
  const { info, table, setTable, place } = useTableOrder();
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState(null);

  if (!info) return null;
  if (!info.on || !orderItems(cart.lines)) return <p className="shk-cart__note">{t("table.closed")}</p>;

  const send = async () => {
    setSending(true);
    setProblem(null);
    const status = await place(cart);
    setSending(false);
    if (status !== "ok") setProblem(status);
  };
  const changed = MENU_CHANGED.includes(problem);
  const id = panel ? "shk-table-panel" : "shk-table";

  return (
    <div className="shk-cart__table">
      <label htmlFor={id}>{t("table.label")}</label>
      <select id={id} className="shk-cart__table-pick" value={table} onChange={(e) => setTable(e.target.value)}>
        <option value="" disabled>{t("table.pick")}</option>
        {info.tables.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
      {problem && (
        <p className="shk-cart__dropped" role="alert">
          {t(changed ? "table.changed" : problem === "busy" ? "table.busy" : "table.failed")}
        </p>
      )}
      {changed ? (
        <button type="button" className="shk-cart__send-btn" onClick={() => window.location.reload()}>
          {t("table.refresh")}
        </button>
      ) : (
        <button type="button" className="shk-cart__send-btn" disabled={!table || sending} onClick={send}>
          {t(sending ? "table.sending" : "table.send")}
        </button>
      )}
      <p className="shk-cart__note">{t("table.payNote")}</p>
    </div>
  );
}
