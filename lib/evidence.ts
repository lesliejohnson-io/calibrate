import type { EvidenceCounts } from "./annotate";

/**
 * The calibration of evidence (calibrate-build-spec.md §5).
 *
 * Scope: the counts come from In the field and nothing else. The scale
 * grades empirical claims about the world. Design considerations are rules,
 * and a rule is Speculative because that is the right category for a rule,
 * not because its sourcing failed; counting them would penalise a pattern
 * for being a pattern. Frontmatter labels describe whole sections, not
 * claims, so they are out for the same reason.
 */

/**
 * The README lists the labels strongest first; these keep that order with
 * even spacing. Nothing stronger than that ordering stands behind them, so
 * they stay adjustable.
 */
export const EVIDENCE_WEIGHTS = {
  observed: 1,
  cited: 0.6,
  illustrative: 0.3,
  speculative: 0,
} as const;

/**
 * Below this many claims the fill is drawn at reduced opacity: a reading the
 * library declines to let anyone lean on.
 */
export const MIN_SOLID_CLAIMS = 3;

/**
 * The segments that take width, strongest first: the bar grows from its
 * firmest evidence outward. Speculative contributes nothing, so it has none.
 */
export const FILL_ORDER = ["observed", "cited", "illustrative"] as const;

export type Calibration = {
  counts: EvidenceCounts;
  total: number;
  /**
   * The score, 0 to 1, and the filled length of the bar. Each segment is
   * count x weight / total wide, so the segments sum to it.
   */
  score: number;
  /** Too few claims for the reading to bear weight. */
  thin: boolean;
};

/** One segment's width as a fraction of the track. */
export function segmentWidth(c: Calibration, k: (typeof FILL_ORDER)[number]): number {
  return (c.counts[k] * EVIDENCE_WEIGHTS[k]) / c.total;
}

/** Null when there are no labelled claims: nothing to calibrate. */
export function calibrate(counts: EvidenceCounts): Calibration | null {
  const total = counts.observed + counts.cited + counts.illustrative + counts.speculative;
  if (total === 0) return null;
  const score =
    (counts.observed * EVIDENCE_WEIGHTS.observed +
      counts.cited * EVIDENCE_WEIGHTS.cited +
      counts.illustrative * EVIDENCE_WEIGHTS.illustrative +
      counts.speculative * EVIDENCE_WEIGHTS.speculative) /
    total;
  return { counts, total, score, thin: total < MIN_SOLID_CLAIMS };
}

/** "3 observed · 1 cited", strongest first, zeros left out. */
export function mixLabel(counts: EvidenceCounts): string {
  return (["observed", "cited", "illustrative", "speculative"] as const)
    .filter((k) => counts[k] > 0)
    .map((k) => `${counts[k]} ${k}`)
    .join(" · ");
}
