import Link from "next/link";
import type { PatternCardData } from "@/lib/browse";
import { pad } from "@/lib/format";
import { MOMENT_SECTIONS } from "@/lib/schema";
import { EvidenceCalibration } from "./EvidenceCalibration";
import { DraftStatus } from "./StatusBadge";

/**
 * An index card (calibrate-build-spec.md §4), in two blocks that do not
 * interleave:
 *
 * - Content: number, name, the card intent, and the incident the pattern is
 *   anchored to. What the pattern is about.
 * - Apparatus, pinned to the bottom: the evidence calibration and its claim
 *   count, then the question. How well sourced it is, and where it sits.
 *
 * The incident and the calibration are each left out where there is nothing
 * to show, never filled with a placeholder. The whole card is the link.
 */
export function PatternCard({ pattern }: { pattern: PatternCardData }) {
  return (
    <li className="hcard-item">
      <Link href={`/patterns/${pattern.slug}`} className="hcard">
        <span className="hcard-content">
          <span className="hcard-n">
            {pad(pattern.number)} <DraftStatus status={pattern.status} />
          </span>
          <span className="hcard-name">{pattern.name}</span>
          <span className="hcard-intent">{pattern.intent}</span>
          {pattern.incident && <span className="hcard-incident">{pattern.incident}</span>}
        </span>
        <span className="hcard-foot">
          <EvidenceCalibration calibration={pattern.calibration} />
          <span className="hcard-q">{MOMENT_SECTIONS[pattern.moment].name}</span>
        </span>
      </Link>
    </li>
  );
}
