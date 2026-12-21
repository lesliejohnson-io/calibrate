import fs from "node:fs";
import path from "node:path";

/**
 * content/incident-index.md, checked the way content/sources.yml is.
 *
 * The anchor incident lives in each pattern's frontmatter (`anchorIncident`,
 * a slug and the label the card prints); the index is the human-readable
 * table of them. The build reads one column of it, headed Slug, and nothing
 * else, so the rest of the table can be shaped for people.
 *
 * Problems fail the build: a pattern naming a slug the index lacks, two
 * patterns naming one slug, a slug listed twice. Warnings are judgments the
 * build cannot make: a row no pattern names, an anchor that differs from
 * the incident the opening story cites, a label whose year is not the
 * slug's.
 */

const FILE = path.join(process.cwd(), "content", "incident-index.md");
const COLUMN = "Slug";

/** The slugs in the Slug column, in table order. */
export function readIncidentIndex(): string[] {
  if (!fs.existsSync(FILE)) throw new Error("content/incident-index.md is missing");
  const rows = fs
    .readFileSync(FILE, "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim().startsWith("|"))
    .map((line) =>
      line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((cell) => cell.trim().replace(/^`|`$/g, "")),
    );
  const header = rows.findIndex((cells) => cells.includes(COLUMN));
  if (header === -1) throw new Error(`content/incident-index.md: no column headed ${COLUMN}`);
  const col = rows[header].indexOf(COLUMN);
  return rows
    .slice(header + 1)
    .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)))
    .map((cells) => cells[col] ?? "")
    .filter(Boolean);
}

export function checkIncidents(
  pages: {
    file: string;
    anchor?: { slug: string; label: string };
    /** The incident slug on the opening story's source, if it has one. */
    taleIncident?: string;
  }[],
): { problems: string[]; warnings: string[] } {
  const problems: string[] = [];
  const warnings: string[] = [];

  const index = readIncidentIndex();
  const listed = new Set<string>();
  for (const slug of index) {
    if (listed.has(slug)) problems.push(`content/incident-index.md: "${slug}" is listed twice`);
    listed.add(slug);
  }

  const anchoredBy = new Map<string, string>();
  for (const page of pages) {
    if (!page.anchor) continue;
    const { slug, label } = page.anchor;

    if (!listed.has(slug)) {
      problems.push(`${page.file}: anchor incident "${slug}" is not in content/incident-index.md`);
    }
    const other = anchoredBy.get(slug);
    if (other) problems.push(`${page.file}: anchor incident "${slug}" already anchors ${other}`);
    else anchoredBy.set(slug, page.file);

    if (page.taleIncident && page.taleIncident !== slug) {
      warnings.push(
        `${page.file}: anchored to "${slug}", but its opening story cites "${page.taleIncident}"`,
      );
    }
    const slugYear = slug.match(/(\d{4})$/)?.[1];
    const labelYear = label.match(/\b(\d{4})\b/)?.[1];
    if (slugYear && labelYear !== slugYear) {
      warnings.push(`${page.file}: label "${label}" is not dated ${slugYear}, the year of "${slug}"`);
    }
  }

  for (const slug of index) {
    if (!anchoredBy.has(slug)) {
      warnings.push(`content/incident-index.md: "${slug}" is not any pattern's anchor incident`);
    }
  }

  return { problems, warnings };
}
