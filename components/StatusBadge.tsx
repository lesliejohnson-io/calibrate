import { STATUS_DEFINITIONS, type Status } from "@/lib/schema";

const statusName = (status: Status) => status.charAt(0).toUpperCase() + status.slice(1);

/**
 * The status as a mark: a bare check for a reviewed pattern, and nothing for
 * a draft, which carries the word "Draft" instead (see StatusBadge).
 *
 * Type, not a shape. The thumbnails give circles, squares, diamonds and
 * triangles meanings (a circle is the human), so a status drawn as one of
 * them reads as part of the drawing. A check mark is typographic and isn't
 * part of that set.
 *
 * `stable` is reserved and no code treats it differently from `reviewed`, so
 * it draws the same check. `seed` never reaches a published page; it falls
 * through to the draft treatment. The mark is decorative: the words are in
 * the hidden label, and in the tooltip.
 */
export function StatusMark({ status }: { status: Status }) {
  if (!isChecked(status)) return null;
  return (
    <svg
      className="status-mark"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 8.6 6.4 12 13 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const isChecked = (status: Status) => status === "reviewed" || status === "stable";

/**
 * A pattern's status. Reviewed shows the check, and the word "Reviewed"
 * beside it when `showLabel` is set (the pattern page header). Draft always
 * shows the word "Draft", in the label face, because the word is clearer
 * than any symbol for "not yet checked".
 *
 * The hidden prefix makes it read as "Status: Draft". It is deliberately not
 * `role="status"`, which is a live region for content that changes.
 */
export function StatusBadge({ status, showLabel = false }: { status: Status; showLabel?: boolean }) {
  const visibleWord = showLabel || !isChecked(status);
  return (
    <span className="label status-badge" title={`${statusName(status)}: ${STATUS_DEFINITIONS[status]}`}>
      <StatusMark status={status} />
      {visibleWord ? (
        <span>
          <span className="sr-only">Status: </span>
          {statusName(status)}
        </span>
      ) : (
        <span className="sr-only">Status: {statusName(status)}</span>
      )}
    </span>
  );
}
