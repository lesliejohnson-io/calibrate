import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

/**
 * The source manifest, `content/sources.yml`: every source any page lists,
 * with what kind of document it is and whether it has been read. The pages
 * are checked against it here, so a label cannot claim more than its source
 * supports without the build saying so.
 */

const FILE = path.join(process.cwd(), "content", "sources.yml");

export const SOURCE_KINDS = [
  "official-record",
  "standard",
  "manufacturer",
  "news-secondary",
  "wiki-forum",
  "tutorial-blog",
  "research",
] as const;

export const READ_STATES = ["full", "partial", "no"] as const;

const entrySchema = z
  .object({
  id: z.string().min(1),
  title: z.string().min(1),
  publisher: z.string().min(1),
  kind: z.enum(SOURCE_KINDS),
  read: z.enum(READ_STATES),
  /** For a partial read, the part that was read: a section, chapter or page range. */
  part: z.string().min(1).optional(),
  /**
   * The source is the body that investigated the event, or the original
   * investigator or study, cited for its own findings. An official publisher
   * is not enough on its own.
   */
  original: z.boolean(),
  basis: z.string().min(1),
  })
  .refine((e) => (e.read === "partial") === Boolean(e.part), {
    message: "a partial read names its `part`, and only a partial read has one",
  });

const fileSchema = z.object({ sources: z.array(entrySchema) });

export type ManifestEntry = z.infer<typeof entrySchema>;

export function readSourceManifest(): Map<string, ManifestEntry> {
  const raw = fs.readFileSync(FILE, "utf8");
  // Parsed as front matter, as the changelog is, so no second YAML library.
  const parsed = fileSchema.safeParse(matter(`---\n${raw}\n---\n`).data);
  if (!parsed.success) {
    throw new Error(`content/sources.yml: ${z.prettifyError(parsed.error)}`);
  }
  const map = new Map<string, ManifestEntry>();
  for (const entry of parsed.data.sources) {
    if (map.has(entry.id)) throw new Error(`content/sources.yml: "${entry.id}" is listed twice`);
    map.set(entry.id, entry);
  }
  return map;
}

const LEAD = /\*\*(Observed|Cited|Illustrative|Speculative)(?:\s*·\s*[^*]*?)?\.?\*\*/g;
const CITE = /\[cite:([a-z0-9][a-z0-9-]*)\]/g;

/**
 * Each labelled claim in a piece of markdown: the label, and the sources cited
 * between it and the next label or the end of its paragraph or list item.
 */
function labelledClaims(text: string): { level: string; ids: string[]; excerpt: string }[] {
  const claims: { level: string; ids: string[]; excerpt: string }[] = [];
  const blocks = text.split(/\r?\n\s*\r?\n|\r?\n(?=\s*- )/);
  for (const block of blocks) {
    const leads = [...block.matchAll(LEAD)];
    leads.forEach((m, i) => {
      const start = m.index! + m[0].length;
      const end = i + 1 < leads.length ? leads[i + 1].index! : block.length;
      const segment = block.slice(start, end);
      claims.push({
        level: m[1],
        ids: [...new Set([...segment.matchAll(CITE)].map((c) => c[1]))],
        excerpt: segment.replace(/\[cite:[^\]]+\]/g, "").replace(/\s+/g, " ").trim().slice(0, 48),
      });
    });
  }
  return claims;
}

/**
 * Checks every page against the manifest. Observed requires an original
 * source read in full, or read in part where the page's source note names
 * the part read, which is the page's statement that the part covers the
 * claim. Cited requires an original source of any kind. A source a page lists that the
 * manifest lacks is a problem, and fails the build: the manifest only works
 * if it is complete. A label its sources cannot carry is a warning, because
 * deciding what to do about it is a judgment the build cannot make.
 */
export function checkSources(
  pages: { file: string; sourceIds: string[]; sourceNotes: Record<string, string>; texts: string[] }[],
): { problems: string[]; warnings: string[] } {
  const manifest = readSourceManifest();
  const problems: string[] = [];
  const warnings: string[] = [];

  for (const page of pages) {
    for (const id of page.sourceIds) {
      if (!manifest.has(id)) problems.push(`${page.file}: source "${id}" is not in content/sources.yml`);
    }
    for (const text of page.texts) {
      for (const claim of labelledClaims(text)) {
        if (claim.level !== "Observed" && claim.level !== "Cited") continue;
        for (const id of claim.ids) {
          const entry = manifest.get(id);
          if (!entry) continue;
          const at = `${page.file}: ${claim.level} "${claim.excerpt}…" cites ${id}`;
          // Both labels need the original: the investigating body, the
          // original study, or a maker on its own product, whatever its kind.
          if (!entry.original) {
            warnings.push(`${at}, which is not original (${entry.kind})`);
          } else if (claim.level === "Observed") {
            if (entry.read === "no") {
              warnings.push(`${at}, which has not been read`);
            } else if (entry.read === "partial") {
              const note = (page.sourceNotes[id] ?? "").toLowerCase();
              if (!note.includes(entry.part!.toLowerCase())) {
                warnings.push(
                  `${at}, read only in part (${entry.part}); the page's source note must name that part`,
                );
              }
            }
          }
        }
      }
    }
  }
  return { problems, warnings };
}
