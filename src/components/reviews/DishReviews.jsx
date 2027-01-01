import { useEffect, useState } from "react";
import { DishRating, Stars } from "./DishRating.jsx";
import { loadComments } from "../../lib/reviews.js";
import { useReviews } from "../../state/reviews.jsx";
import { t, LANG } from "../../i18n/index.js";

const day = new Intl.DateTimeFormat(LANG, { day: "numeric", month: "short", year: "numeric", calendar: "gregory", numberingSystem: "latn" });

/* Guest reviews inside the dish dialog: the average, the comments, and the way in to the form. */
export function DishReviews({ dishId, onRate }) {
  const { ratings } = useReviews();
  const available = ratings != null;
  const count = ratings?.get(dishId)?.count ?? 0;
  const [comments, setComments] = useState([]);

  useEffect(() => {
    setComments([]);
    if (!count) return;
    let live = true;
    loadComments(dishId).then((c) => live && setComments(c)).catch(() => {});
    return () => { live = false; };
  }, [dishId, count]);

  if (!available) return null;
  return (
    <div className="shk-reviews">
      <div className="shk-dlg__section-label">{t("review.title")}</div>
      {count ? <DishRating dishId={dishId} /> : <p className="shk-reviews__none">{t("review.none")}</p>}
      {comments.length > 0 && (
        <ul className="shk-reviews__list">
          {comments.map((c) => (
            <li key={c.id}>
              <Stars rating={c.rating} />
              {/* Shown in the language the guest wrote it in. */}
              <p dir="auto">{c.comment}</p>
              <small>
                {c.guest_name && <><bdi>{c.guest_name}</bdi>, </>}
                {day.format(new Date(c.created_at))}
              </small>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="shk-reviews__rate" onClick={onRate}>{t("review.open")}</button>
    </div>
  );
}
