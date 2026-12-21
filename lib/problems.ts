/**
 * The problem pills on the home page (calibrate-build-spec.md §4): problems
 * as an operator's team would put them, not topics, each answered by a few
 * patterns. Clicking one filters the grid to those patterns, in this order.
 *
 * Hand-written. The wording has been reviewed; the mapping is the spec's
 * and is still waiting on review.
 *
 * Every pattern is reachable from at least one pill.
 *
 * Patterns are named by slug, not number, so a renumbering cannot quietly
 * point a pill at the wrong pattern. A slug that is not a pattern fails the
 * build (`resolveProblems`), and so does a pattern no pill reaches.
 */
export const PROBLEMS: { question: string; patterns: string[] }[] = [
  {
    question: "Operators ignore our alarms",
    patterns: ["alert-triage", "explainable-fault", "mode-awareness"],
  },
  {
    question: "Nobody can tell who is in control",
    patterns: ["mode-awareness", "handoff", "return-of-control", "shared-mental-model"],
  },
  {
    question: "We can't stop it cleanly",
    patterns: ["stop-anywhere", "return-of-control", "graceful-degradation"],
  },
  {
    question: "It fails without saying so",
    patterns: ["explainable-fault", "graceful-degradation", "glass-box"],
  },
  {
    question: "Operators trust it more than they should",
    patterns: ["capability-disclosure", "glass-box", "intent-preview", "appropriate-friction"],
  },
  {
    question: "The operator is not ready when it hands over",
    patterns: ["readiness-check", "handoff", "operator-to-operator-handover"],
  },
  {
    question: "We cannot reconstruct what happened",
    patterns: ["provenance-log", "learning-loop"],
  },
];

/** The map, checked against the library. Throws on a slug that is not a pattern. */
export function resolveProblems(slugs: string[]): typeof PROBLEMS {
  const known = new Set(slugs);
  const missing = PROBLEMS.flatMap((p) =>
    p.patterns.filter((s) => !known.has(s)).map((s) => `"${p.question}" names "${s}"`),
  );
  if (missing.length > 0) {
    throw new Error(`lib/problems.ts: not a pattern:\n  ${missing.join("\n  ")}`);
  }
  const reached = new Set(PROBLEMS.flatMap((p) => p.patterns));
  const unreached = slugs.filter((s) => !reached.has(s));
  if (unreached.length > 0) {
    throw new Error(`lib/problems.ts: no pill reaches ${unreached.join(", ")}`);
  }
  return PROBLEMS;
}
