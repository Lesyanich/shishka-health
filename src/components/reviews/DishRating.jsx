import { StarIcon } from "../Icons.jsx";
import { useReviews } from "../../state/reviews.jsx";
import { t, LANG } from "../../i18n/index.js";

const oneDecimal = new Intl.NumberFormat(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1, numberingSystem: "latn" });

/* "★ 4.7 (12)". Renders nothing for a dish nobody has rated. */
export function DishRating({ dishId }) {
  const r = useReviews().ratings?.get(dishId);
  if (!r) return null;
  const avg = oneDecimal.format(r.avg);
  return (
    <span className="shk-rating num" role="img" aria-label={t("review.average", { avg, n: r.count })}>
      <StarIcon size={14} />
      {avg} <small>({r.count})</small>
    </span>
  );
}

export function Stars({ rating }) {
  return (
    <span className="shk-rating" role="img" aria-label={t("review.stars", { n: rating })}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} size={14} className={n > rating ? "is-empty" : undefined} />
      ))}
    </span>
  );
}
