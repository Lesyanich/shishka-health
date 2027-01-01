import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { callTableOrder, placeTableOrder, readSession, writeSession } from "../lib/tableOrder.js";

/*
  The table this guest is sitting at, and the last order they sent from it.

  `seated` is false for everyone who did not scan a table code, and then nothing here
  runs: no request is made and the order drawer is the usual one.
*/

const TableOrderContext = createContext(null);

const SEAT_KEY = "shk-table";
const SENT_KEY = "shk-table-sent";
const ANSWERED = ["accepted", "declined", "cancelled", "paid"];
const GIVE_UP_MS = 15 * 60 * 1000;

function readSeat() {
  const fromUrl = new URLSearchParams(window.location.search).get("table");
  if (fromUrl == null) return readSession(SEAT_KEY);
  const seat = { table: fromUrl.slice(0, 20) };
  writeSession(SEAT_KEY, seat);
  return seat;
}

export function TableOrderProvider({ children }) {
  const [seat] = useState(readSeat);
  const [info, setInfo] = useState(null); // { on, tables } | null while unknown
  const [table, setTable] = useState(seat?.table ?? "");
  const [sent, setSent] = useState(() => (seat ? readSession(SENT_KEY) : null));

  const loadInfo = useCallback(async () => {
    const res = await callTableOrder({ action: "info" });
    setInfo({ on: res.on === true, tables: res.tables ?? [] });
  }, []);

  useEffect(() => {
    if (seat) loadInfo();
  }, [seat, loadInfo]);

  useEffect(() => writeSession(SENT_KEY, sent), [sent]);

  // Ask whether the shop has accepted: every 5 s for a minute, then every 15 s.
  const waitingId = sent && !ANSWERED.includes(sent.orderStatus) ? sent.id : null;
  const sentAt = sent?.at;
  useEffect(() => {
    if (!waitingId) return undefined;
    let timer;
    let stopped = false;
    const ask = async () => {
      if (document.visibilityState === "visible") {
        const res = await callTableOrder({ action: "status", id: waitingId });
        if (stopped) return;
        setSent((s) =>
          s?.id === waitingId ? { ...s, orderStatus: res.order_status ?? s.orderStatus, late: Date.now() - s.at > 180000 } : s,
        );
      }
      const waited = Date.now() - sentAt;
      if (!stopped && waited < GIVE_UP_MS) timer = setTimeout(ask, waited < 60000 ? 5000 : 15000);
    };
    timer = setTimeout(ask, 3000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [waitingId, sentAt]);

  const api = useMemo(() => {
    const place = async (cart) => {
      const res = await placeTableOrder({ table, lines: cart.lines, total: cart.total, note: cart.note });
      if (res.status === "ok") {
        setSent({ id: res.id, code: res.code, total: res.total, table, at: Date.now(), orderStatus: "new", late: false });
        cart.clear();
      } else if (res.status === "off") {
        loadInfo();
      }
      return res.status;
    };
    return {
      seated: !!seat,
      info,
      // A code for a table that no longer exists must not pick one for the guest.
      table: info?.tables.includes(table) ? table : "",
      setTable,
      sent,
      place,
    };
  }, [seat, info, table, sent, loadInfo]);

  return <TableOrderContext.Provider value={api}>{children}</TableOrderContext.Provider>;
}

export const useTableOrder = () => useContext(TableOrderContext);
