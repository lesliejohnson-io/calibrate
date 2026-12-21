/**
 * A pattern's name at display size, in the dark opening block
 * (calibrate-build-spec.md §3).
 *
 * Two things the face needs at this size that it does not need in text:
 *
 *  - A size by length. Names run from 12 to 29 characters and cannot share
 *    one size: unhandled, "Operator-to-Operator Handover" sets three lines
 *    deep against Alert Triage's one. `len-s` is up to 14 characters, `len-m`
 *    15 to 22, `len-l` 23 and over.
 *  - Display kerning. Archivo sets r followed by t tighter than its other
 *    pairs at this size — in the face's own kerning, so it persists at zero
 *    tracking. Measured at 118px, weight 700, −0.035em: "rt" has no ink gap
 *    where "ri" has 4px. The first glyph of the pair carries extra spacing.
 *
 * "Tr" measures as tight and is deliberately not opened: the T's crossbar
 * already makes optical space the pixels do not show, and opening it reads
 * as "T riage". Add pairs to KERN by eye, not by measurement.
 */
const KERN: Record<string, string> = { rt: "0.016em" };

export function lengthClass(name: string): "len-s" | "len-m" | "len-l" {
  if (name.length <= 14) return "len-s";
  if (name.length <= 22) return "len-m";
  return "len-l";
}

export function DisplayName({ name, id }: { name: string; id?: string }) {
  const parts: React.ReactNode[] = [];
  let run = "";
  for (let i = 0; i < name.length; i++) {
    const spacing = KERN[name.slice(i, i + 2)];
    if (spacing) {
      if (run) parts.push(run);
      run = "";
      parts.push(
        <span key={i} style={{ letterSpacing: spacing }}>
          {name[i]}
        </span>,
      );
    } else {
      run += name[i];
    }
  }
  if (run) parts.push(run);

  // The spans split the word for layout only; the heading's accessible name
  // is the name as written.
  return (
    <h1 id={id} className={`pp-name ${lengthClass(name)}`} aria-label={name}>
      <span aria-hidden="true">{parts}</span>
    </h1>
  );
}
