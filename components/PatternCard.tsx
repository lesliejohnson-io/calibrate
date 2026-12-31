import Link from "next/link";
import type { PatternCardData } from "@/lib/browse";
import { pad } from "@/lib/format";
import { MOMENT_SECTIONS } from "@/lib/schema";
import { DraftStatus } from "./StatusBadge";

/**
 * An index card (calibrate-build-spec.md §4), in two blocks that do not
 * interleave:
 *
 * - Content: number, name, the card intent, and the incident the pattern is
 *   anchored to. What the pattern is about.
 * - Apparatus, pinned to the bottom: the question. Where it sits.
 *
 * The incident line is a fixed-height slot on every card, so a grid where
 * only some patterns carry one does not go ragged. Where there is no
 * incident the slot stays empty, never filled with a placeholder. The whole
 * card is the link.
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
        {pattern.incident ? (
          <span className="hcard-incident">{pattern.incident}</span>
        ) : (
          <span className="hcard-incident" aria-hidden="true" />
        )}
      </span>
      <span className="hcard-foot">
        <span className="hcard-q">{MOMENT_SECTIONS[pattern.moment].name}</span>
      </span>
    </Link>
  );
}
