import type { Metadata } from "next";
import Link from "next/link";
import { buildChangelog, getCommits } from "@/lib/changelog";
import { getAllPatterns } from "@/lib/patterns";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Which patterns changed, and when.",
};

export default function ChangelogPage() {
  const patterns = getAllPatterns();
  const bySlug = new Map(patterns.map((p) => [p.slug, p]));
  const commits = getCommits();
  /**
   * Only changes to patterns belong on this page, and only their names: no
   * commit messages, hashes or numbers. Each date lists the patterns that
   * changed that day, in library order.
   *
   * A slug from history that no longer names a pattern (a file since renamed
   * or removed) is dropped, and a date left with nothing on it goes with it.
   */
  const days = buildChangelog(
    commits,
    patterns.map((p) => ({ slug: p.slug, updated: p.updated })),
  )
    .map((day) => ({
      date: day.date,
      patterns: day.patterns
        .map((slug) => bySlug.get(slug))
        .filter((p) => p !== undefined)
        .sort((a, b) => a.number - b.number),
    }))
    .filter((day) => day.patterns.length > 0);

  return (
    <div className="wrap">
      <article className="pattern about">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href="/">All patterns</Link>
            </li>
            <li aria-current="page">Changelog</li>
          </ol>
        </nav>

        <header className="pattern-head">
          <h1 className="display">What changed, and when</h1>
          <p className="lede">Each date lists the patterns that changed that day.</p>
        </header>

        {commits.length === 0 && (
          <p className="changelog-note">
            Commit history was not available at build time, so this page is showing the dates
            recorded on the patterns themselves.
          </p>
        )}

        <ol className="changelog">
          {days.map((day) => (
            <li key={day.date} className="changelog-day">
              <h2 className="changelog-date">{day.date}</h2>
              <ul className="changelog-links">
                {day.patterns.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/patterns/${p.slug}`} className="changelog-pattern">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}
