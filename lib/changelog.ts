import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

/**
 * The changelog is a hand-kept entries file, `content/changelog.yml`, logged
 * by change rather than by commit (review-standard-rollout.md §4). Two views
 * are built from it here, so they cannot drift: the site log on /changelog,
 * and each pattern's revision history and revision number.
 */

const FILE = path.join(process.cwd(), "content", "changelog.yml");

/** js-yaml reads an unquoted 2026-12-04 as a Date; keep dates as ISO days. */
const isoDay = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected a YYYY-MM-DD date"),
);

/** Folded scalars end in a newline; the page wants the sentence alone. */
const text = z.string().transform((s) => s.trim()).pipe(z.string().min(1));

const EntrySchema = z.object({
  date: isoDay,
  class: z.string(),
  scope: z.enum(["all", "library", "site", "list"]),
  patterns: z.array(z.string()).default([]),
  summary: text,
  consequence: text.optional(),
});

const FileSchema = z.object({
  version: z.string(),
  updated: isoDay,
  classes: z.record(z.string(), z.object({ material: z.boolean() })),
  entries: z.array(EntrySchema),
});

export type Scope = z.infer<typeof EntrySchema>["scope"];

export type ChangelogEntry = z.infer<typeof EntrySchema> & {
  /** From the class, never set per entry. */
  material: boolean;
};

export type Changelog = {
  version: string;
  updated: string;
  entries: ChangelogEntry[];
};

/** Display names for the class keys. */
export const CLASS_LABELS: Record<string, string> = {
  added: "Added",
  retired: "Retired",
  "checks-changed": "Checks changed",
  reframed: "Reframed",
  status: "Status",
  verified: "Verified",
  sourcing: "Sourcing",
  editorial: "Editorial",
  unaccounted: "Unaccounted",
};

export function classLabel(key: string): string {
  return CLASS_LABELS[key] ?? key;
}

/**
 * Reads and checks the file against the slugs that exist. A structural fault
 * (an unknown class, a list scope with no patterns, a slug that is not a
 * pattern, a consequence on a non-material class) fails the build. A material
 * entry with no consequence only warns: the seeded log has one, and writing a
 * consequence the record does not support would be worse than the gap.
 */
export function readChangelog(slugs: string[]): Changelog {
  const raw = fs.readFileSync(FILE, "utf8");
  // gray-matter is already a dependency and parses YAML with js-yaml; the
  // file is passed as front matter so no second YAML library is needed.
  const parsed = FileSchema.safeParse(matter(`---\n${raw}\n---\n`).data);
  if (!parsed.success) {
    throw new Error(`content/changelog.yml: ${z.prettifyError(parsed.error)}`);
  }

  const { version, updated, classes, entries } = parsed.data;
  const known = new Set(slugs);
  const problems: string[] = [];
  const warnings: string[] = [];

  const out = entries.map((e, i) => {
    const at = `entry ${i + 1} (${e.date}, ${e.class})`;
    const cls = classes[e.class];
    if (!cls) problems.push(`${at}: class "${e.class}" is not listed under classes`);
    const material = cls?.material ?? false;

    if (e.scope === "list" && e.patterns.length === 0) {
      problems.push(`${at}: scope is list but no patterns are named`);
    }
    if (e.scope !== "list" && e.patterns.length > 0) {
      problems.push(`${at}: patterns are named but scope is ${e.scope}, not list`);
    }
    for (const slug of e.patterns) {
      if (!known.has(slug)) problems.push(`${at}: "${slug}" is not a pattern`);
    }
    if (material && !e.consequence) {
      warnings.push(`${at}: material class with no consequence`);
    }
    if (!material && e.consequence) {
      problems.push(`${at}: consequence on a non-material class`);
    }
    return { ...e, material };
  });

  if (problems.length > 0) {
    throw new Error(`content/changelog.yml:\n  ${problems.join("\n  ")}`);
  }
  if (warnings.length > 0 && !warned) {
    warned = true;
    console.warn(`content/changelog.yml:\n  ${warnings.join("\n  ")}`);
  }

  return { version, updated, entries: out };
}

let warned = false;
let cache: { key: string; log: Changelog } | undefined;

export function getChangelog(slugs: string[]): Changelog {
  const key = slugs.join(",");
  if (cache && cache.key === key && process.env.NODE_ENV === "production") return cache.log;
  const log = readChangelog(slugs);
  cache = { key, log };
  return log;
}

/** Whether an entry applies to a given pattern page. */
export function touches(entry: ChangelogEntry, slug: string): boolean {
  if (entry.scope === "all" || entry.scope === "library") return true;
  if (entry.scope === "list") return entry.patterns.includes(slug);
  return false;
}

const newestFirst = (a: ChangelogEntry, b: ChangelogEntry) => b.date.localeCompare(a.date);

/** The material entries touching a pattern, newest first. */
export function patternHistory(log: Changelog, slug: string): ChangelogEntry[] {
  return log.entries.filter((e) => e.material && touches(e, slug)).sort(newestFirst);
}

/** Revision number: the count of material entries touching the pattern. */
export function revision(log: Changelog, slug: string): number {
  return patternHistory(log, slug).length;
}

export type ChangelogDay = { date: string; entries: ChangelogEntry[] };

/**
 * Every entry, grouped by date, newest first. Within a day the order is the
 * file's own, so the entry written first in the file reads first.
 */
export function siteLog(log: Changelog): ChangelogDay[] {
  const days = new Map<string, ChangelogEntry[]>();
  for (const e of log.entries) days.set(e.date, [...(days.get(e.date) ?? []), e]);
  return [...days.entries()]
    .map(([date, entries]) => ({ date, entries }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
