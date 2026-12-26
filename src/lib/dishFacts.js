/*
  Facts the menu page asks about a dish or a section, in one place so the page,
  the badges and the dialog cannot answer them differently.

  Everything here is computed from fields the site already reads (see
  contracts/menu-contract.json). No new column, no tag the data does not have.
*/

/*
  High protein — ONE rule, used by the DishCard badge and by the benefit chip in
  the dialog (lib/benefits.js imports it). SPEC §7: `protein >= 30`, computed.

  The `high-protein` TAG is deliberately not used: 16 live dishes clear 30 g and
  not one of them carries it, so reading the tag would hide the badge almost
  everywhere. Cleaning the tag up is the CEO's deferred data job (SPEC §9); when
  it happens, this stays the rule and the tag stays unread.
*/
export const HIGH_PROTEIN_G = 30;

export function isHighProtein(protein) {
  const g = typeof protein === "object" && protein !== null ? protein.protein : protein;
  return g != null && Number(g) >= HIGH_PROTEIN_G;
}

/*
  Seafood.

  TRUE means "this dish is known to contain seafood, or offers it as its protein". It does NOT mean the
  rest of the menu is seafood-free, and this helper must not be used as if it
  did: 8 of 81 live dishes carry `allergen-fish` or `allergen-shellfish`, there
  is no crustacean tag in the data at all, and `fn_dish_allergen_status` reports
  40 of 81 dishes as `confident: false` with BOM lines nobody has reviewed. An
  exclusion filter that hides 8 dishes promises the guest that the other 73 are
  safe, which the data cannot support — see SPEC §7.

  So: fine for labelling a dish, not fine as an allergen guarantee.
*/
const SEAFOOD_ALLERGENS = new Set([
  "allergen-fish",
  "allergen-shellfish",
  // Not in the data today. Listed so that tagging a prawn dish correctly in the
  // admin panel is all it takes for this to start working.
  "allergen-crustacean",
  "allergen-mollusc",
]);

/*
  The tags alone missed half the seafood: on 2026-12-26 two shrimp dishes and both
  bowls with a shrimp or crab protein carried no seafood tag. So the dish's own
  English words count too, and so do the options of a REQUIRED protein group.
  "Caesar" is a seafood word because our Caesar dressing is made with anchovy.
  Optional extras do not count: nearly every dish can have shrimp added.

  Still positive only. A miss here means "not listed", never "free of".
*/
const SEAFOOD_WORDS = /\b(shrimps?|prawns?|crab|fish|salmon|tuna|anchov(?:y|ies)|squid|seafood|caesar)\b/i;

export function detectSeafood({ allergens = [], texts = [], modifierGroups = [] }) {
  return (
    allergens.some((slug) => SEAFOOD_ALLERGENS.has(slug)) ||
    texts.some((s) => SEAFOOD_WORDS.test(s ?? "")) ||
    modifierGroups.some(
      (g) => (g.minSelect ?? 0) > 0 && /protein/i.test(g.name) &&
        g.options.some((o) => SEAFOOD_WORDS.test(o.name)),
    )
  );
}

// Computed once from the English rows in hooks/useMenu.js, before translation.
export function isSeafood(dish) {
  return dish?.seafood ?? detectSeafood({ allergens: dish?.allergens });
}

/*
  The price printed on the card: the default-configured total where a dish has
  default add-ons (a dip with its bun, ฿111 + ฿38 = ฿149), else the base price.

  ONE definition, used by the card AND by the price filter, so the two cannot
  disagree. `dishPrice` below is a different thing (it prefers the build-your-own
  "from" floor) and is for section headers; filtering "Under ฿150" by it would
  hide a dish whose card plainly says ฿139.
*/
export function cardPrice(dish) {
  const p = dish?.priceDefault ?? dish?.price;
  return p == null ? null : Number(p);
}

// What the guest would actually pay for this dish: the price the card shows.
// A dish configured with default add-ons headlines base + defaults; a
// build-your-own dish with a required group and no default headlines its floor.
export function dishPrice(dish) {
  const p = dish?.priceDefault ?? dish?.priceFrom ?? dish?.price;
  return p == null ? null : Number(p);
}

/*
  "from ฿…" for a section header (SPEC §2). Coming-soon dishes are skipped:
  they have no Add button, so quoting their price would be quoting something the
  guest cannot buy. A section whose dishes are ALL coming soon returns null,
  which is what makes the header read "Coming soon" instead of a price.
*/
export function minPrice(items) {
  let min = null;
  for (const d of items ?? []) {
    if (d?.comingSoon) continue;
    const p = dishPrice(d);
    if (p == null) continue;
    if (min == null || p < min) min = p;
  }
  return min;
}

/*
  The section header's "from ฿…": the cheapest thing the section is ABOUT. Sides
  parked in a section ("Make it a meal" under Wraps) do not count, or a hash brown
  makes it read "Wraps from ฿45" when the cheapest wrap is ฿120. Matched on
  `category_code`, like the dips rule in lib/menuSections.js.
*/
const SIDE_CODES = /^KP-FIN-WRP-MEAL/;

export function sectionFromPrice(items) {
  const mains = (items ?? []).filter((d) => !SIDE_CODES.test(d?.category_code ?? ""));
  return minPrice(mains.length > 0 ? mains : items);
}

// Counts are no longer shown to the guest (SPEC §2: they are volatile and a
// small number undersells a category), but code still needs them for ordering
// and empty checks.
export function countOf(items) {
  return (items ?? []).length;
}

export function allComingSoon(items) {
  return (items ?? []).length > 0 && items.every((d) => d?.comingSoon);
}
