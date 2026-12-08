import type { Metadata } from "next";
import Link from "next/link";
import { classLabel, getChangelog, siteLog, type ChangelogEntry } from "@/lib/changelog";
import { getAllPatterns, type Pattern } from "@/lib/patterns";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What changed in the standard, and what a past review would have to redo.",
};

/**
 * What an entry applies to. Editorial entries never link to patterns, only
 * count them (§4 rule 3); other list entries link each pattern by name.
 */
function EntryScope({
  entry,
  bySlug,
  total,
}: {
  entry: ChangelogEntry;
  bySlug: Map<string, Pattern>;
  total: number;
}) {
  if (entry.scope === "library") return <>The standard</>;
  if (entry.scope === "site") return <>Site</>;
  const count = entry.scope === "all" ? total : entry.patterns.length;
  const noun = count === 1 ? "pattern" : "patterns";
  if (entry.scope === "all") return <>All {count} patterns</>;
  if (entry.class === "editorial") return <>{`${count} ${noun}`}</>;

  const named = entry.patterns
    .map((slug) => bySlug.get(slug))
    .filter((p) => p !== undefined)
    .sort((a, b) => a.number - b.number);
  return (
    <>
      {named.map((p, i) => (
        <span key={p.slug}>
          {i > 0 && ", "}
          <Link href={`/patterns/${p.slug}`}>{p.name}</Link>
        </span>
      ))}
    </>
  );
}

export default function ChangelogPage() {
  const patterns = getAllPatterns();
  const bySlug = new Map(patterns.map((p) => [p.slug, p]));
  const log = getChangelog(patterns.map((p) => p.slug));
  const days = siteLog(log);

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
          <p className="lede">
            Changes to the standard, newest first. A material change alters what a review would
            conclude; its entry says what a past review or citation can no longer claim.
          </p>
          <p className="label hero-meta">
            Calibrate {log.version} · updated {log.updated}
          </p>
        </header>

        <ol className="changelog">
          {days.map((day) => (
            <li key={day.date} className="changelog-day">
              <h2 className="changelog-date">{day.date}</h2>
              <ul className="changelog-entries">
                {day.entries.map((e, i) => (
                  <li key={i} className="changelog-entry">
                    <p className="changelog-entry-head">
                      <span className="tag">{classLabel(e.class)}</span>
                      {e.material && <span className="tag tag-status">Material</span>}
                      <span className="changelog-scope">
                        <EntryScope entry={e} bySlug={bySlug} total={patterns.length} />
                      </span>
                    </p>
                    <p className="changelog-summary">{e.summary}</p>
                    {e.consequence && (
                      <p className="changelog-consequence">
                        <strong>Consequence:</strong> {e.consequence}
                      </p>
                    )}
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
