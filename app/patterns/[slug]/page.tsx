import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllPatterns,
  getMomentNeighbors,
  getPattern,
  getRelations,
  humanize,
  pad,
  type EvidenceCounts,
} from "@/lib/patterns";
import { DOMAIN_LABELS, MOMENT_SECTIONS } from "@/lib/schema";
import { markFieldExceptions, structureConsiderations, structureField } from "@/lib/annotate";
import { MechanismFlow } from "@/components/MechanismFlow";
import { Comparison } from "@/components/Comparison";
import { Considerations } from "@/components/Considerations";
import { Sources } from "@/components/Sources";
import { Examples } from "@/components/Examples";
import { ExternalLink } from "@/components/ExternalLink";
import { RelatedPatterns } from "@/components/RelatedPatterns";
import { DraftTag } from "@/components/DraftTag";
import { EvidenceTag } from "@/components/EvidenceTag";
import { DraftStatus } from "@/components/StatusBadge";
import { CautionaryTale } from "@/components/CautionaryTale";
import { Insight } from "@/components/Insight";
import { DisplayName } from "@/components/DisplayName";
import { MarginNotes } from "@/components/MarginNotes";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPatterns().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPattern(slug);
  return p ? { title: p.name, description: p.intent } : {};
}

/** "3 observed · 1 cited · 1 speculative", strongest first, zeros left out. */
function evidenceLine(c: EvidenceCounts): string {
  return (["observed", "cited", "illustrative", "speculative"] as const)
    .filter((k) => c[k] > 0)
    .map((k) => `${c[k]} ${k}`)
    .join(" · ");
}

/**
 * The pattern page (calibrate-build-spec.md §6). Three zones: a 680px text
 * column, a 236px margin for clause pointers, and figures that span both.
 *
 *  1. The dark opening: breadcrumb, the name, the rule statement, the facts.
 *     The rule is the page's thesis and comes before everything else,
 *     unlabelled.
 *  2. The incident and the anti-pattern.
 *  3. The demo and the mechanism, full width.
 *  4. Design considerations, In the field, related patterns.
 *  5. The closing band: endnotes in two columns, then open questions.
 */
export default async function PatternPage({ params }: Props) {
  const { slug } = await params;
  const p = getPattern(slug);
  if (!p) notFound();

  const { prev, next } = getMomentNeighbors(p);
  const relations = getRelations(p);
  const body = p.body;
  const drafts = p.drafts ?? {};
  const evidence = p.evidence ?? {};

  /* The home page section this pattern sits in. The breadcrumb links to it
     there: the sections have no pages of their own. */
  const section = MOMENT_SECTIONS[p.moment];
  const momentName = section.name;
  const whenToUse = p.whenToUse ?? body.whenToUse;
  // An empty Sources section says less than no section; keep it in dev only.
  const showSources = p.sources.length > 0 || process.env.NODE_ENV !== "production";
  const showQuestions = p.showOpenQuestions && p.openQuestions.length > 0;
  const tale = p.cautionaryTale;
  const demo = p.interface?.component;

  const considerations = body.considerations ? structureConsiderations(body.considerations) : null;
  const structured = body.inTheField ? structureField(body.inTheField) : null;
  // Mark the exception, as Design considerations do: the grade most entries
  // share is named once, and only the labels that differ are shown.
  const marked = structured ? markFieldExceptions(structured) : null;
  const field = marked ? marked.entries : null;
  const fieldCommon = marked?.common ?? null;
  const hasConsiderations = p.considerations.length > 0 || Boolean(body.considerations);
  const evidenceText = evidenceLine(p.fieldEvidence);

  return (
    <>
      <section className="pp-open" aria-labelledby="pattern-name">
        <div className="pp-shell">
          <div className="pp-crumbline">
            <nav className="crumbs pp-crumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/">All patterns</Link>
                </li>
                <li>
                  <Link href={`/#${section.id}`}>{momentName}</Link>
                </li>
                <li aria-current="page">Pattern {pad(p.number)}</li>
              </ol>
            </nav>
            <DraftStatus status={p.status} />
          </div>

          {/* The name alone. The number is in the breadcrumb directly above,
              so it is not repeated here. */}
          <DisplayName id="pattern-name" name={p.name} />

          {/* The rule statement: the page's thesis, unlabelled, ahead of the
              incident it answers. A pattern without one falls back to its
              intent, so the slot is never empty. */}
          <p className="pp-rule">{p.therefore ?? p.intent}</p>
          {p.insight && (
            <div className="pp-insight">
              <Insight text={p.insight} />
            </div>
          )}

          <dl className="pp-facts">
            <div>
              <dt>Question</dt>
              <dd>
                <b>{momentName}</b>
              </dd>
            </div>
            {evidenceText && (
              <div>
                <dt>Evidence</dt>
                <dd>{evidenceText}</dd>
              </div>
            )}
            <div>
              <dt>Domains</dt>
              <dd>{p.domains.map((d) => DOMAIN_LABELS[d]).join(" · ")}</dd>
            </div>
            <div>
              <dt>Sources</dt>
              <dd>{p.sources.length}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                {humanize(p.status)} · {p.updated}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="pp-shell pp-body">
        <article className="pp-article">
          {tale && (
            <div className="pp-incident">
              <CautionaryTale
                tale={tale}
                paragraphs={p.taleParagraphs}
                citesInline={p.taleCitesInline}
                numbers={p.citations}
                draft={drafts.tale}
                evidence={p.taleClaimGrade ?? evidence.tale}
                claimsLabelled={p.taleClaimGrade !== undefined}
              />
            </div>
          )}

          {p.antiPattern && (
            <section className="pp-anti" aria-labelledby="anti-pattern">
              <p className="pp-anti-label">Anti-pattern</p>
              <h2 id="anti-pattern" className="pp-anti-name">
                {p.antiPattern} <DraftTag when={drafts.antiPattern} />{" "}
                <EvidenceTag level={evidence.antiPattern} />
              </h2>
              {p.antiPatternNoteHtml && (
                <p
                  className="section-caption"
                  dangerouslySetInnerHTML={{ __html: p.antiPatternNoteHtml }}
                />
              )}
              {/* Escaped and cited upstream; paragraphs so an anti-pattern
                  with a downstream cost to describe can take two. */}
              <div dangerouslySetInnerHTML={{ __html: p.antiPatternHtml }} />
            </section>
          )}

          {demo && (
            <section
              id="demo"
              className="pp-wide pp-demo"
              aria-label={`${p.name}: without and with`}
            >
              {(p.demoNote || drafts.demo || evidence.demo) && (
                <p className="pp-figcaption">
                  <DraftTag when={drafts.demo} />
                  <EvidenceTag level={evidence.demo} /> {p.demoNote}
                </p>
              )}
              <Comparison
                without={p.without}
                withPattern={p.with}
                antiPattern={p.antiPattern}
                illustration={demo}
              />
            </section>
          )}

          <section className="pp-wide pp-mechanism" aria-labelledby="mechanism">
            <MechanismFlow steps={p.steps} diagram={p.diagram} />
          </section>

          {body.problem && (
            <section className="pp-section" aria-labelledby="problem">
              <h2 id="problem" className="pp-h2">
                Problem
              </h2>
              <div className="prose" dangerouslySetInnerHTML={{ __html: body.problem }} />
            </section>
          )}

          {whenToUse && (
            <section className="pp-section" aria-labelledby="when">
              <h2 id="when" className="pp-h2">
                When to use <DraftTag when={drafts.whenToUse} />
              </h2>
              {p.whenToUse ? (
                <p className="prose-lead">{p.whenToUse}</p>
              ) : (
                <div className="prose" dangerouslySetInnerHTML={{ __html: body.whenToUse! }} />
              )}
              {body.whenNotToUse && (
                <>
                  <h3 className="subhead when-not-head">Leave it out when</h3>
                  <div className="prose" dangerouslySetInnerHTML={{ __html: body.whenNotToUse }} />
                </>
              )}
            </section>
          )}

          {(hasConsiderations || body.notes) && (
            <section className="pp-section" aria-labelledby="considerations">
              {hasConsiderations && (
                <h2 id="considerations" className="pp-h2">
                  Design considerations <DraftTag when={drafts.considerations} />
                </h2>
              )}
              {/* The author's commentary sits above the considerations it
                  frames, rather than above Sources where it used to fall. */}
              {body.notes && (
                <div
                  className="prose pp-lead-note"
                  dangerouslySetInnerHTML={{ __html: body.notes }}
                />
              )}
              {/* Mark the exception, not the rule. Only where some items are
                  unsourced: those are this library's own reasoning, and only
                  sourced ones carry a label. Where every item is sourced, the
                  labels and the margin say so without a sentence about it. */}
              {hasConsiderations && !p.considerationsAllSourced && (
                <p className="section-caption">
                  Unless marked, these are this library&rsquo;s own reasoning{" "}
                  <EvidenceTag level="speculative" />
                </p>
              )}
              {p.considerations.length > 0 ? (
                <Considerations items={p.considerations} />
              ) : considerations ? (
                <ol className="pp-cons">
                  {considerations.map((c, i) => (
                    <li key={i} className="pp-hasnotes">
                      <span className="pp-cons-n">
                        {pad(i + 1)}
                        {c.labels && (
                          <span
                            className="pp-cons-labels"
                            dangerouslySetInnerHTML={{ __html: c.labels }}
                          />
                        )}
                      </span>
                      {c.rule && (
                        <b className="pp-cons-rule" dangerouslySetInnerHTML={{ __html: c.rule }} />
                      )}
                      {c.why && <p dangerouslySetInnerHTML={{ __html: c.why }} />}
                      <MarginNotes notes={c.notes} />
                    </li>
                  ))}
                </ol>
              ) : (
                body.considerations && (
                  <div
                    className="prose considerations-prose"
                    dangerouslySetInnerHTML={{ __html: body.considerations }}
                  />
                )
              )}
            </section>
          )}

          {/* What the considerations leave unsettled, read next to them
              rather than after the sources. */}
          {showQuestions && (
            <section className="pp-open-questions" aria-labelledby="open-questions">
              <h2 id="open-questions" className="pp-h3">
                Open questions
              </h2>
              {p.openQuestions.map((q) => (
                <p key={q}>{q}</p>
              ))}
            </section>
          )}

          {(p.examples.length > 0 || body.inTheField) && (
            <section className="pp-section" aria-labelledby="examples">
              <h2 id="examples" className="pp-h2">
                In the field <DraftTag when={drafts.examples} />
              </h2>
              {fieldCommon && (
                <p className="section-caption">
                  Unless marked, these entries are <EvidenceTag level={fieldCommon} />
                </p>
              )}
              {field
                ? field.map((entry, i) => (
                    <div key={i} className="pp-field pp-hasnotes">
                      {(entry.label || entry.domain) && (
                        <p className="pp-field-head">
                          {entry.label && (
                            <span dangerouslySetInnerHTML={{ __html: entry.label }} />
                          )}
                          {entry.domain && (
                            <span
                              className="pp-field-domain"
                              dangerouslySetInnerHTML={{ __html: entry.domain }}
                            />
                          )}
                        </p>
                      )}
                      <p dangerouslySetInnerHTML={{ __html: entry.text }} />
                      {entry.claims.map((claim, k) => (
                        <p key={k} className="pp-field-claim">
                          {claim.label && (
                            <span dangerouslySetInnerHTML={{ __html: claim.label }} />
                          )}
                          <span dangerouslySetInnerHTML={{ __html: claim.text }} />
                        </p>
                      ))}
                      <MarginNotes notes={entry.notes} />
                    </div>
                  ))
                : body.inTheField && (
                    <div className="prose" dangerouslySetInnerHTML={{ __html: body.inTheField }} />
                  )}
              {p.examples.length > 0 && <Examples examples={p.examples} />}
            </section>
          )}

          {relations.length > 0 && (
            <section className="pp-section" aria-labelledby="related">
              <h2 id="related" className="pp-h2">
                Related patterns
              </h2>
              <RelatedPatterns relations={relations} />
            </section>
          )}

          {p.crossReferences.length > 0 && (
            <section className="pp-section" aria-labelledby="elsewhere">
              <h2 id="elsewhere" className="pp-h2">
                Elsewhere
              </h2>
              <ul className="elsewhere">
                {p.crossReferences.map((x) => (
                  <li key={x.url} className="elsewhere-item">
                    <p className="elsewhere-head">
                      <ExternalLink href={x.url} className="elsewhere-name">
                        {x.name}
                      </ExternalLink>
                      <span className="subgroup-head">{x.library}</span>
                    </p>
                    {x.note && <p className="elsewhere-note">{x.note}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {showSources && (
            <div className="pp-closing">
              <section aria-labelledby="sources">
                <h2 id="sources" className="pp-endlabel">
                  Sources
                </h2>
                <hr className="pp-endrule" />
                <Sources sources={p.sources} file={p.file} />
              </section>
            </div>
          )}
        </article>

        <nav className="pager pp-pager" aria-label={`More ${momentName.toLowerCase()} patterns`}>
          <Link href="/" className="pager-link pager-all">
            ← All patterns
          </Link>
          {next && (
            <Link href={`/patterns/${next.slug}`} className="pager-link pager-next">
              <span className="label">Next pattern in series · {pad(next.number)} →</span>
              <span className="pager-name">{next.name}</span>
            </Link>
          )}
          {!next && prev && (
            <Link href={`/patterns/${prev.slug}`} className="pager-link pager-next">
              <span className="label">Previous pattern in series · {pad(prev.number)} ←</span>
              <span className="pager-name">{prev.name}</span>
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
