/**
 * The pattern page's margin apparatus (calibrate-build-spec.md §6).
 *
 * Two body sections are split into structured entries here, from the HTML
 * the markdown already renders to, so the content files keep their plain
 * prose and nothing is re-worded:
 *
 *  - Design considerations: lead-in evidence labels, the rule, the why.
 *  - In the field: the lead-in label and domain, the entry, and any later
 *    labelled claim inside it as its own line.
 *
 * Clause pointers — a standard's paragraph numbers written in parentheses,
 * "(4.1.3-1)", or a recommendation number, "(A-07-71)" — are lifted out of
 * the running text and become margin notes beside the entry, keyed to the
 * citation they belong to. The endnotes carry the works; the margin carries
 * only the pointer into one. Nothing else in the prose moves.
 */

/** One evidence pill, as `pill()` in lib/patterns.ts writes it. */
const PILL_SRC =
  String.raw`<span class="tag tag-evidence[^"]*"><span class="sr-only">Evidence: <\/span>\w+<span class="sr-only">\.<\/span><\/span>`;
const LEAD_PILLS = new RegExp(String.raw`^\s*((?:${PILL_SRC}\s*)+)`);
const PILL_SPLIT = new RegExp(String.raw`\s*(?=${PILL_SRC})`);
const PILL_ONLY = new RegExp(String.raw`^(${PILL_SRC})\s*`);

/** A superscript citation, as lib/citations.ts writes it. */
const CITE = /<sup class="cite"><a href="#([^"]+)"[^>]*>(\d+)<\/a><\/sup>/g;

/**
 * One clause: "4.2.6.1-2" (a paragraph number) or "A-07-71" (a
 * recommendation number). A parenthesis holding only clauses — optionally
 * after the document's short name, "NUREG-0700 4.2.6.2-2, 4.2.6.3-1" — is a
 * pointer. A parenthesis with anything else in it is prose and stays.
 */
const CLAUSE = String.raw`(?:[A-Z]{1,3}-)?\d+(?:\.\d+)*-\d+`;
const POINTER = new RegExp(
  String.raw`\s*\((?:([A-Z][A-Z0-9]*-\d+)\s+)?(${CLAUSE}(?:,\s*${CLAUSE})*)\)`,
  "g",
);

export type MarginNote = {
  /** The citation's number, which is also its endnote's. */
  n: number;
  /** The endnote it points into. */
  href: string;
  /** e.g. "NUREG-0700 §4.1.3-1" or "A-07-71". Plain text. */
  text: string;
};

type RawPointer = { n: number; href: string; prefix?: string; clauses: string[] };

/**
 * Lifts every clause pointer out of `html` and assigns each to the nearest
 * citation, before or after it: "[2] (4.1.3-1)" and "(NUREG-0700 4.2.6.2-2).[2]"
 * both belong to source 2. A pointer with no citation in its entry stays in
 * the text, because a margin note that points at nothing is worse than an
 * inline one.
 */
function liftPointers(html: string): { html: string; pointers: RawPointer[] } {
  const cites = [...html.matchAll(CITE)].map((m) => ({
    at: m.index!,
    end: m.index! + m[0].length,
    href: `#${m[1]}`,
    n: Number(m[2]),
  }));
  if (cites.length === 0) return { html, pointers: [] };

  const pointers: RawPointer[] = [];
  const out = html.replace(POINTER, (match, prefix: string | undefined, list: string, offset: number) => {
    const end = offset + match.length;
    const nearest = cites.reduce((best, c) => {
      const d = c.end <= offset ? offset - c.end : Math.max(0, c.at - end);
      const bd = best.end <= offset ? offset - best.end : Math.max(0, best.at - end);
      return d < bd ? c : best;
    });
    pointers.push({
      n: nearest.n,
      href: nearest.href,
      prefix,
      clauses: list.split(/,\s*/),
    });
    return "";
  });
  return { html: out, pointers };
}

/**
 * Merges the pointers of one entry into one note per source, in reading
 * order. The document's short name is taken from wherever the page wrote it
 * ("NUREG-0700 4.2.6.2-2"), and applied to every note on that source; the
 * library never supplies a name the page did not use.
 */
function toNotes(pointers: RawPointer[], prefixes: Map<number, string>): MarginNote[] {
  const bySource = new Map<number, RawPointer>();
  for (const p of pointers) {
    const seen = bySource.get(p.n);
    if (seen) seen.clauses.push(...p.clauses.filter((c) => !seen.clauses.includes(c)));
    else bySource.set(p.n, { ...p, clauses: [...p.clauses] });
  }
  return [...bySource.values()].map((p) => {
    const name = prefixes.get(p.n);
    // Paragraph numbers take a section mark; a recommendation number is a
    // name, not a section, and is printed as it is.
    const clauses = p.clauses.map((c) => (/^\d/.test(c) ? `§${c}` : c)).join(", ");
    return { n: p.n, href: p.href, text: name ? `${name} ${clauses}` : clauses };
  });
}

function collectPrefixes(all: RawPointer[][]): Map<number, string> {
  const prefixes = new Map<number, string>();
  for (const p of all.flat()) if (p.prefix && !prefixes.has(p.n)) prefixes.set(p.n, p.prefix);
  return prefixes;
}

/* ---------- Design considerations ---------- */

export type ConsiderationEntry = {
  /** Evidence pills that open the item, before the rule. HTML. */
  labels: string;
  /** The rule, bold in the markdown. HTML, without the <strong>. */
  rule: string;
  /** Everything after the rule. HTML, pointers lifted out. */
  why: string;
  notes: MarginNote[];
};

/**
 * The considerations list as entries. Returns null when the section is not
 * one list of items, so the page can fall back to rendering it as written.
 */
export function structureConsiderations(html: string): ConsiderationEntry[] | null {
  const list = /^\s*<[ou]l>\s*([\s\S]*?)\s*<\/[ou]l>\s*$/.exec(html);
  if (!list) return null;
  const items = [...list[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
  if (items.length === 0) return null;

  const lifted = items.map(liftPointers);
  const prefixes = collectPrefixes(lifted.map((l) => l.pointers));

  return lifted.map(({ html: inner, pointers }) => {
    const lead = LEAD_PILLS.exec(inner);
    const labels = lead ? lead[1].trim() : "";
    let rest = lead ? inner.slice(lead[0].length) : inner;

    const rule = /^<strong>([\s\S]*?)<\/strong>\s*/.exec(rest);
    rest = rule ? rest.slice(rule[0].length) : rest;

    return {
      labels,
      rule: rule ? rule[1] : "",
      why: rest.trim(),
      notes: toNotes(pointers, prefixes),
    };
  });
}

/* ---------- In the field ---------- */

export type FieldEntry = {
  /** The lead-in pill, or "" for a paragraph that has none. HTML. */
  label: string;
  /** The domain from the lead-in, "Maritime", without its full stop. HTML. */
  domain: string;
  /** The entry up to its next labelled claim. HTML. */
  text: string;
  /** Each later labelled claim in the entry: its pill and its text. HTML. */
  claims: { label: string; text: string }[];
  notes: MarginNote[];
};

/**
 * In the field as entries: one per paragraph. The lead-in becomes the head
 * row (pill, then domain), and a labelled claim later in the paragraph —
 * "**Speculative.** A suppression that outlives…" — becomes a line of its own
 * under the entry, with its label. Every word of the paragraph is kept, in
 * order; only where it sits changes.
 */
export function structureField(html: string): FieldEntry[] | null {
  const paras = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1].trim());
  const leftover = html.replace(/<p>[\s\S]*?<\/p>/g, "").trim();
  if (paras.length === 0 || leftover) return null;

  const lifted = paras.map(liftPointers);
  const prefixes = collectPrefixes(lifted.map((l) => l.pointers));

  return lifted.map(({ html: inner, pointers }) => {
    let label = "";
    let domain = "";
    let rest = inner;

    const lead = PILL_ONLY.exec(rest);
    if (lead) {
      label = lead[1];
      rest = rest.slice(lead[0].length);
      const dom = /^<strong>([^<]*?)\.?<\/strong>\s*/.exec(rest);
      if (dom) {
        domain = dom[1];
        rest = rest.slice(dom[0].length);
      }
    }

    const [text, ...later] = rest.split(PILL_SPLIT);
    const claims = later.map((part) => {
      const m = PILL_ONLY.exec(part)!;
      return { label: m[1], text: part.slice(m[0].length).trim() };
    });

    return { label, domain, text: text.trim(), claims, notes: toNotes(pointers, prefixes) };
  });
}

/* ---------- In the field: mark the exception ---------- */

const GRADES = ["observed", "cited", "illustrative", "speculative"] as const;
type Grade = (typeof GRADES)[number];

function gradeOf(label: string): Grade | null {
  const m = /tag-evidence tag-(observed|cited|illustrative|speculative)\b/.exec(label);
  return m ? (m[1] as Grade) : null;
}

/**
 * In the field, labelled the way Design considerations are: the grade most
 * of the section shares is named once at its head, and only the labels that
 * differ from it are shown.
 *
 * - Only where every entry opens with a label. An unlabelled paragraph under
 *   a "unless marked" caption would read as carrying the caption's grade.
 * - Only where the common grade appears at least twice; otherwise a caption
 *   adds a label rather than saving one.
 * - A later claim keeps its label whenever the claim before it in the same
 *   entry has a different grade, because that label is what tells the reader
 *   the grade has changed.
 *
 * Ties go to the stronger grade, in schema order. The page's own labels are
 * untouched in the HTML the evidence counts are read from, so the counts and
 * the build's checks still see every one.
 */
export function markFieldExceptions(entries: FieldEntry[]): {
  entries: FieldEntry[];
  common: Grade | null;
} {
  const none = { entries, common: null };
  if (entries.length === 0 || entries.some((e) => !gradeOf(e.label))) return none;

  const tally = new Map<Grade, number>();
  for (const e of entries) {
    for (const label of [e.label, ...e.claims.map((c) => c.label)]) {
      const g = gradeOf(label);
      if (g) tally.set(g, (tally.get(g) ?? 0) + 1);
    }
  }
  const common = GRADES.reduce<Grade | null>(
    (best, g) => ((tally.get(g) ?? 0) > (best ? tally.get(best)! : 0) ? g : best),
    null,
  );
  if (!common || tally.get(common)! < 2) return none;

  return {
    common,
    entries: entries.map((e) => {
      let previous = gradeOf(e.label);
      const claims = e.claims.map((c) => {
        const g = gradeOf(c.label);
        const keep = g !== common || previous !== common;
        previous = g;
        return keep ? c : { ...c, label: "" };
      });
      return { ...e, label: gradeOf(e.label) === common ? "" : e.label, claims };
    }),
  };
}

/* ---------- Evidence counts ---------- */

export type EvidenceCounts = {
  observed: number;
  cited: number;
  illustrative: number;
  speculative: number;
};

/**
 * Every evidence label in a rendered section, counted. Read from the page's
 * own labels, so the count cannot disagree with what the page shows.
 */
export function countEvidence(html: string | undefined): EvidenceCounts {
  const counts: EvidenceCounts = { observed: 0, cited: 0, illustrative: 0, speculative: 0 };
  for (const m of (html ?? "").matchAll(/tag-evidence tag-(observed|cited|illustrative|speculative)\b/g)) {
    counts[m[1] as keyof EvidenceCounts]++;
  }
  return counts;
}
