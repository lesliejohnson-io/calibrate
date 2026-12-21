import Link from "next/link";
import type { PatternCardData } from "@/lib/browse";
import { pad } from "@/lib/format";
import { MOMENT_SECTIONS } from "@/lib/schema";
import { DraftStatus } from "./StatusBadge";

/**
 * An index card (calibrate-build-spec.md §4): number, name, the one-sentence
 * card intent, and the question the pattern answers pinned to the bottom.
 * The whole card is the link.
 *
 * No picture: the name and the sentence carry the card.
 */
export function PatternCard({ pattern }: { pattern: PatternCardData }) {
  return (
    <li className="hcard-item">
      <Link href={`/patterns/${pattern.slug}`} className="hcard">
        <span className="hcard-n">
          {pad(pattern.number)} <DraftStatus status={pattern.status} />
        </span>
        <span className="hcard-name">{pattern.name}</span>
        <span className="hcard-intent">{pattern.intent}</span>
        <span className="hcard-foot">
          <span className="hcard-q">{MOMENT_SECTIONS[pattern.moment].name}</span>
        </span>
      </Link>
    </li>
  );
}
