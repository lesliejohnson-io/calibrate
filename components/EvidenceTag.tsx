import type { Evidence } from "@/lib/schema";
import { humanize } from "@/lib/format";

/**
 * The evidence label beside a section heading above the fold: the opening
 * story, the anti-pattern or the demo. The same underlined label an In the
 * field lead-in becomes, and the About page defines. Driven by the pattern's
 * `evidence:` block; a section with no label renders nothing.
 */
export function EvidenceTag({ level }: { level?: Evidence }) {
  if (!level) return null;
  return (
    <span className={`tag tag-evidence tag-${level}`}>
      <span className="sr-only">Evidence: </span>
      {humanize(level)}
      <span className="sr-only">.</span>
    </span>
  );
}
