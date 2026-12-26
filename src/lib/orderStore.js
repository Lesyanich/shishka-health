/*
  The guest's order, kept on their own device.

  A refresh, a language switch (a full page load, see i18n/index.js) or an
  accidental Back used to empty the order. It is now written to localStorage and
  read back on load. It expires after 12 hours, so yesterday's lunch is not
  waiting in today's order. Nothing leaves the device, and every accessor is
  wrapped: private mode simply behaves as before.
*/
const KEY = "shk-order";
const VERSION = 1;
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

const validLine = (l) =>
  l && typeof l.id === "string" && Number(l.qty) > 0 &&
  ((l.kind === "dish" && l.dish?.id) || (l.kind === "bundle" && Array.isArray(l.children)));

export function readOrder(now = Date.now()) {
  const none = { lines: [], note: "" };
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (o?.v !== VERSION || !(now - o.at < MAX_AGE_MS) || !Array.isArray(o.lines)) return none;
    return { lines: o.lines.filter(validLine), note: typeof o.note === "string" ? o.note : "" };
  } catch {
    return none;
  }
}

export function writeOrder({ lines, note }) {
  try {
    if (lines.length === 0 && !note) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ v: VERSION, at: Date.now(), lines, note }));
  } catch {
    /* private mode / quota: the order lives in memory only */
  }
}

/*
  Bring stored lines up to date with the menu on screen: today's price, today's
  availability, and names in the language the guest is reading now.

  `live` says whether `dishes` came from the database. The build-time snapshot
  can be days old, so a dish missing from IT is not evidence of anything: lines
  are only dropped against live data. Bundles carry their own computed price and
  are left as they are.

  Returns { lines, dropped }.
*/
export function syncLines(lines, dishes, live) {
  const byId = new Map((dishes ?? []).map((d) => [d.id, d]));
  let dropped = 0;
  const out = [];
  for (const l of lines) {
    if (l.kind !== "dish") {
      out.push(l);
      continue;
    }
    const dish = byId.get(l.dish.id);
    const next = dish && !dish.comingSoon && dish.price != null ? refreshLine(l, dish) : null;
    if (next) out.push(next);
    else if (live) dropped += 1;
    else out.push(l);
  }
  return { lines: out, dropped };
}

function refreshLine(line, dish) {
  if (!line.config) return { ...line, dish };
  const options = [];
  let extra = 0;
  for (const o of line.config.options ?? []) {
    const group = dish.modifierGroups?.find((g) => (g.name_en ?? g.name) === o.groupEn);
    const opt = group?.options.find((x) => (x.name_en ?? x.name) === o.nameEn);
    if (!opt) return null; // a choice that no longer exists cannot be cooked
    const priceDelta = Number(opt.priceDelta) || 0;
    extra += priceDelta;
    options.push({ ...o, group: group.name, name: opt.name, priceDelta });
  }
  return {
    ...line,
    dish,
    config: { ...line.config, options },
    price: (Number(dish.price) || 0) + extra,
  };
}
