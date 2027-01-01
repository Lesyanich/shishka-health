import { supabase } from "./supabase.js";
import { LANG } from "../i18n/index.js";

/*
  Ordering from a table (shishka-os mig 697).

  The QR code on a table opens the site with ?table=4. The order goes to the OS edge
  function `table-order`, which checks it, prices it from the database and stores it
  (repo boundary: this site stores nothing itself). It rings on the staff screen.
*/

/** -> the function's answer, or { status: "error" } when it could not be reached. */
export async function callTableOrder(body) {
  if (!supabase) return { status: "error" };
  const { data, error } = await supabase.functions.invoke("table-order", { body });
  return error || !data ? { status: "error" } : data;
}

/*
  Order lines in the shape the function takes. Options travel by their ENGLISH names,
  which is how the database knows them. null when a line is a bundle: those are priced
  on the page only, so they are ordered at the counter.
*/
export function orderItems(lines) {
  if (lines.some((l) => l.kind !== "dish")) return null;
  return lines.map((l) => ({
    id: l.dish.id,
    qty: l.qty,
    options: (l.config?.options ?? []).map((o) => ({ group: o.groupEn ?? o.group, name: o.nameEn ?? o.name })),
  }));
}

/*
  One id per order, kept until it is sent. If the answer is lost on a bad connection and
  the guest taps again, the same id goes out and the shop still gets one order.
*/
const KEY = "shk-table-send";

export async function placeTableOrder({ table, lines, total, note }) {
  const order = { table, items: orderItems(lines), total, note: note.trim() || null, lang: LANG };
  const sig = JSON.stringify(order);
  const kept = readSession(KEY);
  const key = kept?.sig === sig ? kept.key : crypto.randomUUID();
  writeSession(KEY, { key, sig });
  const res = await callTableOrder({ action: "place", key, ...order });
  if (res.status === "ok") writeSession(KEY, null);
  return res;
}

/* sessionStorage: a table lasts as long as the tab the guest opened by scanning. */
export function readSession(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function writeSession(key, value) {
  try {
    if (value == null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: kept in memory only */
  }
}
