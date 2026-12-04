import { execFileSync } from "node:child_process";

export type Commit = {
  hash: string;
  date: string;
  /** Slugs of the patterns this commit touched. */
  patterns: string[];
};

const RECORD = "\x1e";
const FIELD = "\x1f";

/**
 * Commit history, used alongside the `updated` fields to build the changelog.
 *
 * Deliberately best-effort: a build can run without a .git directory, and
 * hosts commonly use a shallow clone, so a missing or partial history returns
 * an empty list and the page falls back to the frontmatter dates rather than
 * failing the build.
 */
function readCommits(): Commit[] {
  let raw: string;
  try {
    raw = execFileSync(
      "git",
      [
        "log",
        "--date=short",
        `--pretty=format:${RECORD}%h${FIELD}%ad`,
        "--name-only",
        "--no-merges",
        "-n",
        "200",
      ],
      { cwd: process.cwd(), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    );
  } catch {
    return [];
  }

  return raw
    .split(RECORD)
    .filter((block) => block.trim() !== "")
    .map((block) => {
      const [header, ...fileLines] = block.split("\n");
      const [hash, date] = header.split(FIELD);
      const patterns = fileLines
        .map((line) => line.trim())
        .filter((line) => /^content\/patterns\/.+\.md$/.test(line) && !line.includes("/_"))
        .map((line) => line.replace(/^content\/patterns\/\d*-?/, "").replace(/\.md$/, ""));

      return { hash, date, patterns: [...new Set(patterns)] };
    })
    .filter((c) => Boolean(c.hash && c.date));
}

let cache: Commit[] | undefined;

export function getCommits(): Commit[] {
  if (cache) return cache;
  const commits = readCommits();
  if (process.env.NODE_ENV === "production") cache = commits;
  return commits;
}

export type ChangelogDay = {
  date: string;
  /** Slugs of the patterns that changed this day, each once. */
  patterns: string[];
};

/**
 * One entry per date, newest first: the patterns that changed that day.
 *
 * A pattern counts as changed on a date if a commit that day touched its
 * file, or if its frontmatter `updated` field records that date. The second
 * source keeps the page right where history is missing (a shallow clone, or
 * a change not yet committed). The page lists names only, so a commit's
 * message and hash are not carried.
 */
export function buildChangelog(
  commits: Commit[],
  patterns: { slug: string; updated: string }[],
): ChangelogDay[] {
  const days = new Map<string, Set<string>>();

  const add = (date: string, slug: string) => {
    const day = days.get(date) ?? new Set<string>();
    day.add(slug);
    days.set(date, day);
  };

  for (const commit of commits) for (const slug of commit.patterns) add(commit.date, slug);
  for (const p of patterns) add(p.updated, p.slug);

  return [...days.entries()]
    .map(([date, slugs]) => ({ date, patterns: [...slugs] }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
