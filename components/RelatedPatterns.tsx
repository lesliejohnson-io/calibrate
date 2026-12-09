import Link from "next/link";
import { pad, type RelationEntry } from "@/lib/patterns";
import { DraftStatus } from "./StatusBadge";

/**
 * Related patterns as one flat grid of compact cards (redesign-handoff.md
 * §3). Each card carries its own relationship — "Requires · 05" — so the
 * group headings are gone and the list reads straight through in one pass.
 *
 * Incoming edges are already inverted by `getRelationGroups`, so a card that
 * says "Required by" is reading an edge written once on the other pattern.
 *
 * No picture. Each card is text only: relationship and number, then the
 * status mark, then the name and the note. The reticle corners are drawn
 * in CSS on `.relation-card::before`.
 */
export function RelatedPatterns({ relations }: { relations: RelationEntry[] }) {
  return (
    <ul className="relations">
      {relations.map(({ key, label, pattern, note }) => {
        return (
          <li key={`${key}-${pattern.slug}`}>
            <Link href={`/patterns/${pattern.slug}`} className="relation-card">
              <span className="relation-body">
                <span className="relation-meta">
                  <span className="mono-label relation-label">
                    {label} · {pad(pattern.number)}
                  </span>
                  <DraftStatus status={pattern.status} />
                </span>
                <span className="relation-name">{pattern.name}</span>
                <span className="relation-note">{note}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
