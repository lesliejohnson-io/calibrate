import { z } from "zod";
import { diagramSchema } from "./diagram";

/**
 * The vocabularies behind the facets. Exported as `as const` arrays so the UI
 * can build filter chips and the About page's definitions from the same source
 * the validator uses.
 */
export const MOMENTS = ["before", "during", "transition", "failure", "after"] as const;
export const TRUST_JOBS = ["know", "predict", "intervene", "recover", "calibrate"] as const;
export const RISKS = ["low", "elevated", "critical"] as const;
export const REVERSIBILITY = ["reversible", "costly", "irreversible"] as const;
export const STATUSES = ["seed", "draft", "reviewed", "stable"] as const;
export const DOMAINS = [
  // Road vehicles that drive themselves or assist the driver. Was
  // "automotive"; renamed so the filter names the activity, not the industry.
  "driving",
  // Clinical devices generally — a therapy machine, an infusion pump, a
  // monitor. Was "medical". "surgical" stays for robots that operate on a
  // patient, which is a narrower thing with its own literature.
  "clinical",
  "surgical",
  "industrial",
  "drone",
  "warehouse",
  "maritime",
  "aviation",
  "rail",
  // Military systems, where the operator is a crew acting under rules of
  // engagement rather than a user with a preference.
  "defense",
  // IT and business systems whose failure lands on people, such as an
  // accounting system. A physical device whose software fails stays under the
  // device's own domain.
  "software",
  "home",
  "general",
] as const;

/**
 * How each domain is written in the interface. Most are the value with a
 * capital; "drone" reads as the plural, because a chip saying "Drone 3" is
 * counting drones rather than patterns about them.
 */
export const DOMAIN_LABELS: Record<(typeof DOMAINS)[number], string> = {
  driving: "Driving",
  clinical: "Clinical",
  surgical: "Surgical",
  industrial: "Industrial",
  drone: "Drones",
  warehouse: "Warehouse",
  maritime: "Maritime",
  aviation: "Aviation",
  rail: "Rail",
  defense: "Defense",
  software: "Software",
  home: "Home",
  general: "General",
};
export const SOURCE_TYPES = ["paper", "book", "standard", "incident-report", "article", "talk"] as const;
export const RELATIONS = ["requires", "complements", "alternative-to", "tension-with", "precedes"] as const;

/**
 * The three console states a facet value can read as. Risk and reversibility
 * are the only facets that have one.
 */
export const STATUS_LEVELS = ["nominal", "caution", "fault"] as const;
export type StatusLevel = (typeof STATUS_LEVELS)[number];

/**
 * The shape that carries the state when colour cannot — for anyone who cannot
 * separate the three hues, and for print. Never show a state without it.
 */
export const STATUS_SHAPES: Record<StatusLevel, string> = {
  nominal: "●",
  caution: "▲",
  fault: "■",
};

export const RISK_STATUS: Record<(typeof RISKS)[number], StatusLevel> = {
  low: "nominal",
  elevated: "caution",
  critical: "fault",
};

export const REVERSIBILITY_STATUS: Record<(typeof REVERSIBILITY)[number], StatusLevel> = {
  reversible: "nominal",
  costly: "caution",
  irreversible: "fault",
};

/**
 * How much evidence stands behind a claim: a documented system or incident
 * read against its record, an official record cited but not yet read against,
 * an event known only from news reporting, or the author's own concept.
 * Keeping the four apart is what keeps the library honest. Ordered from most
 * to least evidence.
 */
export const EVIDENCE = ["observed", "cited", "illustrative", "speculative"] as const;

export type Moment = (typeof MOMENTS)[number];
export type TrustJob = (typeof TRUST_JOBS)[number];
export type Risk = (typeof RISKS)[number];
export type Reversibility = (typeof REVERSIBILITY)[number];
export type Status = (typeof STATUSES)[number];
export type Domain = (typeof DOMAINS)[number];
export type Relation = (typeof RELATIONS)[number];
export type Evidence = (typeof EVIDENCE)[number];

/**
 * A relationship read from the other end. If B requires A, then A's page lists
 * B under "Required by" — the same edge, inverted, so each one is written once.
 */
export const INVERSE_RELATIONS = {
  requires: "required-by",
  precedes: "follows",
  complements: "complements",
  "alternative-to": "alternative-to",
  "tension-with": "tension-with",
} as const satisfies Record<Relation, string>;

export type RelationKey = Relation | (typeof INVERSE_RELATIONS)[Relation];

/** Group headings on the pattern page, in the order they are shown. */
export const RELATION_LABELS: Record<RelationKey, string> = {
  requires: "Requires",
  "required-by": "Required by",
  precedes: "Precedes",
  follows: "Follows",
  complements: "Complements",
  "alternative-to": "Alternative to",
  "tension-with": "In tension with",
};

export const RELATION_ORDER: RelationKey[] = [
  "requires",
  "required-by",
  "precedes",
  "follows",
  "complements",
  "alternative-to",
  "tension-with",
];

export const SOURCE_TYPE_LABELS: Record<(typeof SOURCE_TYPES)[number] | "other", string> = {
  paper: "Papers",
  book: "Books",
  standard: "Standards",
  "incident-report": "Incident reports",
  article: "Articles",
  talk: "Talks",
  other: "Other",
};

/**
 * How each Moment is written in the interface. Only `after` differs from a
 * plain humanize() of the data value: the moment covers the aftermath and
 * everything that follows from it, and "After" alone read as a single instant.
 * The stored value stays `after`, so content files are untouched.
 */
/**
 * The same vocabulary in the singular, for the label on one row of the
 * Sources list. "Incident report" is cut to "Incident" there: the row is
 * right-aligned in a narrow column and the word "report" earns nothing.
 */
export const SOURCE_TYPE_ROW_LABELS: Record<(typeof SOURCE_TYPES)[number] | "other", string> = {
  paper: "Paper",
  book: "Book",
  standard: "Standard",
  "incident-report": "Incident",
  article: "Article",
  talk: "Talk",
  other: "Source",
};

export const MOMENT_LABELS: Record<Moment, string> = {
  before: "Before",
  during: "During",
  transition: "Transition",
  failure: "Failure",
  after: "After and over time",
};

/** The question each Moment answers, used as the one-line purpose under group headings. */
export const MOMENT_QUESTIONS: Record<Moment, string> = {
  before: "Before the machine acts, does the human agree?",
  during: "While it runs, can the human see and predict it?",
  transition: "When control changes hands, is the human ready?",
  failure: "When it can't do the job, what happens?",
  after: "What happened, and what is it doing to us over time?",
};

/**
 * The home page's five sections, named for the question each pattern answers
 * rather than for where it sits on a timeline. `id` is the section's anchor
 * on the home page, used by the right-hand menu and the mobile drawer.
 *
 * This is the new naming. The stored value (`moment: before` in a pattern's
 * frontmatter) still uses the timeline names. The old /moments/<value>
 * pages are gone; next.config.mjs redirects each to its section here.
 */
export const MOMENT_SECTIONS: Record<
  Moment,
  { name: string; id: string; question: string; descriptor: string }
> = {
  before: {
    name: "Agreement",
    id: "agreement",
    question: "Before the machine acts, does the human agree?",
    descriptor:
      "Setting scope, confirming intent, and telling real consent from a dismissed dialog.",
  },
  during: {
    name: "Visibility",
    id: "visibility",
    question: "While it runs, can the human see and predict it?",
    descriptor: "Showing state, intent and confidence, so the next move is never a surprise.",
  },
  transition: {
    name: "Handoff",
    id: "handoff",
    question: "When control changes hands, is the human ready?",
    descriptor: "Giving warning, rebuilding context, and not returning control mid-crisis.",
  },
  failure: {
    name: "Fallback",
    id: "fallback",
    question: "When the machine can't do the job, what happens?",
    descriptor: "Degrading on purpose, and failing in a way a human can take over from.",
  },
  after: {
    name: "Drift",
    id: "drift",
    question: "What is this doing to the human over time?",
    descriptor: "Keeping skills alive, and catching trust that has crept too high or too low.",
  },
};

/**
 * The same question cut to one short line, for the loop on the index where a
 * station is a quarter of a column wide. Each one is the operative clause of
 * the full question in MOMENT_QUESTIONS, which pages still use in full.
 */
export const MOMENT_PROMPTS: Record<Moment, string> = {
  before: "Does the human agree?",
  during: "Can they see and predict it?",
  transition: "Is the human ready?",
  failure: "What happens when it can't?",
  after: "What is it doing to us over time?",
};

/** The two or three sentences that open each Moment's page. */
export const MOMENT_EXPLANATIONS: Record<Moment, string> = {
  before:
    "Autonomy starts with consent. Before the machine acts, the human needs to know what it intends to do, agree that it should, and have a way to say no. These patterns cover the moment of authorization — what gets shown, what gets confirmed, and how much friction the consequence deserves.",
  during:
    "Once the machine is running, the human's job shifts from deciding to supervising. That only works if its state, reasoning and next move are legible without being noisy. These patterns keep the human able to see what is happening and predict what comes next, so trouble is noticed before it becomes an event.",
  transition:
    "Control changing hands is the most dangerous moment in a partly autonomous system. Someone who has been out of the loop has to rebuild their picture of the situation before they are accountable for it. These patterns cover how a transfer is announced, what state moves with it, and how much time the human gets to orient.",
  failure:
    "Every autonomous system eventually meets a situation it was not built for. What matters is whether it steps down into a defined state and says so, or just quietly stops being trustworthy. These patterns cover fallback ladders, minimal risk states, and how limits get communicated when capability is lost.",
  after:
    "Trust is not set once. It is repaired and recalibrated after every surprise, which means the human has to reconstruct what the machine saw and decided, then adjust how much to rely on it next time. This is the newest part of the library: recovery, review and calibration over time.",
};

/**
 * The 0–5 autonomy scale used by the `autonomy` facet. SAE's driving-
 * automation levels are the reference point, generalized here because the
 * library also covers robots, drones and warehouse systems.
 */
export const AUTONOMY_LEVELS: { level: number; name: string; detail: string }[] = [
  { level: 0, name: "None", detail: "The human performs the task. The machine does nothing on its own." },
  {
    level: 1,
    name: "Assistance",
    detail: "The machine handles one narrow part of the task. The human does the rest and stays responsible throughout.",
  },
  {
    level: 2,
    name: "Partial",
    detail: "The machine controls several parts of the task at once, but the human supervises continuously and is expected to intervene.",
  },
  {
    level: 3,
    name: "Conditional",
    detail: "Within defined conditions the machine runs the task itself. The human can disengage, but must take over when asked.",
  },
  {
    level: 4,
    name: "High",
    detail: "Inside its operating envelope the machine handles everything, including reaching a safe state on its own if nobody responds.",
  },
  {
    level: 5,
    name: "Full",
    detail: "No operating envelope limits, and no expectation of a human fallback.",
  },
];

/** What each relationship between two patterns means. */
export const RELATION_DEFINITIONS: Record<Relation, string> = {
  requires: "The other pattern has to be in place for this one to work at all.",
  complements: "They reinforce each other, but neither depends on the other.",
  "alternative-to": "Two ways of solving the same problem. Pick one.",
  "tension-with": "Applying one makes the other harder. The trade-off is the point.",
  precedes: "One comes before the other when control moves between person and machine.",
};

export const RISK_DEFINITIONS: Record<Risk, string> = {
  low: "A mistake is an inconvenience. Nothing is damaged and nobody is hurt.",
  elevated:
    "A mistake costs time, money or equipment, or puts someone in a situation they have to recover from.",
  critical:
    "A mistake can injure or kill, or do damage at a scale that reaches past the people operating it.",
};

export const REVERSIBILITY_DEFINITIONS: Record<Reversibility, string> = {
  reversible: "Undo it and the world is as it was.",
  costly: "It can be put right, but it takes time, money or an apology.",
  irreversible: "Once it has happened, it cannot be taken back.",
};

export const STATUS_DEFINITIONS: Record<Status, string> = {
  seed: "A candidate: name and intent only. Kept in the repo but off the index until it is written up.",
  draft: "Considerations, demo or structure not settled.",
  reviewed: "Design content settled and self-consistent.",
  stable: "Unchanged across a material revision, and used in a real design review.",
};

/*
 * Status tracks design content only. Sourcing is tracked per claim, by the
 * evidence labels below, so a reviewed page can still carry Cited claims.
 */
export const EVIDENCE_DEFINITIONS: Record<Evidence, string> = {
  observed: "A real system or official record, checked against the document.",
  cited: "An original source is cited, and has not yet been read against.",
  illustrative: "Known only from news reports or other secondary accounts.",
  speculative: "This library's own reasoning.",
};

/** What each trust job buys the human, used as the one-line group purpose. */
export const TRUST_JOB_PURPOSES: Record<TrustJob, string> = {
  know: "See the machine's state and reasoning.",
  predict: "Anticipate what it will do next.",
  intervene: "Act, override or stop it.",
  recover: "Get back to a safe state.",
  calibrate: "Trust it the right amount over time.",
};

const hasNoDuplicates = (values: readonly string[]) => new Set(values).size === values.length;

/**
 * gray-matter turns an unquoted YAML date into a JS Date, so accept both and
 * normalize to YYYY-MM-DD.
 */
const isoDate = z
  .union([z.string(), z.date()])
  .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v.trim()))
  .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v), "expected a YYYY-MM-DD date");

const stepSchema = z.object({
  title: z.string().min(1),
  detail: z.string().min(1),
  note: z.string().min(1).optional(),
  key: z.boolean().optional(),
});

/**
 * The three beats of a flow. A fourth is allowed because some patterns do not
 * end when the operator acts: Explainable Fault's with-side runs on to "Fault
 * recorded", which is the half of that pattern the anti-pattern loses. Four
 * is the ceiling — at five the line stops reading as a sequence and wants to
 * be the mechanism list instead.
 */
const contrastSchema = z.object({
  steps: z
    .array(z.string().min(1))
    .min(3, "needs at least three beats")
    .max(4, "four beats is the most a flow line can carry"),
  caption: z.string().min(1),
});

const sourceSchema = z.object({
  /**
   * A short handle the body can cite as `[cite:bainbridge-1983]`. Optional:
   * a source only needs one if it is actually cited in the prose.
   */
  id: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]*$/, "use lower-case letters, digits and hyphens, e.g. bainbridge-1983")
    .optional(),
  title: z.string().min(1),
  author: z.string().min(1).optional(),
  year: z.union([z.string(), z.number()]).optional(),
  url: z.url().optional(),
  note: z.string().min(1).optional(),
  type: z.enum(SOURCE_TYPES).optional(),
});

/**
 * What an example shows: the pattern applied, or the cost of leaving it out.
 * Rendered as a shape plus a word — "● Applies the pattern", "■ Without it" —
 * so the verdict never rests on colour.
 */
export const VERDICTS = ["applies", "without"] as const;
export type Verdict = (typeof VERDICTS)[number];

export const VERDICT_LABELS: Record<Verdict, string> = {
  applies: "Applies the pattern",
  without: "Without it",
};

export const VERDICT_SHAPES: Record<Verdict, string> = {
  applies: "●",
  without: "■",
};

const exampleSchema = z
  .object({
    /** A path in /public. Left out while the figure is still a placeholder. */
    image: z.string().min(1).optional(),
    alt: z.string().min(1),
    /**
     * Whether an example with no image stands a box in its place. True by
     * default, because a stated gap is usually the honest thing: the slot
     * says what it will show and the section carries its DRAFT tag.
     *
     * False where the example was never going to be a picture, or where the
     * drawing is far enough off that an empty box reads as a fault rather
     * than a promise. The example then renders as its credit line, verdict
     * and caption — `alt` is kept, so restoring `image` is the only thing
     * needed to bring the figure back.
     */
    placeholder: z.boolean().default(true),
    /** e.g. "BEA, AF447 Final Report, 2012, Figure 70". */
    credit: z.string().min(1).optional(),
    verdict: z.enum(VERDICTS),
    caption: z.string().min(1),
    url: z.url().optional(),
    domain: z.enum(DOMAINS).optional(),
    evidence: z.enum(EVIDENCE).optional(),
  })
  .refine((e) => !e.image || e.alt, {
    message: "an example with an image needs alt text",
    path: ["alt"],
  });

/**
 * The interface illustrations that exist as components. A pattern names one to
 * show real screens in the without / with section instead of the box diagram;
 * anything not on this list fails the build rather than rendering nothing.
 */
export const INTERFACE_COMPONENTS = [
  "drone-release",
  "flight-computer",
  "explainable-fault",
  "autothrottle",
  "stop-anywhere",
  "alert-triage",
  "graceful-degradation",
  "glass-box",
  "handoff",
  "return-of-control",
  "shift-handover",
  "capability-disclosure",
  "readiness-check",
  "provenance-log",
  "learning-loop",
  "mode-awareness",
] as const;
export type InterfaceComponent = (typeof INTERFACE_COMPONENTS)[number];

const interfaceSchema = z.object({
  component: z.enum(INTERFACE_COMPONENTS),
});

/**
 * The incident a pattern opens with. Every field is required once the block
 * exists, because a half-written tale is worse than none: a story with no
 * date or no source reads as authoritative while resting on nothing.
 *
 * `sourceId` has to name a source on the same page, and is checked where the
 * file is parsed rather than here, since the schema cannot see the sources
 * list from inside this object. A tale is a thing that happened, so it is
 * Observed or, until it has been read against its record, Cited. Its label
 * goes in `evidence.tale`. A pattern with no real incident behind it carries
 * "Needs a cautionary tale" in `review:` instead of an invented one.
 */
const cautionaryTaleSchema = z.object({
  title: z.string().min(1),
  date: z.string().min(1),
  place: z.string().min(1),
  story: z.string().min(1),
  /**
   * The incident as a countdown: each marker's position on the clock, what
   * happened there, and the reading behind it. Optional, and rare on
   * purpose — a tale earns one only where the sequence is the point and the
   * times are in the source, which is what keeps it a readout rather than a
   * dramatization. Two markers is the floor: one moment is a fact, not a
   * sequence.
   */
  timeline: z
    .array(
      z.object({
        at: z.string().min(1),
        label: z.string().min(1),
        detail: z.string().min(1).optional(),
      }),
    )
    .min(2, "a timeline needs at least two markers")
    .optional(),
  /**
   * The header line over the timeline: on the left, where the readings come
   * from; on the right, where and when. Optional — a timeline without it is
   * drawn with no header, and the closing line is built from the entry count
   * either way. Written in sentence case; the page sets it in capitals.
   */
  timelineMeta: z
    .object({
      source: z.string().min(1),
      stamp: z.string().min(1),
    })
    .optional(),
  /**
   * One line after the timeline, set as a pull quote: the sentence the story
   * was told for. Optional — a tale that ends on its own last sentence does
   * not need one, and a kicker that restates the story is worse than none.
   */
  kicker: z.string().min(1).optional(),
  /**
   * The source the tale rests on. A list where one source does not carry the
   * whole story — the citation is written here rather than per sentence, so
   * every source the tale leans on has to be named here or not at all.
   */
  sourceId: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
});

/** The tale's sources as a list, whether one was named or several. */
export function taleSourceIds(tale: { sourceId: string | string[] }): string[] {
  return Array.isArray(tale.sourceId) ? tale.sourceId : [tale.sourceId];
}

/**
 * One design consideration: the rule stated as an instruction, then the one
 * or two sentences that say why it holds. Keeping the two apart is what lets
 * the page set the rule in bold and the reason in running text.
 */
const considerationSchema = z.object({
  rule: z.string().min(1),
  why: z.string().min(1),
});

/**
 * Which drafted sections still carry a DRAFT tag. Cleared field by field as
 * each one is reviewed, rather than all at once with the pattern's status.
 *
 * `tale`, `antiPattern` and `demo` cover the three things above the fold,
 * which used to have no way to say they were unreviewed: an opening incident
 * is the most authoritative-looking prose on the page, so a freshly written
 * one needs to be able to admit it is a draft.
 */
const draftsSchema = z
  .object({
    tale: z.boolean().optional(),
    antiPattern: z.boolean().optional(),
    demo: z.boolean().optional(),
    whenToUse: z.boolean().optional(),
    considerations: z.boolean().optional(),
    examples: z.boolean().optional(),
  })
  .optional();

/**
 * The evidence label on each of the three things above the fold, which have
 * no lead-in to carry one the way an In the field entry does. Rendered as the
 * same pill, beside the section's heading. Optional and per section: a
 * section with no label shows none. A design consideration takes its label as
 * a lead-in in the body instead, `- **Cited.** **The rule.**`.
 */
const sectionEvidenceSchema = z
  .object({
    tale: z.enum(EVIDENCE).optional(),
    antiPattern: z.enum(EVIDENCE).optional(),
    demo: z.enum(EVIDENCE).optional(),
  })
  .optional();

const relatedSchema = z.object({
  slug: z.string().min(1),
  type: z.enum(RELATIONS),
  note: z.string().min(1, "every related pattern needs a one-sentence note"),
});

const crossReferenceSchema = z.object({
  library: z.string().min(1),
  name: z.string().min(1),
  url: z.url(),
  note: z.string().min(1).optional(),
});

const autonomySchema = z
  .tuple([z.number().int().min(0).max(5), z.number().int().min(0).max(5)])
  .refine(([low, high]) => low <= high, "expected [low, high] with low <= high")
  .optional();

const domainsSchema = z
  .array(z.enum(DOMAINS))
  .min(1)
  .refine(hasNoDuplicates, "contains duplicates")
  .refine(
    (d) => !(d.includes("general") && d.length > 1),
    '"general" cannot be combined with a specific domain',
  )
  .default(["general"]);

/**
 * A pattern's frontmatter. `moment` is the only new required field: it drives
 * grouping, and a silent default would file a pattern under the wrong heading
 * instead of failing the build. Everything else has a default.
 */
export const frontmatterSchema = z
  .object({
    number: z.number().int().min(1),
    name: z.string().min(1),
    intent: z.string().min(1).max(240, "keep the intent to one sentence (240 characters)"),

    /**
     * The index card's line, where the full intent is a sentence too long
     * for a card. One sentence, no example — the examples live on the
     * pattern page. A pattern without
     * one shows its `intent` on the card, which is the right answer whenever
     * the intent is already short.
     */
    cardIntent: z
      .string()
      .min(1)
      .max(160, "a card line is one short sentence (160 characters)")
      .optional(),

    /**
     * The investigated failure the pattern is anchored to. A decision, not a
     * derivation: the build warns, but does not fail, when it differs from
     * the incident the opening story cites.
     *
     * `slug` is the key: a row in content/incident-index.md, in the slug
     * vocabulary content/sources.yml already uses. `label` is what the card
     * prints, place or system then year ("Three Mile Island, 1979"). Shown
     * only where set; a pattern without one shows nothing in its place.
     */
    anchorIncident: z
      .object({
        slug: z.string().regex(/^[a-z0-9-]+-\d{4}$/, "a sources.yml incident slug, ending in its year"),
        label: z.string().min(1).max(60, "a place or system and a year"),
      })
      .optional(),

    moment: z.enum(MOMENTS),
    /*
     * The four judgment ratings. They are no longer shown anywhere on the
     * site, but they stay in the schema so the values already written in
     * frontmatter keep validating and nothing has to be deleted to pass the
     * build. They are optional rather than defaulted: a default would invent
     * a rating for a pattern whose author never gave one. To bring them back,
     * render them again — the data is still here and still type-checked.
     */
    trustJobs: z
      .array(z.enum(TRUST_JOBS))
      .min(1)
      .max(2, "a pattern has one or two trust jobs")
      .refine(hasNoDuplicates, "contains duplicates")
      .optional(),
    risk: z.enum(RISKS).optional(),
    reversibility: z.enum(REVERSIBILITY).optional(),
    autonomy: autonomySchema,
    domains: domainsSchema,

    status: z.enum(STATUSES).default("draft"),
    updated: isoDate,
    aliases: z.array(z.string().min(1)).default([]),

    related: z.array(relatedSchema).default([]),
    crossReferences: z.array(crossReferenceSchema).default([]),
    sources: z
      .array(sourceSchema)
      .default([])
      .refine(
        (list) => {
          const ids = list.map((s) => s.id).filter((id): id is string => Boolean(id));
          return hasNoDuplicates(ids);
        },
        "two sources share the same id; a citation could not tell them apart",
      ),
    examples: z.array(exampleSchema).default([]),

    /**
     * One short paragraph on the conditions this pattern is for. Frontmatter
     * rather than a body heading: it is a fixed field of the entry, and the
     * page renders it in a fixed place.
     */
    whenToUse: z.string().min(1).optional(),
    considerations: z.array(considerationSchema).default([]),
    drafts: draftsSchema,
    evidence: sectionEvidenceSchema,

    /* The incident the page opens with, and the one-sentence answer to it. */
    cautionaryTale: cautionaryTaleSchema.optional(),
    therefore: z.string().min(1).optional(),

    /**
     * The paragraph under Therefore: what the pattern statement leaves out.
     * Therefore is the instruction; this is the condition that decides
     * whether following it does any good, so it is set quieter than the
     * statement it qualifies rather than louder.
     *
     * Optional, and plain prose: the callout sets its first sentence as the
     * lead, so it carries no markdown and no `[cite:]`. A claim that needs a
     * source wants a design consideration or a body section instead.
     */
    insight: z.string().min(1).optional(),

    openQuestions: z.array(z.string().min(1)).default([]),
    showOpenQuestions: z.boolean().optional(),

    /**
     * Author-facing review flags: what to check before this entry is trusted,
     * and why. Each item names the thing and its reason — "Mechanism steps:
     * drafted, not from research". Shown on the pattern page only while the
     * status is `draft`, and collected on /review. Not a reader-facing
     * surface: `openQuestions` is for what the pattern itself has not settled.
     */
    review: z.array(z.string().min(1)).default([]),

    steps: z
      .array(stepSchema)
      .min(2)
      .max(8, "3-6 steps work best; 8 is the hard limit")
      .refine(
        (steps) => steps.filter((s) => s.key).length <= 1,
        "only one step can be the key moment",
      ),
    /**
     * The mechanism drawn as a diagram (lib/diagram.ts): its real shape, with
     * forks, simultaneous obligations and conditional branches, rather than
     * the five-box row `steps` renders. Where it is set it replaces the
     * row, the arc beside the heading and the notes under it: notes go in
     * the diagram's own boxes. `steps` is still required while the other
     * patterns are unconverted.
     */
    diagram: diagramSchema.optional(),
    without: contrastSchema,
    with: contrastSchema,

    /**
     * The named mistake the left-hand panel shows. Without it the panel is
     * just "Without" — the absence of the pattern rather than a thing people
     * do.
     */
    antiPattern: z.string().min(1).optional(),

    /**
     * Support for the anti-pattern's name, where a source gives it: one line
     * under the heading, with its own inline label (`**Observed.**`) and
     * `[cite:]`. The description below it keeps `evidence.antiPattern`.
     */
    antiPatternNote: z.string().min(1).optional(),

    /**
     * Show built interface screens in place of the box diagram. Patterns
     * without it keep the diagram.
     */
    interface: interfaceSchema.optional(),

    /**
     * A line above the demo qualifying what it is. Per-pattern and opt-in:
     * the generic "a working demo, not a screenshot" note that used to sit
     * here on every pattern was removed, because a demo has to read as
     * operable on sight. What is left is the case where the demo itself needs
     * a caveat — Explainable Fault stages a real accident with invented
     * readouts, and says so.
     */
    demoNote: z.string().min(1).optional(),
  })
  .transform((fm) => ({
    ...fm,
    showOpenQuestions: fm.showOpenQuestions ?? fm.openQuestions.length > 0,
  }));

export type Frontmatter = z.infer<typeof frontmatterSchema>;

/** One "field — what's wrong" line per problem, aligned for readable build output. */
export function formatIssues(error: z.ZodError): string[] {
  const rows = error.issues.map((issue) => ({
    field: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
  const width = Math.max(...rows.map((r) => r.field.length));
  return rows.map((r) => `${r.field.padEnd(width)}  ${r.message}`);
}
