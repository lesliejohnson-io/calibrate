import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllPatterns,
  getMomentNeighbors,
  getPattern,
  getRelations,
  pad,
} from "@/lib/patterns";
import { MOMENT_SECTIONS } from "@/lib/schema";
import { MechanismFlow } from "@/components/MechanismFlow";
import { Comparison } from "@/components/Comparison";
import { Considerations } from "@/components/Considerations";
import { Sources } from "@/components/Sources";
import { Examples } from "@/components/Examples";
import { ExternalLink } from "@/components/ExternalLink";
import { RelatedPatterns } from "@/components/RelatedPatterns";
import { PatternAside } from "@/components/PatternAside";
import { DraftTag } from "@/components/DraftTag";
import { EvidenceTag } from "@/components/EvidenceTag";
import { DraftStatus } from "@/components/StatusBadge";
import { TocDisclosure } from "@/components/TocDisclosure";
import type { TocItem } from "@/components/PatternToc";
import { CautionaryTale } from "@/components/CautionaryTale";
import { classLabel, getChangelog, patternHistory } from "@/lib/changelog";
import { Insight } from "@/components/Insight";

type Props = { params: Promise<{ slug: string }> };


export function generateStaticParams() {
  return getAllPatterns().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPattern(slug);
  return p ? { title: p.name, description: p.intent } : {};
}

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
  /* Revision history: the material changelog entries touching this pattern.
     The revision number is their count, computed rather than stored. */
  const log = getChangelog(getAllPatterns().map((x) => x.slug));
  const history = patternHistory(log, p.slug);
  // null for a pattern nobody has drawn yet, which the component renders as
  // nothing rather than as a gap or a broken image.

  /*
   * "On this page" uses the same labels on every pattern. These are names
   * for the kind of section, not its title: "Incident," not the tale's
   * headline. The reader learns the page's shape once and finds it again on
   * every pattern. A section the page doesn't have is left out rather than
   * linked to nothing. Problem, When to use and Elsewhere aren't in the
   * standard set, but a page that has one keeps its link in reading order.
   */
  const toc: TocItem[] = [
    tale ? { id: "tale", label: "Incident" } : null,
    p.antiPattern
      ? { id: "anti-pattern", label: "Anti-pattern / Pattern" }
      : { id: "solution", label: "Pattern" },
    demo ? { id: "demo", label: "Demo" } : null,
    { id: "mechanism", label: "The mechanism" },
    body.problem ? { id: "problem", label: "Problem" } : null,
    whenToUse ? { id: "when", label: "When to use" } : null,
    p.considerations.length > 0 || body.considerations
      ? { id: "considerations", label: "Design considerations" }
      : null,
    p.examples.length > 0 || body.inTheField ? { id: "examples", label: "In the field" } : null,
    relations.length > 0 ? { id: "related", label: "Related patterns" } : null,
    p.crossReferences.length > 0 ? { id: "elsewhere", label: "Elsewhere" } : null,
    showSources ? { id: "sources", label: "Sources" } : null,
    showQuestions ? { id: "open-questions", label: "Open questions" } : null,
    history.length > 0 ? { id: "revisions", label: "Revisions" } : null,
  ].filter((item): item is TocItem => item !== null);

  return (
    <div className="wrap pattern-layout">
      <article className="pattern">
        <div className="pattern-meta">
          <nav className="crumbs" aria-label="Breadcrumb">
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

        <header className="pattern-head">
          {/* The name alone. The number is in the breadcrumb directly above,
              so a "03/" in front of the title is the same fact twice. */}
          <h1 className="display">{p.name}</h1>
          <p className="lede">{p.intent}</p>
        </header>

        {tale && (
          <CautionaryTale
            tale={tale}
            paragraphs={p.taleParagraphs}
            citesInline={p.taleCitesInline}
            numbers={p.citations}
            draft={drafts.tale}
            evidence={p.taleClaimGrade ?? evidence.tale}
            claimsLabelled={p.taleClaimGrade !== undefined}
          />
        )}

        {/* The mistake and the answer to it, side by side: the pair is the
            argument, and reading one directly after the other down a single
            column loses the comparison the page is making. The demo below
            spans both, because it is the same two things again, operable. */}
        <div className="pattern-duo">
          {p.antiPattern && (
            <section className="duo-col" aria-labelledby="anti-pattern-pill anti-pattern">
              <p id="anti-pattern-pill" className="duo-pill duo-pill-anti">
                Anti-pattern
              </p>
              <h2 id="anti-pattern" className="section-head">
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

          <section className="duo-col" aria-labelledby="solution-pill solution">
            <p id="solution-pill" className="duo-pill duo-pill-pattern">
              Pattern
            </p>
            <h2 id="solution" className="section-head">
              {p.name}
            </h2>
            {p.therefore && (
              <p className="therefore">
                <strong>Therefore:</strong> {p.therefore}
              </p>
            )}
            {/* The condition on the Therefore above, where the pattern has
                one: quieter than the statement it qualifies, and set apart
                from it so it does not read as a second sentence of it. */}
            {p.insight && <Insight text={p.insight} />}
          </section>
        </div>

        {/* Only the demo. The boxed "Without / With the pattern" step panels
            that used to stand in for one are gone: the anti-pattern section
            above already states the failure in a sentence, so on a pattern
            with no demo yet the boxes were restating it inside a border. */}
        {demo && (
          <section id="demo" className="section section-demo" aria-label={`${p.name}: without and with`}>
            {/* The demo has no heading of its own to hang a tag beside — the
                section is labelled rather than titled — so the note line
                above it carries one, and exists for the tag alone on a
                drafted demo with nothing to qualify. */}
            {(p.demoNote || drafts.demo || evidence.demo) && (
              <p className="section-note section-note-lead demo-note">
                <DraftTag when={drafts.demo} />
                <EvidenceTag level={evidence.demo} />{" "}
                {p.demoNote}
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

        <section className="section section-mechanism" aria-labelledby="mechanism">
          <MechanismFlow steps={p.steps} diagram={p.diagram} />
        </section>

        {/* The jump pills used to repeat these as chips; the sticky "On this
            page" nav carries them, so the pills were the same list twice. */}
        <TocDisclosure items={toc} />

        {body.problem && (
          <section className="section" aria-labelledby="problem">
            <h2 id="problem" className="section-head">
              Problem
            </h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: body.problem }} />
          </section>
        )}

        {whenToUse && (
          <section className="section" aria-labelledby="when">
            <h2 id="when" className="section-head">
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

        {(p.considerations.length > 0 || body.considerations) && (
          <section className="section" aria-labelledby="considerations">
            <h2 id="considerations" className="section-head">
              Design considerations <DraftTag when={drafts.considerations} />
            </h2>
            {/* Mark the exception, not the rule. Said once here, from what the
                page contains: when every item carries a source, that is the
                statement and no item is marked; otherwise unmarked items are
                the library's own reasoning and only sourced ones carry a label. */}
            <p className="section-caption">
              {p.considerationsAllSourced ? (
                <>Each consideration here carries a source, cited where its claim is made.</>
              ) : (
                <>
                  Unless marked, these are this library&rsquo;s own reasoning{" "}
                  <EvidenceTag level="speculative" />
                </>
              )}
            </p>
            {p.considerations.length > 0 ? (
              <Considerations items={p.considerations} />
            ) : (
              <div
                className="prose considerations-prose"
                dangerouslySetInnerHTML={{ __html: body.considerations! }}
              />
            )}
          </section>
        )}

        {(p.examples.length > 0 || body.inTheField) && (
          <section className="section" aria-labelledby="examples">
            <h2 id="examples" className="section-head">
              In the field <DraftTag when={drafts.examples} />
            </h2>
            {body.inTheField && (
              <div className="prose" dangerouslySetInnerHTML={{ __html: body.inTheField }} />
            )}
            {p.examples.length > 0 && <Examples examples={p.examples} />}
          </section>
        )}

        {relations.length > 0 && (
          <section className="section" aria-labelledby="related">
            <h2 id="related" className="section-head">
              Related patterns
            </h2>
            <RelatedPatterns relations={relations} />
          </section>
        )}

        {p.crossReferences.length > 0 && (
          <section className="section" aria-labelledby="elsewhere">
            <h2 id="elsewhere" className="section-head">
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
          <section className="section" aria-labelledby="sources">
            <h2 id="sources" className="section-head">
              Sources
            </h2>
            {/* The notes paragraph carries the superscript citations into the
                numbered list below it. */}
            {body.notes && (
              <div
                className="prose source-notes"
                dangerouslySetInnerHTML={{ __html: body.notes }}
              />
            )}
            <Sources sources={p.sources} file={p.file} />
          </section>
        )}

        {showQuestions && (
          <aside className="section fieldnote" aria-labelledby="open-questions">
            <h2 id="open-questions" className="section-head">
              Open questions
            </h2>
            <ul className="fieldnote-list">
              {p.openQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </aside>
        )}

        {history.length > 0 && (
          <section className="section" aria-labelledby="revisions">
            <h2 id="revisions" className="section-head">
              Revisions
            </h2>
            {/* What a review cites: the standard's release and this
                pattern's revision, which moves only on material change. */}
            <p className="label revision-meta">
              Calibrate {log.version} · {p.name} rev {history.length}
            </p>
            <ol className="revision-list">
              {history.map((e, i) => (
                <li key={i} className="revision-item">
                  <span className="changelog-date">{e.date}</span>
                  <div>
                    <span className="tag">{classLabel(e.class)}</span>
                    <p className="changelog-summary">{e.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="section-note">
              Material changes only. <Link href="/changelog">The changelog</Link> lists every
              change.
            </p>
          </section>
        )}

        <nav className="pager" aria-label={`More ${momentName.toLowerCase()} patterns`}>
          <Link href="/" className="pager-link pager-all">
            ← All patterns
          </Link>
          {next && (
            <Link href={`/patterns/${next.slug}`} className="pager-link pager-next">
              <span className="label">
                Next pattern in series · {pad(next.number)} →
              </span>
              <span className="pager-name">{next.name}</span>
            </Link>
          )}
          {!next && prev && (
            <Link href={`/patterns/${prev.slug}`} className="pager-link pager-next">
              <span className="label">
                Previous pattern in series · {pad(prev.number)} ←
              </span>
              <span className="pager-name">{prev.name}</span>
            </Link>
          )}
        </nav>
      </article>

      <PatternAside pattern={p} toc={toc} />
    </div>
  );
}
