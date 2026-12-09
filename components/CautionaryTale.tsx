import { taleSourceIds, type Frontmatter } from "@/lib/schema";
import { sourceAnchor } from "@/lib/citations";
import { DraftTag } from "@/components/DraftTag";
import { EvidenceTag } from "@/components/EvidenceTag";
import type { Evidence } from "@/lib/schema";

type Tale = NonNullable<Frontmatter["cautionaryTale"]>;

/**
 * The incident the page opens with: where the pattern came from, before any
 * claim about what to do instead.
 *
 * The dateline is a real heading rather than an eyebrow, so the page's
 * outline runs tale → anti-pattern → pattern and a screen reader can jump
 * between them. Most tales rest on one or two sources throughout, so their
 * citation is a single footnote group after the story, built from
 * `sourceId`. A tale that draws different claims from different sources can
 * instead place `[cite:]` markers in the story itself, and then the group is
 * left off: each claim already carries its own number. Paragraph breaks (a
 * blank line in the YAML) render as separate paragraphs either way.
 *
 * `timeline` and `kicker` are both optional, and a tale without them renders
 * exactly as it did before they existed. The timeline is the
 * countdown the story used to carry as a run of clock times in prose, which
 * is the one thing prose is worst at: five readings in one paragraph have to
 * be held in the head to be compared, where five rows with their times in one
 * column can be read down. It is set as a recorder transcript — time, event
 * code, what was recorded — and stays static, no animation, no icons, no
 * hover, because it is a readout, and a readout that moves is a
 * dramatization. The codes are the library's shorthand, not the recorder's;
 * `timelineMeta.source` is where the figure says what it was drawn from.
 *
 * The last row is the impact. It ends the record under a heavier rule than
 * the hairlines between the other rows: weight, not hue, so it reads the same
 * in greyscale and in print.
 *
 * `draft` puts the DRAFT tag beside the title. An opening incident is the
 * most authoritative-looking prose on a pattern page — a dated, cited
 * paragraph about something that really happened — so a freshly written one
 * has to be able to say it has not been checked against its source yet.
 */
export function CautionaryTale({
  tale,
  paragraphs,
  citesInline,
  numbers,
  draft,
  evidence,
  claimsLabelled,
}: {
  tale: Tale;
  /** The story, escaped and with `[cite:]` resolved, one entry per paragraph. */
  paragraphs: string[];
  /** The story places its own footnotes, so no group goes after it. */
  citesInline: boolean;
  /** Each source's position in the Sources list, which is its footnote. */
  numbers: Record<string, number | undefined>;
  draft?: boolean;
  /**
   * The section's one label: the lowest grade among the story's claims when
   * it labels them, otherwise the pattern's `evidence.tale`.
   */
  evidence?: Evidence;
  /**
   * The story labels its claims one by one. Those labels are hidden so the
   * story reads as prose, and a disclosure under it shows them in place.
   */
  claimsLabelled?: boolean;
}) {
  const cited = taleSourceIds(tale)
    .map((id) => ({ id, n: numbers[id] }))
    .filter((c): c is { id: string; n: number } => c.n !== undefined);

  return (
    <section className="section tale" aria-labelledby="tale">
      <h2 id="tale" className="section-head tale-head">
        {tale.title} <DraftTag when={draft} /> <EvidenceTag level={evidence} />
      </h2>
      <p className="tale-dateline">
        {tale.date} · {tale.place}
      </p>
      {paragraphs.map((html, i) => {
        const last = i === paragraphs.length - 1;
        return (
          <p key={i} className="tale-story">
            <span dangerouslySetInnerHTML={{ __html: html }} />
            {last && !citesInline && cited.length > 0 && (
              <sup className="cite">
                {cited.map((c, k) => (
                  <span key={c.id}>
                    {k > 0 && ","}
                    <a
                      href={`#${sourceAnchor(c.id)}`}
                      aria-label={`Source ${c.n}`}
                      title={`Source ${c.n}`}
                    >
                      {c.n}
                    </a>
                  </span>
                ))}
              </sup>
            )}
          </p>
        );
      })}

      {claimsLabelled && (
        <details className="tale-claims">
          <summary className="mono-label">
            Labelled by its weakest claim · Show the grade of each claim
          </summary>
        </details>
      )}

      {tale.timeline && tale.timeline.length > 0 && (
        <figure className="tale-record">
          {tale.timelineMeta && (
            <figcaption className="tale-record-bar">
              <span className="mono-label">{tale.timelineMeta.source}</span>
              <span className="mono-label">{tale.timelineMeta.stamp}</span>
            </figcaption>
          )}
          <ol className="tale-record-list" aria-label="Countdown to impact">
            {tale.timeline.map((entry, i, entries) => (
              <li
                key={`${entry.at} ${entry.label}`}
                className={`tale-record-entry${i === entries.length - 1 ? " is-impact" : ""}`}
              >
                <span className="tale-record-at">{entry.at}</span>
                <span className="tale-record-code">{entry.label}</span>
                {entry.detail && <span className="tale-record-detail">{entry.detail}</span>}
              </li>
            ))}
          </ol>
          <p className="mono-label tale-record-bar">
            End of record · {tale.timeline.length} entries
          </p>
        </figure>
      )}

      {tale.kicker && (
        <blockquote className="tale-kicker">
          <p>{tale.kicker}</p>
        </blockquote>
      )}
    </section>
  );
}
