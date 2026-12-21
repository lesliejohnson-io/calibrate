import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { formatIssues, frontmatterSchema, type Frontmatter } from "./schema";
import { applyCitations, sourceAnchor, sourceGroups, sourceNumbers } from "./citations";
import { EVIDENCE, taleSourceIds, type Evidence } from "./schema";
import { checkSources, readSourceManifest } from "./sources";
import { checkIncidents } from "./incidents";
import { countEvidence, type EvidenceCounts } from "./annotate";
import { calibrate } from "./evidence";

export { sourceAnchor, sourceGroups };
export type { EvidenceCounts } from "./annotate";
export type { SourceGroup } from "./citations";

import {
  INVERSE_RELATIONS,
  RELATION_LABELS,
  RELATION_ORDER,
  type Moment,
  type Relation,
  type RelationKey,
} from "./schema";

export type { InterfaceComponent, Verdict } from "./schema";
export { VERDICTS, VERDICT_LABELS, VERDICT_SHAPES } from "./schema";
export type {
  Domain,
  Evidence,
  Moment,
  Relation,
  RelationKey,
  Reversibility,
  Risk,
  Status,
  TrustJob,
} from "./schema";
export {
  AUTONOMY_LEVELS,
  DOMAINS,
  EVIDENCE,
  EVIDENCE_DEFINITIONS,
  INTERFACE_COMPONENTS,
  MOMENT_EXPLANATIONS,
  MOMENT_LABELS,
  MOMENT_PROMPTS,
  MOMENT_QUESTIONS,
  MOMENTS,
  RELATION_DEFINITIONS,
  REVERSIBILITY,
  REVERSIBILITY_STATUS,
  RISK_STATUS,
  STATUS_SHAPES,
  REVERSIBILITY_DEFINITIONS,
  RISK_DEFINITIONS,
  RISKS,
  STATUS_DEFINITIONS,
  RELATION_LABELS,
  RELATIONS,
  SOURCE_TYPES,
  SOURCE_TYPE_LABELS,
  SOURCE_TYPE_ROW_LABELS,
  STATUSES,
  taleSourceIds,
  TRUST_JOBS,
  TRUST_JOB_PURPOSES,
} from "./schema";

export type { PatternCardData } from "./browse";
import type { PatternCardData } from "./browse";

export { autonomyRange, humanize, momentLabel, pad } from "./format";

/** One step in a pattern's mechanism flow. */
export type Step = Frontmatter["steps"][number];

/** A short three-beat sequence for the without / with comparison. */
export type Contrast = Frontmatter["without"];

export type Source = Frontmatter["sources"][number];
export type Consideration = Frontmatter["considerations"][number];
export type Related = Frontmatter["related"][number];
export type CrossReference = Frontmatter["crossReferences"][number];
export type Example = Frontmatter["examples"][number];

/**
 * The fixed H2 sections of a pattern's markdown body. Anything the author
 * writes outside them — a preamble, an unrecognized heading — falls through to
 * `notes` rather than being dropped.
 */
export type Body = {
  problem?: string;
  whenToUse?: string;
  whenNotToUse?: string;
  considerations?: string;
  inTheField?: string;
  notes?: string;
};

export type Pattern = Frontmatter & {
  /** Derived from the filename: "01-handoff.md" -> "handoff". */
  slug: string;
  body: Body;
  file: string;
  /** Source id -> its footnote number, for sources this page actually cites. */
  citations: Record<string, number>;
  /**
   * `without.caption` ready to render: HTML-escaped, `[cite:]` resolved, and
   * split into one paragraph per blank line. The anti-pattern's text is the
   * one piece of frontmatter prose long enough to want both, since it is what
   * the page shows under the "Anti-pattern:" heading.
   */
  antiPatternHtml: string;
  /** `antiPatternNote`, escaped, labelled and cited; empty when there is none. */
  antiPatternNoteHtml: string;
  /**
   * The cautionary tale's story ready to render: HTML-escaped, `[cite:]`
   * resolved, one string per paragraph. Empty when the pattern has no tale.
   */
  taleParagraphs: string[];
  /**
   * The lowest grade among the story's inline claim labels, or undefined when
   * it labels none. When set, it is the section's one label, and the
   * per-claim labels are shown only on request.
   */
  taleClaimGrade?: Evidence;
  /**
   * Every design consideration carries a sourced claim. When it does not,
   * the section says that unmarked items are the library's own reasoning,
   * and marks the sourced ones. When it does, the section says nothing and
   * every label shows.
   */
  considerationsAllSourced: boolean;
  /**
   * The evidence labels in In the field, counted from the rendered section.
   * Derived, never entered: a count that could disagree with the labels on
   * the page would be worse than no count.
   */
  fieldEvidence: EvidenceCounts;
  /**
   * Whether the story places its own footnotes with `[cite:]`. When it does,
   * the tale shows no footnote group after the story -- every source is
   * already cited where its claim is -- and every inline-cited source must
   * also be named in `cautionaryTale.sourceId`.
   */
  taleCitesInline: boolean;
};

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => HTML_ESCAPES[c]);

/**
 * A tale's story as paragraphs. Tales are written as folded YAML (`>-`),
 * where a blank line survives as a single newline and every other line break
 * is folded to a space, so any newline left in the string is a paragraph
 * break.
 */
function taleParagraphs(html: string): string[] {
  return html
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** One `<p class="prose-lead">` per blank-line-separated paragraph. */
function paragraphs(html: string): string {
  return html
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="prose-lead">${p.replace(/\n/g, " ")}</p>`)
    .join("");
}

const CONTENT_DIR = path.join(process.cwd(), "content", "patterns");

/** H2 heading text -> the key it fills on `Body`. */
const BODY_SECTIONS: Record<string, keyof Body> = {
  problem: "problem",
  "when to use": "whenToUse",
  "when not to use": "whenNotToUse",
  "design considerations": "considerations",
  "in the field": "inTheField",
  notes: "notes",
};

/**
 * Splits the markdown body on its H2s. Content before the first heading, and
 * any heading that isn't one of the fixed section names, is kept under
 * `notes` with its heading intact, so nothing an author writes disappears.
 */
function splitBody(markdown: string): Body {
  const chunks: { heading: string | null; lines: string[] }[] = [{ heading: null, lines: [] }];
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    const heading = inFence ? null : /^##[ \t]+(.+?)[ \t]*$/.exec(line);
    if (heading) chunks.push({ heading: heading[1], lines: [] });
    else chunks[chunks.length - 1].lines.push(line);
  }

  const parts: Partial<Record<keyof Body, string[]>> = {};
  const add = (key: keyof Body, text: string) => {
    (parts[key] ??= []).push(text);
  };

  for (const chunk of chunks) {
    const text = chunk.lines.join("\n").trim();
    const key = chunk.heading ? BODY_SECTIONS[chunk.heading.toLowerCase()] : undefined;

    if (key) {
      if (text) add(key, text);
    } else if (chunk.heading) {
      add("notes", `## ${chunk.heading}\n\n${text}`.trim());
    } else if (text) {
      add("notes", text);
    }
  }

  const body: Body = {};
  for (const [key, texts] of Object.entries(parts) as [keyof Body, string[]][]) {
    const html = evidencePills(marked.parse(texts.join("\n\n"), { async: false }) as string);
    body[key] = key === "considerations" ? markExceptionsOnly(html) : html;
  }
  return body;
}

/**
 * An example's lead-in, `**Observed · Driving.**`, written as markdown so the
 * content stays plain text. On the page the evidence level becomes the same
 * outlined pill the About page defines (solid, solid-and-dotted, dotted or
 * dashed), and the
 * domain stays bold beside it.
 */
const EVIDENCE_LEAD = /<strong>(Observed|Cited|Illustrative|Speculative)(?:\s*·\s*([^<]*?))?\.?<\/strong>/g;

/**
 * One evidence pill. The word alone is a label only while the stylesheet
 * draws its box: copied, read aloud, or seen without CSS, "Cited He was
 * taking a call" reads as one sentence. So the pill carries its own
 * boundary in text, hidden from sight: "Evidence: Cited." Sighted readers
 * see the box; everyone else gets the punctuation.
 */
function pill(level: string, extra = ""): string {
  const cls = `tag tag-evidence tag-${level.toLowerCase()}${extra ? ` ${extra}` : ""}`;
  return `<span class="${cls}"><span class="sr-only">Evidence: </span>${level}<span class="sr-only">.</span></span>`;
}

function evidencePills(html: string): string {
  return html.replace(EVIDENCE_LEAD, (_match, level: string, domain?: string) =>
    domain ? `${pill(level)} <strong>${domain}.</strong>` : pill(level),
  );
}

const SPECULATIVE_PILL =
  /<span class="tag tag-evidence tag-speculative"><span class="sr-only">Evidence: <\/span>Speculative<span class="sr-only">\.<\/span><\/span>\s*/g;

/**
 * Whether every design consideration on the page carries a sourced claim
 * (Observed, Cited or Illustrative). When it does, the section's default
 * statement, "unless marked, the library's own reasoning", would be false,
 * so the page leaves it out. Computed from the page, so it follows the
 * sourcing as it changes.
 */
function allConsiderationsSourced(html: string): boolean {
  const items = html.match(/<li>[\s\S]*?<\/li>/g) ?? [];
  return (
    items.length > 0 &&
    items.every((li) => /tag-evidence tag-(?:observed|cited|illustrative)/.test(li))
  );
}

/**
 * Design considerations are mostly the library's own reasoning, so the
 * section says that once at its head and marks only the exceptions. Within
 * each item, a Speculative pill is dropped until a sourced pill has appeared;
 * after one, a Speculative pill stays, because it is what tells the reader
 * the sourced claim has ended and the reasoning has resumed. The labels stay
 * in the markdown, so the build's checks still see every one.
 */
function markExceptionsOnly(html: string): string {
  return html.replace(/<li>([\s\S]*?)<\/li>/g, (_li, inner: string) => {
    const firstSourced = inner.search(/tag-evidence tag-(?:observed|cited|illustrative)/);
    const head = firstSourced === -1 ? inner : inner.slice(0, firstSourced);
    const tail = firstSourced === -1 ? "" : inner.slice(firstSourced);
    return `<li>${head.replace(SPECULATIVE_PILL, "")}${tail}</li>`;
  });
}

/**
 * The same lead-in inside an opening story, which is escaped rather than run
 * through markdown, so it is matched as the raw `**Cited.**` a writer types.
 * Lets a story whose claims rest on sources of different grades label each
 * claim, as a body section can.
 */
const STORY_EVIDENCE_LEAD = /\*\*(Observed|Cited|Illustrative|Speculative)\.\*\*/g;

function storyEvidenceLeads(text: string, extra = ""): string {
  return text.replace(STORY_EVIDENCE_LEAD, (_match, level: string) => pill(level, extra));
}

/**
 * The weakest grade among a story's inline labels, which is the one label the
 * section shows: the least-supported claim governs what the reader is told to
 * trust. `undefined` when the story labels no claims.
 */
function lowestStoryGrade(story: string): Evidence | undefined {
  const levels = [...story.matchAll(STORY_EVIDENCE_LEAD)].map(
    (m) => m[1].toLowerCase() as Evidence,
  );
  if (levels.length === 0) return undefined;
  return levels.reduce((low, l) => (EVIDENCE.indexOf(l) > EVIDENCE.indexOf(low) ? l : low));
}

/** A frontmatter failure in one file, held so the build can report them all at once. */
class ContentError extends Error {
  constructor(
    readonly file: string,
    readonly problems: string[],
  ) {
    super(`${file}\n${problems.map((p) => `    ${p}`).join("\n")}`);
    this.name = "ContentError";
  }
}

function readPattern(file: string): Pattern {
  const rel = `content/patterns/${file}`;
  const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
  const { data, content } = matter(raw);

  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) throw new ContentError(rel, formatIssues(parsed.error));

  const { body, extras, citations } = applyCitations(
    splitBody(content),
    parsed.data.sources,
    rel,
    {
      antiPattern: escapeHtml(parsed.data.without.caption),
      antiPatternNote: storyEvidenceLeads(escapeHtml(parsed.data.antiPatternNote ?? "")),
      // Per-claim labels in a story are rendered but hidden until the reader
      // asks for them (`is-claim`), so the story reads as continuous prose.
      taleStory: storyEvidenceLeads(escapeHtml(parsed.data.cautionaryTale?.story ?? ""), "is-claim"),
    },
  );

  // When every consideration is sourced, the labels used to be stripped and
  // the section said once that each carried a source. That note is gone
  // (it described what the margin already shows), so the labels stay: they
  // are the only thing that tells a reader an Illustrative or Speculative
  // claim inside an otherwise Observed item is weaker than its neighbours.
  const considerationsAllSourced = allConsiderationsSourced(body.considerations ?? "");

  // The tale's source is validated the same way a [cite:] is: naming a source
  // that is not on the page fails the build rather than rendering a tale whose
  // citation links nowhere.
  //
  // It is also *numbered* the same way. The tale's citation is written in
  // frontmatter rather than as a `[cite:]`, so it never passed through
  // applyCitations and its number was only in `citations` when some other
  // sentence on the page happened to cite the same source. Where none did,
  // the footnote silently disappeared and the opening paragraph read as
  // unsourced — which is what happened on Shared Mental Model. Registering
  // the ids here means a tale's citation is present because the tale names
  // it, not because a design consideration two screens down does.
  const tale = parsed.data.cautionaryTale;
  const numbers = sourceNumbers(parsed.data.sources);
  for (const id of tale ? taleSourceIds(tale) : []) {
    if (!parsed.data.sources.some((source) => source.id === id)) {
      throw new Error(
        `${rel}: cautionaryTale.sourceId names "${id}", ` +
          `which is not the id of any source in this file.`,
      );
    }
    citations[id] = numbers[id];
  }

  // A story that cites inline has to cite only sources the tale names, so
  // `sourceId` stays the complete list of what the opening rests on.
  const taleCitesInline = Boolean(tale?.story.includes("[cite:"));
  if (tale && taleCitesInline) {
    const named = new Set(taleSourceIds(tale));
    const stray = [...tale.story.matchAll(/\[cite:([a-z0-9][a-z0-9-]*)\]/g)]
      .map((m) => m[1])
      .filter((id) => !named.has(id));
    if (stray.length > 0) {
      throw new Error(
        `${rel}: cautionaryTale.story cites ${[...new Set(stray)].map((id) => `"${id}"`).join(", ")}, ` +
          `which ${stray.length === 1 ? "is" : "are"} not named in cautionaryTale.sourceId.`,
      );
    }
  }

  return {
    ...parsed.data,
    slug: file.replace(/\.md$/, "").replace(/^\d+-/, ""),
    body,
    file: rel,
    citations,
    antiPatternHtml: paragraphs(extras.antiPattern),
    antiPatternNoteHtml: extras.antiPatternNote,
    taleParagraphs: tale ? taleParagraphs(extras.taleStory) : [],
    taleCitesInline,
    taleClaimGrade: lowestStoryGrade(tale?.story ?? ""),
    considerationsAllSourced,
    fieldEvidence: countEvidence(body.inTheField),
  };
}

/** Checks that no single file can make on its own. */
function checkLibrary(patterns: Pattern[]): void {
  const problems: string[] = [];
  const seenNumbers = new Map<number, string>();
  const seenSlugs = new Map<string, string>();
  const bySlug = new Map(patterns.map((p) => [p.slug, p]));

  for (const p of patterns) {
    const clashingNumber = seenNumbers.get(p.number);
    if (clashingNumber) problems.push(`${p.file}: number ${p.number} is already used by ${clashingNumber}`);
    else seenNumbers.set(p.number, p.file);

    const clashingSlug = seenSlugs.get(p.slug);
    if (clashingSlug) problems.push(`${p.file}: slug "${p.slug}" is already used by ${clashingSlug}`);
    else seenSlugs.set(p.slug, p.file);

    for (const r of p.related) {
      if (r.slug === p.slug) problems.push(`${p.file}: related "${r.slug}" points at itself`);
      else if (!bySlug.has(r.slug)) problems.push(`${p.file}: related "${r.slug}" is not a pattern`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Content problems across patterns:\n\n${problems.map((p) => `  ${p}`).join("\n")}`);
  }
}

let cache: Pattern[] | undefined;

/**
 * Every pattern, ordered by `number`, whatever its status. Status tells a
 * reader how far to trust a page; it does not decide whether they can see it.
 * Files starting with "_" are ignored.
 */
export function getAllPatterns(): Pattern[] {
  if (cache) return cache;

  const patterns: Pattern[] = [];
  const failures: ContentError[] = [];

  for (const file of fs.readdirSync(CONTENT_DIR)) {
    if (!file.endsWith(".md") || file.startsWith("_")) continue;
    try {
      patterns.push(readPattern(file));
    } catch (err) {
      if (err instanceof ContentError) failures.push(err);
      else throw err;
    }
  }

  if (failures.length > 0) {
    const files = failures.length === 1 ? "file" : "files";
    throw new Error(
      `Invalid frontmatter in ${failures.length} ${files}:\n\n` +
        failures.map((f) => `  ${f.message}`).join("\n\n"),
    );
  }

  patterns.sort((a, b) => a.number - b.number);
  checkLibrary(patterns);
  checkAgainstManifest();

  // Only cache in production: in dev, editing a .md file should show up on reload.
  if (process.env.NODE_ENV === "production") cache = patterns;
  return patterns;
}

let sourcesWarned = false;
let incidentsWarned = false;

/**
 * Every page against content/sources.yml (lib/sources.ts). Read from the raw
 * files, because the labels and citations it checks are markdown, gone by the
 * time a pattern is built.
 */
function checkAgainstManifest(): void {
  const pages = fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
      const sources = (data.sources ?? []) as { id?: string; note?: string }[];
      return {
        file: `content/patterns/${file}`,
        sourceIds: sources.map((s) => s.id).filter((id): id is string => Boolean(id)),
        sourceNotes: Object.fromEntries(
          sources.filter((s) => s.id).map((s) => [s.id as string, s.note ?? ""]),
        ),
        texts: [content, data.cautionaryTale?.story ?? "", data.antiPatternNote ?? ""],
        tale: data.cautionaryTale
          ? {
              sourceIds: ([] as string[]).concat(data.cautionaryTale.sourceId ?? []),
              date: String(data.cautionaryTale.date ?? ""),
            }
          : undefined,
      };
    });
  const { problems, warnings } = checkSources(pages);
  if (problems.length > 0) {
    throw new Error(`Pages that disagree with the manifest:\n  ${problems.join("\n  ")}`);
  }
  if (warnings.length > 0 && !sourcesWarned) {
    sourcesWarned = true;
    console.warn(`Labels their sources may not carry (content/sources.yml):\n  ${warnings.join("\n  ")}`);
  }

  // Anchor incidents against content/incident-index.md (lib/incidents.ts).
  const manifest = readSourceManifest();
  const incidentPages = fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
      const taleIds = ([] as string[]).concat(data.cautionaryTale?.sourceId ?? []);
      return {
        file: `content/patterns/${file}`,
        anchor: data.anchorIncident as { slug: string; label: string } | undefined,
        taleIncident: taleIds.map((id) => manifest.get(id)?.incident).find(Boolean),
      };
    });
  const incidents = checkIncidents(incidentPages);
  if (incidents.problems.length > 0) {
    throw new Error(
      `Anchor incidents that disagree with the index:\n  ${incidents.problems.join("\n  ")}`,
    );
  }
  if (incidents.warnings.length > 0 && !incidentsWarned) {
    incidentsWarned = true;
    console.warn(`Anchor incidents (content/incident-index.md):\n  ${incidents.warnings.join("\n  ")}`);
  }
}

export function getPattern(slug: string): Pattern | undefined {
  return getAllPatterns().find((p) => p.slug === slug);
}

/** The narrow shape the index sends to the browser. */
export function toCardData(p: Pattern): PatternCardData {
  return {
    slug: p.slug,
    number: p.number,
    name: p.name,
    intent: p.cardIntent ?? p.intent,
    incident: p.anchorIncident?.label ?? null,
    moment: p.moment,
    domains: p.domains,
    status: p.status,
    aliases: p.aliases,
    calibration: calibrate(p.fieldEvidence),
  };
}

export function getPatternsByMoment(moment: Moment): Pattern[] {
  return getAllPatterns().filter((p) => p.moment === moment);
}

/**
 * Previous and next within the same Moment, so the pager walks a coherent
 * group rather than the whole library by number.
 */
export function getMomentNeighbors(pattern: Pattern): {
  prev?: Pattern;
  next?: Pattern;
  total: number;
} {
  const siblings = getPatternsByMoment(pattern.moment);
  const i = siblings.findIndex((p) => p.slug === pattern.slug);
  return { prev: siblings[i - 1], next: siblings[i + 1], total: siblings.length };
}

/** One related pattern as the card shows it: "Requires · 05", then the note. */
export type RelationEntry = {
  key: RelationKey;
  label: string;
  pattern: Pattern;
  note: string;
};

/**
 * Every relationship touching this pattern as one flat list, in the order the
 * group headings used to run. The cards carry their own relation label, so
 * the grouping headings are gone and the list is read straight through.
 */
export function getRelations(pattern: Pattern): RelationEntry[] {
  return getRelationGroups(pattern).flatMap((group) =>
    group.entries.map((entry) => ({
      key: group.key,
      label: group.label,
      pattern: entry.pattern,
      note: entry.note,
    })),
  );
}

export type RelationGroup = {
  key: RelationKey;
  label: string;
  entries: { pattern: Pattern; note: string }[];
};

/**
 * Every relationship touching this pattern, grouped for display. Outgoing
 * edges keep their type; incoming ones are inverted, so an edge written once
 * on B shows up correctly on A ("B requires A" reads as "Required by B").
 */
export function getRelationGroups(pattern: Pattern): RelationGroup[] {
  const all = getAllPatterns();
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const grouped = new Map<RelationKey, { pattern: Pattern; note: string }[]>();

  const push = (key: RelationKey, target: Pattern | undefined, note: string) => {
    if (!target) return;
    const entries = grouped.get(key) ?? [];
    if (entries.some((e) => e.pattern.slug === target.slug)) return;
    entries.push({ pattern: target, note });
    grouped.set(key, entries);
  };

  for (const r of pattern.related) {
    push(r.type, bySlug.get(r.slug), r.note);
  }

  for (const other of all) {
    if (other.slug === pattern.slug) continue;
    for (const r of other.related) {
      if (r.slug !== pattern.slug) continue;
      push(INVERSE_RELATIONS[r.type as Relation], other, r.note);
    }
  }

  return RELATION_ORDER.filter((key) => grouped.has(key)).map((key) => ({
    key,
    label: RELATION_LABELS[key],
    entries: grouped.get(key)!.sort((a, b) => a.pattern.number - b.pattern.number),
  }));
}
