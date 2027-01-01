import { supabase } from "./supabase.js";

/*
  Dish ratings and comments (shishka-os mig 696).

  Reading is plain PostgREST: anon sees published rows only. Sending goes to the OS
  edge function `dish-review`, which checks the receipt and does the writing (repo
  boundary: this site stores nothing itself).
*/

/** Map of dish id -> { avg, count }, or null when ratings are not available. */
export async function loadRatings() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("dish_ratings")
    .select("nomenclature_id, rating_avg, rating_count");
  if (error) return null;
  return new Map(data.map((r) => [r.nomenclature_id, { avg: Number(r.rating_avg), count: r.rating_count }]));
}

/** The latest published comments of one dish. */
export async function loadComments(dishId) {
  const { data } = await supabase
    .from("dish_reviews")
    .select("id, rating, comment, guest_name, created_at")
    .eq("nomenclature_id", dishId)
    .not("comment", "is", null)
    .order("created_at", { ascending: false })
    .limit(20);
  return data ?? [];
}

/** -> { status: "ok" | "not_found" | "busy" | "error", dishes?, saved? } */
export async function callReview(body) {
  const { data, error } = await supabase.functions.invoke("dish-review", { body });
  return error || !data?.status ? { status: "error" } : data;
}

/** "฿1,250.50" -> 1250.5; null when it is not an amount. */
export function parseTotal(text) {
  const s = text.replace(/[฿,\s]/g, "");
  return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : null;
}
