import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadRatings } from "../lib/reviews.js";

/*
  Ratings for the whole menu, and the switch that opens the rating form.

  `ratings` is null until they load, and stays null when the database has no ratings
  yet or cannot be reached. Everything about ratings hides on null, so the menu never
  offers a form that cannot be sent.
*/
const ReviewsContext = createContext({ ratings: null, formOpen: false, setFormOpen: () => {} });
export const useReviews = () => useContext(ReviewsContext);

export function ReviewsProvider({ children }) {
  const [ratings, setRatings] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  useEffect(() => {
    let live = true;
    loadRatings().then((r) => live && setRatings(r)).catch(() => {});
    return () => { live = false; };
  }, []);
  const value = useMemo(() => ({ ratings, formOpen, setFormOpen }), [ratings, formOpen]);
  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}
