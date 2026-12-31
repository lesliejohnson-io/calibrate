import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { SocialLinks } from "@/components/SocialLinks";
import { PatternAside } from "@/components/PatternAside";
import { type TocItem } from "@/components/PatternToc";
import { TocDisclosure } from "@/components/TocDisclosure";
import { DraftStatus } from "@/components/StatusBadge";
import {
  EVIDENCE,
  EVIDENCE_DEFINITIONS,
  humanize,
  MOMENTS,
  STATUS_DEFINITIONS,
} from "@/lib/patterns";
import { MOMENT_SECTIONS } from "@/lib/schema";

export const metadata: Metadata = {
  title: "About",
  description:
    "What Calibrate is, what calibrated trust means, how patterns are organized, how each claim is labelled for evidence, and how to cite it.",
};

/** The site's production origin, used in the citation format. */
const SITE = "https://calibrate.lesliejohnson.io/";

/** Lee & See (2004), the source of the term, cited as on The Glass Box. */
const LEE_SEE_URL = "https://journals.sagepub.com/doi/10.1518/hfes.46.1.50_30392";

/**
 * The statuses a published pattern can carry. Seed is left out: a candidate
 * that is only a name and an idea is not shown, so it is not a status a
 * reader of this site can meet.
 */
const PUBLISHED_STATUSES = ["draft", "reviewed", "stable"] as const;

/**
 * The question each group answers, as this page words it. The group names
 * come from MOMENT_SECTIONS so they cannot drift from the home page.
 */
const GROUP_QUESTIONS: Record<(typeof MOMENTS)[number], string> = {
  before: "Does the operator know what is about to happen, and agree to it?",
  during: "Can the operator see what the machine is doing, and why?",
  transition: "When control moves, does it arrive intact?",
  failure: "When something fails, does the system fail legibly?",
  after: "Over time, does the system still deserve the trust it is given?",
};

/** This page's H2 sections, in the order they appear. */
const TOC: TocItem[] = [
  { id: "what", label: "What this is" },
  { id: "calibrated-trust", label: "Calibrated trust" },
  { id: "pattern", label: "What a pattern is" },
  { id: "organized", label: "How patterns are organized" },
  { id: "will-not-claim", label: "What this standard will not claim" },
  { id: "evidence", label: "Evidence" },
  { id: "status", label: "Status" },
  { id: "relations", label: "Relationships" },
  { id: "changes", label: "Changes" },
  { id: "cite", label: "Citation and license" },
  { id: "corrections", label: "Corrections" },
];

export default function AboutPage() {
  return (
    <div className="wrap pattern-layout">
      <article className="pattern about">
        <header className="pattern-head">
          <h1 className="display">About</h1>
        </header>

        <TocDisclosure items={TOC} />

        <section className="section" aria-labelledby="what">
          <h2 id="what" className="section-head">
            What this is
          </h2>
          <div className="prose">
            <p>
              Calibrate is a design standard for human-machine trust. It covers autonomous systems
              with physical consequence, machines that move, lift, cut and fly, and the people who
              are accountable for them.
            </p>
            <p>
              It is not a component library. A pattern here is a structure, not an implementation.
              The same pattern is satisfied differently in a cockpit, a warehouse and an operating
              theatre.
            </p>
          </div>
        </section>

        <section className="section" aria-labelledby="calibrated-trust">
          <h2 id="calibrated-trust" className="section-head">
            Calibrated trust
          </h2>
          <div className="prose">
            <p>
              Trust that matches what the machine can actually do. Too little, and the operator
              fights a system that is working. Too much, and they defer to one that is not. Both
              failures are recorded afterward as human error, and both are products of the
              interface.
            </p>
          </div>
          <p className="section-caption">
            <em>
              The idea of calibrated trust comes from human factors research, notably Lee &amp;
              See,{" "}
              <ExternalLink href={LEE_SEE_URL}>
                Trust in Automation: Designing for Appropriate Reliance
              </ExternalLink>{" "}
              (2004).
            </em>
          </p>
        </section>

        <section className="section" aria-labelledby="pattern">
          <h2 id="pattern" className="section-head">
            What a pattern is
          </h2>
          <div className="prose">
            <p>
              A named, recurring problem in human-machine trust, and a structure that answers it.
              Each pattern opens with a documented failure, names the anti-pattern behind it, and
              sets out what a design has to establish. Each pattern carries six checks answerable
              from a spec or a screen: a design either answers them or it does not.
            </p>
          </div>
        </section>

        <section className="section" aria-labelledby="organized">
          <h2 id="organized" className="section-head">
            How patterns are organized
          </h2>
          <p className="prose">By the question each one answers, rather than by when it happens.</p>
          <dl className="defs">
            {MOMENTS.map((moment) => (
              <div key={moment} className="def">
                <dt>{MOMENT_SECTIONS[moment].name}</dt>
                <dd>{GROUP_QUESTIONS[moment]}</dd>
              </div>
            ))}
          </dl>
          <p className="section-caption">
            Earlier versions grouped patterns by moment: before, during, transition, failure, and
            after. The <Link href="/changelog">changelog</Link> records the change.
          </p>
        </section>

        <section className="section" aria-labelledby="will-not-claim">
          <h2 id="will-not-claim" className="section-head">
            What this standard will not claim
          </h2>
          <div className="prose">
            <p>This standard finds gaps. It does not score a design.</p>
            <p>
              A pattern can be read against a specification or a screen. Many questions about trust
              cannot.
            </p>
            <p>
              Whether four seconds of lead time is enough for a given task. Whether an alert is
              perceptible in a real cab, with real noise and gloves on. Whether operators understand
              what a request is asking of them. These need testing with the system and the people
              who run it.
            </p>
            <p>
              Where a question cannot be answered from a design, this standard says so rather than
              answering it anyway.
            </p>
          </div>
        </section>

        <section className="section" aria-labelledby="evidence">
          <h2 id="evidence" className="section-head">
            Evidence
          </h2>
          <p className="prose">Every claim on a page carries a label naming how well it is sourced.</p>
          <dl className="defs">
            {EVIDENCE.map((evidence) => (
              <div key={evidence} className="def">
                <dt>
                  <span className={`tag tag-evidence tag-${evidence}`}>{humanize(evidence)}</span>
                </dt>
                <dd>{EVIDENCE_DEFINITIONS[evidence]}</dd>
              </div>
            ))}
          </dl>
          <p className="prose">
            The incidents come from official records. Many of the design rules are the
            library&apos;s own, reasoned from those records rather than quoted from them, and carry
            the Speculative label for that reason. A rule labelled Speculative has an argument
            behind it rather than a citation.
          </p>
          <p className="prose">
            The line under a label carries its grade, so the four stay apart without colour: a
            solid line for Observed, a double line for Cited, dotted for Illustrative and dashed
            for Speculative. Where most of a section shares one grade, the section names it once
            at its head (&ldquo;Unless marked&hellip;&rdquo;) and labels only the claims that
            differ.
          </p>
          <p className="section-caption">
            Labels belong to claims rather than pages, so a single page can hold all four. A claim
            moves from Cited to Observed when the document behind it has been read and matched.
          </p>
        </section>

        <section className="section" aria-labelledby="status">
          <h2 id="status" className="section-head">
            Status
          </h2>
          <p className="prose">
            Status describes the design content of a pattern, and says nothing about its sourcing.
          </p>
          <dl className="defs">
            {PUBLISHED_STATUSES.map((status) => (
              <div key={status} className="def">
                <dt className="status-def">
                  <span className="status">{status}</span>
                </dt>
                <dd>{STATUS_DEFINITIONS[status]}</dd>
              </div>
            ))}
          </dl>
          <p className="prose">
            Only the exception is marked. A draft pattern carries a <DraftStatus status="draft" />{" "}
            tag on its card, in Related patterns and in its page header. Reviewed and stable
            patterns carry no marker at all, because nearly every pattern is reviewed and a mark on
            all of them would tell you nothing.
          </p>
          <p className="section-caption">
            Sourcing is tracked separately, by the evidence labels above. A reviewed pattern can
            still carry a Cited claim.
          </p>
        </section>

        <section className="section" aria-labelledby="relations">
          <h2 id="relations" className="section-head">
            Relationships
          </h2>
          <div className="prose">
            <p>
              Patterns name how they relate to each other: Requires, Complements, Alternative to,
              In tension with, Precedes. In tension with earns its place. Some of these patterns
              pull against each other, and a design has to choose between them rather than satisfy
              both.
            </p>
          </div>
        </section>

        <section className="section" aria-labelledby="changes">
          <h2 id="changes" className="section-head">
            Changes
          </h2>
          <div className="prose">
            <p>
              The <Link href="/changelog">changelog</Link> records every change to the standard. A
              change that alters what a review of a design would conclude is marked material. A
              citation made before a material change may no longer hold.
            </p>
          </div>
        </section>

        <section className="section" aria-labelledby="cite">
          <h2 id="cite" className="section-head">
            Citation and license
          </h2>
          <div className="prose">
            <p>
              Cite individual patterns rather than the library, with the date. The patterns are
              shared under CC BY 4.0.
            </p>
            <p className="cite-format">
              Johnson, L. (2026). {"{Pattern name}"}.{" "}
              <em>Calibrate: A design standard for human-machine trust</em>. {SITE}
            </p>
          </div>
        </section>

        <section className="section" aria-labelledby="corrections">
          <h2 id="corrections" className="section-head">
            Corrections
          </h2>
          <div className="prose byline">
            <p>
              Calibrate is written by Leslie Johnson, a product designer in Pittsburgh. Corrections
              are welcome, on the incidents above all:{" "}
              <a href="mailto:leslie@lesliejohnson.io?subject=From%20Calibrate%20site">
                leslie@lesliejohnson.io
              </a>
            </p>
          </div>
          <SocialLinks />
        </section>
      </article>

      <PatternAside toc={TOC} />
    </div>
  );
}
