/**
 * The symptom pills on the home page (calibrate-build-spec.md §4): what is
 * going wrong, as an operator's team would put it, each answered by a few
 * patterns. Clicking one filters the grid to those patterns, in this order,
 * and scrolls to it.
 *
 * Hand-written. Eight symptoms, so the hero sits as two rows of four. The
 * wording and the mapping were confirmed by Leslie on 2026-12-31.
 *
 * Every pattern is reachable from at least one symptom.
 *
 * Patterns are named by slug, not number, so a renumbering cannot quietly
 * point a pill at the wrong pattern. A slug that is not a pattern fails the
 * build (`resolveSymptoms`), and so does a pattern no symptom reaches.
 */
export type Symptom = { symptom: string; patterns: string[] };

export const SYMPTOMS: Symptom[] = [
  {
    symptom: "Our alarms get ignored",
    patterns: ["alert-triage", "explainable-fault"],
  },
  {
    symptom: "Nobody can tell who's in control",
    patterns: ["mode-awareness", "handoff", "return-of-control", "shared-mental-model"],
  },
  {
    symptom: "It won't stop cleanly",
    patterns: ["stop-anywhere", "return-of-control", "graceful-degradation"],
  },
  {
    symptom: "It fails without saying so",
    patterns: ["explainable-fault", "graceful-degradation", "glass-box"],
  },
  {
    symptom: "Operators trust it too much",
    patterns: ["capability-disclosure", "glass-box", "intent-preview", "appropriate-friction"],
  },
  {
    symptom: "Handoffs catch operators cold",
    patterns: ["readiness-check", "handoff", "operator-to-operator-handover"],
  },
  {
    symptom: "Operators can't tell what mode it's in",
    patterns: ["mode-awareness", "shared-mental-model"],
  },
  {
    symptom: "We can't reconstruct what happened",
    patterns: ["provenance-log", "learning-loop"],
  },
];

/** The map, checked against the library. Throws on a slug that is not a pattern. */
export function resolveSymptoms(slugs: string[]): Symptom[] {
  const known = new Set(slugs);
  const missing = SYMPTOMS.flatMap((s) =>
    s.patterns.filter((p) => !known.has(p)).map((p) => `"${s.symptom}" names "${p}"`),
  );
  if (missing.length > 0) {
    throw new Error(`lib/symptoms.ts: not a pattern:\n  ${missing.join("\n  ")}`);
  }
  const reached = new Set(SYMPTOMS.flatMap((s) => s.patterns));
  const unreached = slugs.filter((p) => !reached.has(p));
  if (unreached.length > 0) {
    throw new Error(`lib/symptoms.ts: no symptom reaches ${unreached.join(", ")}`);
  }
  return SYMPTOMS;
}
