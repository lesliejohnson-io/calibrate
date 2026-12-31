import Link from "next/link";
import type { PatternCardData } from "@/lib/browse";
import { pad } from "@/lib/format";
import { MOMENT_SECTIONS } from "@/lib/schema";
import { DraftStatus } from "./StatusBadge";

/**
 * An index card (calibrate-build-spec.md §4), in two blocks that do not
 * interleave:
 *
 * - Content: number, name and the card intent. What the pattern is about.
 * - Apparatus, pinned to the bottom: the question. Where it sits.
 *
 * No incident line: only a few patterns have an anchor incident, and a line
 * on some cards and not others read as a gap in the rest. The pattern page
 * opens with its incident. The whole card is the link.
 *
 * The card is the link alone; the grid supplies the list item around it, so
 * it can animate the item.
 */
export function PatternCard({ pattern }: { pattern: PatternCardData }) {
  return (
    <Link href={`/patterns/${pattern.slug}`} className="hcard">
      <span className="hcard-content">
        <span className="hcard-n">
          {pad(pattern.number)} <DraftStatus status={pattern.status} />
        </span>
        <span className="hcard-name">{pattern.name}</span>
        <span className="hcard-intent">{pattern.intent}</span>
      </span>
      <span className="hcard-foot">
        <span className="hcard-q">{MOMENT_SECTIONS[pattern.moment].name}</span>
      </span>
    </Link>
  );
}
