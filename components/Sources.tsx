import { sourceAnchor, sourceGroups, SOURCE_TYPE_ROW_LABELS, type Source } from "@/lib/patterns";
import { ExternalLink } from "./ExternalLink";

/**
 * The endnotes: one numbered list in two columns, in the closing band
 * (calibrate-build-spec.md §6). Hanging numbers, no rules between entries —
 * whitespace alone separates them — and the kind of source opening the meta
 * line rather than right-aligned, which a half-width column cannot hold.
 *
 * The numbering still comes from `sourceGroups`, which is also what assigns
 * the citation numbers in the prose and the margin, so a "3" anywhere on the
 * page and the third entry here stay the same source.
 */
export function Sources({ sources, file }: { sources: Source[]; file: string }) {
  if (sources.length === 0) {
    // Nothing in production: an empty Sources section says less than no
    // section at all. In development it's a reminder to go and research.
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div className="empty">
        <p>No sources yet.</p>
        <p className="empty-hint">
          Add them under <code>sources:</code> in <code>{file}</code>. This reminder is only shown
          in development.
        </p>
      </div>
    );
  }

  const rows = sourceGroups(sources).flatMap((group) =>
    group.items.map((source, i) => ({ source, type: group.type, n: group.start + i })),
  );

  return (
    <ol className="pp-endnotes">
      {rows.map(({ source: s, type, n }) => (
        <li key={n} className="pp-endnote" id={s.id ? sourceAnchor(s.id) : undefined} value={n}>
          <span className="pp-endnote-n" aria-hidden="true">
            {n}.
          </span>
          <span className="pp-endnote-title">
            {s.url ? <ExternalLink href={s.url}>{s.title}</ExternalLink> : s.title}
          </span>
          <span className="pp-endnote-meta">
            <span className="pp-endnote-kind">{SOURCE_TYPE_ROW_LABELS[type]}</span>
            {[s.author, s.year].filter(Boolean).map((part) => (
              <span key={String(part)}> · {part}</span>
            ))}
          </span>
        </li>
      ))}
    </ol>
  );
}
