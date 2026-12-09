import { STATUS_DEFINITIONS, type Status } from "@/lib/schema";

const statusName = (status: Status) => status.charAt(0).toUpperCase() + status.slice(1);

/**
 * A pattern's status, marked only where it is the exception (SPEC.md,
 * Marking conventions). Nearly every pattern is reviewed, so a reviewed or
 * stable pattern carries no marker anywhere: not on its card, not in Related
 * patterns, not in its page header. Only a draft is marked, with the word,
 * not an icon, because "Draft" is unambiguous and a symbol is not.
 *
 * It takes the treatment of the DRAFT tag beside a section heading: mono,
 * small, muted, dashed. The hidden prefix makes it read as "Status: Draft".
 * A `seed` never reaches a published page; if one did, it would be marked
 * the same way.
 */
export function DraftStatus({ status }: { status: Status }) {
  if (status === "reviewed" || status === "stable") return null;
  return (
    <span
      className="draft-tag status-draft"
      title={`${statusName(status)}: ${STATUS_DEFINITIONS[status]}`}
    >
      <span className="sr-only">Status: </span>
      {statusName(status)}
    </span>
  );
}
