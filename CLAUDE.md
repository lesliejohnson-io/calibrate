# Calibrate

A pattern library for human–machine trust. Its premise is that its claims are checked. For page structure, components, layout and schema, see [SPEC.md](SPEC.md).

## Working rules

- Never commit, stage or push. Leslie makes every commit herself. Leave all changes in the working tree and suggest commit boundaries in your report.
- The environment is Windows / PowerShell. Give PowerShell commands, never bash.
- Never invent or paraphrase source wording. If a claim isn't supported by a document in `review/sources/`, say so and leave it out. A plausible citation is worse than none.
- Don't fetch URLs or search the web unless the prompt says to. Work from `review/`.
- Report rather than guess. A skipped item named in the report beats a confident wrong edit.
- Don't change `status` values unless the prompt explicitly says to.
- Ask before a schema change that would mean rewriting pattern files by hand. New fields are optional, with safe defaults.
- Run `npm run build` before reporting done.

## Verification

- `review/sources/` holds the primary documents and is gitignored. `review/sources/README.md` is the manifest: title, reference, issuing body, date, public URL. Keep it current when sources are added.
- `content/sources.yml` lists every source any page cites, with its kind and whether the document has been read. A page that lists a source missing from it fails the build; a label its sources cannot carry is a build warning. Add a source there when a page first lists it, and change `read` only when the document has actually been read.
- `content/incident-index.md` lists the incident each pattern is anchored to, keyed by the `incident:` slugs in `content/sources.yml`. A pattern whose `anchorIncident.slug` is missing from the index fails the build, and so do two patterns naming one slug; an index row no pattern names, an anchor that differs from its opening story's `incident:` tag, and a label whose year is not the slug's are build warnings. Never invent a slug in the index: tag the source in `sources.yml` first.
- `review/AUDIT.md` and `review/review-fixes-2026-11-21.md` are the review record. Update them rather than restate them.
- Third-party PDFs are never committed. Published figures, tables and press photographs from sources are never reused. Illustrations on this site are drawn fresh.

## Status

Status is a label shown to readers, not a visibility gate. All patterns are published. Status tracks design content only; it says nothing about sourcing.

- `draft`: considerations, demo or structure not settled.
- `reviewed`: design content settled and self-consistent.
- `stable`: unchanged across a material revision, and used in a real design review. No pattern carries it yet, and no code treats it differently from `reviewed`.

Sourcing is tracked per claim, by evidence label, so a `reviewed` page can carry Cited claims.

## Evidence

Every claim carries one of four labels, from most to least evidence. `lib/schema.ts` holds the definitions.

- `Observed`: a real system or official record, checked against the document.
- `Cited`: an original source is cited, and has not yet been read against. Any kind of source can carry it, provided it is original: the investigating body, the original study, or a maker on its own product.
- `Illustrative`: known only from news reports or other secondary accounts.
- `Speculative`: this library's own reasoning.

A claim moves from Cited to Observed only once the document behind it has been read and matched. In the field entries carry the label as a lead-in (`**Cited · Aviation.**`), design considerations as a lead-in before the rule (`- **Cited.** **The rule.**`), and the opening story, anti-pattern and demo in the `evidence:` frontmatter block.

## Naming people in cautionary tales

- Don't name the people harmed.
- Don't name individual operators, clinicians, drivers or crew, even where the source names them. Use the source's own term for the role: "the vehicle operator," "the Consultant Surgeon," "the pilot flying."
- Do name institutions, companies, agencies and officials acting in an official capacity.

The patterns are about what the system did. Naming an individual turns a systems failure into a personal one, which is the reading every one of these patterns exists to argue against.

## Conventions

- `lib/schema.ts` is the source of truth for the domain vocabulary. If `SPEC.md` or `_template.md` disagrees with it, the schema wins and the others get fixed.
- A domain goes on a pattern when the page has real content in it (an opening, an In the field entry, a sourced example), not because the pattern could theoretically apply there. A demo never justifies a domain tag, because demo data is written for the page rather than drawn from a source.
- In the field uses `Observed · Domain`, or `Cited` / `Illustrative` / `Speculative` where that is the evidence. Report any page still using the verdict shapes.
- Call the person working the machine "the operator," never "the user" or "a person." Leave alone casualty figures, bystanders, the engineers who change the machine, and terms quoted from a source.
- A pattern's H1 is its name alone. The breadcrumb carries the number.
