import { useRef, useState } from "react";
import { IconButton } from "../primitives/IconButton.jsx";
import { XIcon, StarIcon } from "../Icons.jsx";
import { useModal } from "../../hooks/useModal.js";
import { callReview, parseTotal } from "../../lib/reviews.js";
import { VENUE } from "../../lib/venue.js";
import { t } from "../../i18n/index.js";

/*
  Rate your food. Two steps: the receipt (number + total, checked against the till by
  shishka-os), then stars and an optional comment for each dish on it.

  A tap on the scrim does not close it: a guest half way through a comment would lose it.
  ✕ and Escape do.
*/

function StarInput({ name, label, value, onChange }) {
  return (
    <fieldset className="shk-stars">
      <legend className="shk-stars__legend">{label}</legend>
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className={n <= value ? "is-on" : undefined}>
          <input type="radio" name={name} checked={value === n} onChange={() => onChange(n)} aria-label={t("review.stars", { n })} />
          <StarIcon size={30} />
        </label>
      ))}
    </fieldset>
  );
}

export function ReviewForm({ dishes, onClose }) {
  const dialogRef = useRef(null);
  useModal(true, dialogRef, onClose);

  const [receipt, setReceipt] = useState("");
  const [total, setTotal] = useState("");
  const [found, setFound] = useState(null); // dishes on the receipt not rated yet
  const [marks, setMarks] = useState({}); // dish id -> { rating, comment }
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);

  const rated = Object.entries(marks).filter(([, m]) => m.rating);
  const mark = (id, patch) => {
    setProblem(null);
    setMarks((cur) => ({ ...cur, [id]: { ...cur[id], ...patch } }));
  };

  const send = async (body) => {
    setBusy(true);
    setProblem(null);
    const answer = await callReview({ ...body, receipt, total: parseTotal(total) }).catch(() => ({ status: "error" }));
    setBusy(false);
    if (answer.status === "ok") return answer;
    setProblem(t(`review.problem.${answer.status}`));
    return null;
  };

  const checkReceipt = async (e) => {
    e.preventDefault();
    if (parseTotal(total) == null) return setProblem(t("review.problem.total"));
    const answer = await send({ action: "check" });
    if (!answer) return;
    const open = new Set(answer.dishes.filter((d) => !d.rated).map((d) => d.id));
    const list = dishes.filter((d) => open.has(d.id));
    if (list.length) setFound(list);
    else setProblem(t("review.problem.nothing"));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!rated.length) return setProblem(t("review.problem.stars"));
    const answer = await send({
      action: "submit",
      name,
      reviews: rated.map(([id, m]) => ({ id, rating: m.rating, comment: m.comment || null })),
    });
    if (answer) setDone(true);
  };

  return (
    <div className="shk-dlg__scrim">
      <div className="shk-dlg shk-review" ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="review-title">
        <header className="shk-review__head">
          <h2 id="review-title">{done ? t("review.thanks") : t("review.open")}</h2>
          <IconButton label={t("review.close")} variant="solid" onClick={onClose}><XIcon /></IconButton>
        </header>

        {done ? (
          <div className="shk-review__body" role="status">
            {rated.some(([, m]) => m.comment?.trim()) && <p>{t("review.thanksComment")}</p>}
            <a className="shk-dlg__add shk-review__google" href={VENUE.googleReview} target="_blank" rel="noopener noreferrer">
              {t("visit.googleReview")}
            </a>
          </div>
        ) : !found ? (
          <form className="shk-review__body" onSubmit={checkReceipt}>
            <p>{t("review.receiptHint")}</p>
            <label>
              {t("review.receipt")}
              <input value={receipt} onChange={(e) => setReceipt(e.target.value)} required maxLength={32} autoComplete="off" dir="ltr" placeholder="1-1234" />
            </label>
            <label>
              {t("review.total")}
              <input value={total} onChange={(e) => setTotal(e.target.value)} required maxLength={12} inputMode="decimal" autoComplete="off" dir="ltr" placeholder="฿" />
            </label>
            {problem && <p className="shk-review__problem" role="alert">{problem}</p>}
            <button type="submit" className="shk-dlg__add" disabled={busy}>{t("review.find")}</button>
          </form>
        ) : (
          <form className="shk-review__body" onSubmit={submit}>
            {found.map((d) => (
              <div key={d.id} className="shk-review__dish">
                <StarInput name={`stars-${d.id}`} label={d.name} value={marks[d.id]?.rating ?? 0} onChange={(rating) => mark(d.id, { rating })} />
                {marks[d.id]?.rating && (
                  <textarea
                    rows={2}
                    maxLength={500}
                    dir="auto"
                    aria-label={t("review.commentFor", { name: d.name })}
                    placeholder={t("review.comment")}
                    value={marks[d.id]?.comment ?? ""}
                    onChange={(e) => mark(d.id, { comment: e.target.value })}
                  />
                )}
              </div>
            ))}
            <label>
              {t("review.name")}
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="given-name" dir="auto" />
            </label>
            <p className="shk-review__fine">{t("review.public")}</p>
            {problem && <p className="shk-review__problem" role="alert">{problem}</p>}
            <button type="submit" className="shk-dlg__add" disabled={busy}>{t("review.send")}</button>
          </form>
        )}
      </div>
    </div>
  );
}
