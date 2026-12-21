import type { MarginNote } from "@/lib/annotate";

/**
 * The clause pointers beside one block: "2 · NUREG-0700 §4.1.3-1". Each
 * opens with the citation's number, linked to its endnote, so the pointer
 * and the work it points into are the same source at a glance.
 *
 * Positioned per block in the margin column, not floated: floats let the
 * notes of one item stack up beside the item before it. Below 1060px they
 * drop into the text column under their block, behind a 2px rule.
 */
export function MarginNotes({ notes }: { notes: MarginNote[] }) {
  if (notes.length === 0) return null;
  return (
    <aside className="pp-notes" aria-label="Clauses cited">
      {notes.map((note) => (
        <span key={`${note.n}-${note.text}`} className="pp-sidenote">
          <a className="pp-sidenote-n" href={note.href} aria-label={`Source ${note.n}`}>
            {note.n}
          </a>{" "}
          · {note.text}
        </span>
      ))}
    </aside>
  );
}
