import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readOrder, syncLines, writeOrder } from "../lib/orderStore.js";

/*
  Lightweight order builder for the showcase site. No payment — guests assemble
  an order and see the running total, then pay at the counter. Lines are one of:
    - plain dish        (stacks by id)
    - configured dish   (build-your-own: chosen options + computed unit price)
    - manakish bundle   (its chosen items + computed price)
  Configured dishes and bundles never stack — each build is its own line.
*/

const CartContext = createContext(null);

const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `line-${Date.now()}-${Math.round(Math.random() * 1e6)}`;

export function CartProvider({ children }) {
  // Read once, on the first render, so the order is there in the first frame.
  const [stored] = useState(readOrder);
  const [lines, setLines] = useState(stored.lines);
  const [note, setNote] = useState(stored.note);
  // True when a stored dish had to be dropped because it is off the menu now.
  const [dropped, setDropped] = useState(false);

  useEffect(() => writeOrder({ lines, note }), [lines, note]);

  // Called by App whenever menu data lands (snapshot first, then live).
  const syncWithMenu = useCallback((dishes, live) => {
    setLines((prev) => {
      if (prev.length === 0) return prev;
      const next = syncLines(prev, dishes, live);
      if (next.dropped > 0) setDropped(true);
      return next.lines;
    });
  }, []);

  const api = useMemo(() => {
    // Plain dishes stack by id (but never merge into a configured line).
    // `qty` is for the dish sheet's stepper (SPEC §3). Calling this three times
    // would also work — a functional updater sees the previous result — but it
    // costs three renders and reads as a loop where the intent is a quantity.
    const addDish = (dish, qty = 1) =>
      setLines((prev) => {
        const n = Math.max(1, Math.round(Number(qty) || 1));
        const existing = prev.find((l) => l.kind === "dish" && !l.config && l.dish.id === dish.id);
        if (existing) {
          return prev.map((l) => (l.id === existing.id ? { ...l, qty: l.qty + n } : l));
        }
        return [...prev, { kind: "dish", id: newId(), dish, qty: n }];
      });

    // A build-your-own dish: carries its chosen options + the configured unit
    // price so the line bills the real total, not the bare base. Never stacks.
    // build = { options: [{group, name, priceDelta}], total, nutrition }
    // `nutrition` is the chosen add-ons' own КБЖУ (ModifierBuilder's
    // selectedNutrition), kept so the cart's "What you'll get" counts them.
    const addConfiguredDish = (dish, build, qty = 1) =>
      setLines((prev) => [
        ...prev,
        {
          kind: "dish",
          id: newId(),
          dish,
          qty: Math.max(1, Math.round(Number(qty) || 1)),
          config: { options: build?.options ?? [], nutrition: build?.nutrition ?? null },
          price: build?.total ?? (Number(dish.price) || 0),
        },
      ]);

    // children: [{ dish, qty, role: 'manakish' | 'sauce' }]
    // labelEn: the English set name for the counter (Cart.jsx shows it under
    // a translated label); omitted on the English site.
    const addBundle = (label, children, price, labelEn) =>
      setLines((prev) => [...prev, { kind: "bundle", id: newId(), label, labelEn, children, price, qty: 1 }]);

    const setQty = (id, qty) =>
      setLines((prev) => prev.flatMap((l) => (l.id !== id ? [l] : qty <= 0 ? [] : [{ ...l, qty }])));

    const remove = (id) => setLines((prev) => prev.filter((l) => l.id !== id));
    const clear = () => {
      setLines([]);
      setNote("");
      setDropped(false);
    };

    // Bundles + configured dishes carry an explicit unit price; plain dishes use
    // the dish's base price.
    const lineTotal = (l) => (l.price != null ? l.price : Number(l.dish?.price) || 0) * l.qty;
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const total = lines.reduce((s, l) => s + lineTotal(l), 0);

    // Dish ids currently in the order — lets the menu mark added items.
    const addedIds = new Set();
    for (const l of lines) {
      if (l.kind === "bundle") (l.children || []).forEach((c) => c.dish && addedIds.add(c.dish.id));
      else if (l.dish) addedIds.add(l.dish.id);
    }

    return { lines, note, setNote, dropped, syncWithMenu, count, total, addedIds, lineTotal, addDish, addConfiguredDish, addBundle, setQty, remove, clear };
  }, [lines, note, dropped, syncWithMenu]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
