"use client";

import { useEffect, useMemo, useState } from "react";
import { filterCards, momentFromHash, type PatternCardData } from "@/lib/browse";
import { MOMENTS, MOMENT_SECTIONS, type Moment } from "@/lib/schema";
import { useBrowse } from "./BrowseProvider";
import { PatternCard } from "./PatternCard";

type Problem = { question: string; patterns: string[] };

/**
 * The home page below the headline (calibrate-build-spec.md §4,
 * reference-home.html): the problem pills in the dark hero, the question
 * filters in a sticky bar, a result line, and one flat grid.
 *
 * Two ways in, one at a time. A problem pill shows the patterns that answer
 * it; a question filter shows one question's patterns. Choosing one clears
 * the other, so the grid never shows an intersection nobody asked for.
 *
 * The question filter lives in the URL hash (`/#visibility`), which is where
 * the breadcrumbs, the mobile drawer and the old /moments/* redirects point.
 * The server renders the full grid, so the library is in the HTML without
 * JavaScript.
 */
export function HomeIndex({
  cards,
  problems,
  children,
}: {
  cards: PatternCardData[];
  problems: Problem[];
  /** The headline, lede and date, set above the pills inside the hero. */
  children: React.ReactNode;
}) {
  const { state } = useBrowse();
  const [problem, setProblem] = useState<number | null>(null);
  const [question, setQuestion] = useState<Moment | null>(null);

  const listed = useMemo(() => filterCards(cards, { ...state, query: "" }), [cards, state]);

  /* Follow the hash: on arrival, on back and forward, and when a link on
     this page names one of the questions. Next's <Link> changes the hash
     with pushState, which fires no event, so those clicks are caught here. */
  useEffect(() => {
    const fromHash = () => {
      const m = momentFromHash(window.location.hash);
      setQuestion(m);
      if (m) setProblem(null);
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      const url = new URL((a as HTMLAnchorElement).href, window.location.href);
      if (url.pathname !== "/" || url.origin !== window.location.origin) return;
      // After the router has moved the hash.
      setTimeout(fromHash, 0);
    };
    fromHash();
    // Arriving with a question in the hash: land on the grid it filtered.
    // The browser's own jump happens before hydration and gets undone.
    const landing = momentFromHash(window.location.hash);
    if (landing) {
      requestAnimationFrame(() =>
        document.getElementById(MOMENT_SECTIONS[landing].id)?.scrollIntoView(),
      );
    }
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("popstate", fromHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("popstate", fromHash);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const writeHash = (m: Moment | null) => {
    const { pathname, search } = window.location;
    const hash = m ? `#${MOMENT_SECTIONS[m].id}` : "";
    window.history.replaceState(window.history.state, "", `${pathname}${search}${hash}`);
  };

  const chooseProblem = (i: number) => {
    setProblem((current) => (current === i ? null : i));
    setQuestion(null);
    writeHash(null);
  };

  const chooseQuestion = (m: Moment | null) => {
    setQuestion(m);
    setProblem(null);
    writeHash(m);
  };

  const clear = () => chooseQuestion(null);

  const shown = useMemo(() => {
    if (problem !== null) {
      return problems[problem].patterns
        .map((slug) => listed.find((c) => c.slug === slug))
        .filter((c): c is PatternCardData => Boolean(c));
    }
    if (question) return listed.filter((c) => c.moment === question);
    return listed;
  }, [problem, question, listed, problems]);

  const plural = (n: number) => (n === 1 ? "pattern" : "patterns");

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-in">
          {children}
          <p className="home-ask" id="problems-label">
            Start from what is going wrong
          </p>
          <div className="home-pills" role="group" aria-labelledby="problems-label">
            {problems.map((p, i) => (
              <button
                key={p.question}
                type="button"
                className="home-pill"
                aria-pressed={problem === i}
                aria-controls="pattern-grid"
                onClick={() => chooseProblem(i)}
              >
                {p.question}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="home-controls">
        <div className="home-in">
          <div className="home-filters" role="group" aria-label="Filter by question">
            <button
              type="button"
              className="home-filter"
              aria-pressed={problem === null && question === null}
              aria-controls="pattern-grid"
              onClick={() => chooseQuestion(null)}
            >
              All
            </button>
            {MOMENTS.map((m) => (
              <button
                key={m}
                type="button"
                className="home-filter"
                aria-pressed={problem === null && question === m}
                aria-controls="pattern-grid"
                onClick={() => chooseQuestion(m)}
              >
                {MOMENT_SECTIONS[m].name}
                <span className="home-filter-n">
                  {listed.filter((c) => c.moment === m).length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="home-in home-results" aria-label="Patterns">
        {/* Landing points for /#agreement and the rest, so a deep link
            scrolls to the grid it has just filtered. */}
        {MOMENTS.map((m) => (
          <span key={m} id={MOMENT_SECTIONS[m].id} className="home-anchor" aria-hidden="true" />
        ))}

        {/* Empty when nothing is filtered. Announced, so a screen reader
            hears what a pill or filter did to the grid. */}
        <p className="home-result" aria-live="polite">
          {problem !== null ? (
            <>
              <b>{shown.length}</b> {plural(shown.length)} answer &ldquo;
              {problems[problem].question}&rdquo;
              <button type="button" className="home-clear" onClick={clear}>
                clear
              </button>
            </>
          ) : question ? (
            <>
              <b>{shown.length}</b> {plural(shown.length)} in {MOMENT_SECTIONS[question].name}
              <button type="button" className="home-clear" onClick={clear}>
                clear
              </button>
            </>
          ) : null}
        </p>

        <ul id="pattern-grid" className="home-grid">
          {shown.map((card) => (
            <PatternCard key={card.slug} pattern={card} />
          ))}
        </ul>
      </section>
    </>
  );
}
