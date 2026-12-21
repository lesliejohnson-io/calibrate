import Link from "next/link";
import { pad, type RelationEntry } from "@/lib/patterns";
import { DraftStatus } from "./StatusBadge";

/**
 * Related patterns as one ruled list: the relationship and number, the name,
 * then the note. Each entry carries its own relationship — "In tension with
 * · 03" — so there are no group headings, and the list reads straight
 * through in one pass.
 *
 * Incoming edges are already inverted by `getRelationGroups`, so an entry
 * that says "Required by" is reading an edge written once on the other
 * pattern.
 */
export function RelatedPatterns({ relations }: { relations: RelationEntry[] }) {
  return (
    <ul className="pp-related">
      {relations.map(({ key, label, pattern, note }) => (
        <li key={`${key}-${pattern.slug}`}>
          <Link href={`/patterns/${pattern.slug}`} className="pp-related-link">
            <span className="pp-related-rel">
              {label} · {pad(pattern.number)} <DraftStatus status={pattern.status} />
            </span>
            <span className="pp-related-name">{pattern.name}</span>
            <span className="pp-related-note">{note}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
