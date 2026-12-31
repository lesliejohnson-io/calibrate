"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { filterCards, momentFromHash, type PatternCardData } from "@/lib/browse";
import { FADE, SPRING } from "@/lib/motion";
import { MOMENTS, MOMENT_SECTIONS, type Moment } from "@/lib/schema";
import { useBrowse } from "./BrowseProvider";
import { PatternCard } from "./PatternCard";

import type { Symptom } from "@/lib/symptoms";

/**
 * The home page below the headline (calibrate-build-spec.md §4): the
 * symptom pills in the dark hero, a quiet line of type filters above the
 * grid, a chip naming the active filter, and one flat grid.
 *
 * Two ways in, one at a time. A symptom pill shows the patterns that answer
 * it and scrolls to them; a type filter shows one question's patterns.
 * Choosing one clears the other, so the grid never shows an intersection
 * nobody asked for.
 *
 * The type filter lives in the URL hash (`/#visibility`), which is where
 * the breadcrumbs, the mobile drawer and the old /moments/* redirects point.
 * The server renders the full grid, so the library is in the HTML without
 * JavaScript.
 *
 * Cards animate into place when the filter changes, unless the reader has
 * asked for reduced motion. Nothing animates on first render, so the
 * server-rendered grid is never hidden waiting for a fade.
 */
export function HomeIndex({
  cards,
  symptoms,
  children,
}: {
  cards: PatternCardData[];
  symptoms: Symptom[];
  /** The headline, lede and date, set above the pills inside the hero. */
  children: React.ReactNode;
}) {
  const { state } = useBrowse();
  const reduceMotion = useReducedMotion();
  /* Animate only once hydrated, and only when the reader has not asked for
     reduced motion. The server cannot know the preference, so the first
     client render must match its plain grid. */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const animate = mounted && reduceMotion === false;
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
    const turningOn = problem !== i;
    setProblem(turningOn ? i : null);
    setQuestion(null);
    writeHash(null);
    // Choosing a problem takes the reader to its answers. Turning one off
    // leaves them where they are.
    if (turningOn) {
      document
        .getElementById("pattern-results")
        ?.scrollIntoView({ behavior: animate ? "smooth" : "auto", block: "start" });
    }
  };

  const chooseQuestion = (m: Moment | null) => {
    setQuestion(m);
    setProblem(null);
    writeHash(m);
  };

  const clear = () => chooseQuestion(null);

  const shown = useMemo(() => {
    if (problem !== null) {
      return symptoms[problem].patterns
        .map((slug) => listed.find((c) => c.slug === slug))
        .filter((c): c is PatternCardData => Boolean(c));
    }
    if (question) return listed.filter((c) => c.moment === question);
    return listed;
  }, [problem, question, listed, symptoms]);

  const plural = (n: number) => (n === 1 ? "pattern" : "patterns");

  const activeLabel =
    problem !== null ? symptoms[problem].symptom : question ? MOMENT_SECTIONS[question].name : null;

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-in">
          {children}
          <p className="home-ask" id="problems-label">
            What&rsquo;s going wrong?
          </p>
          <div className="home-pills" role="group" aria-labelledby="problems-label">
            {symptoms.map((p, i) => (
              <button
                key={p.symptom}
                type="button"
                className="home-pill"
                aria-pressed={problem === i}
                aria-controls="pattern-grid"
                onClick={() => chooseProblem(i)}
              >
                <span className="home-pill-text">{p.symptom}</span>
                <span className="home-pill-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section
        id="pattern-results"
        className="home-in home-results"
        aria-label="Patterns"
      >
        {/* Landing points for /#agreement and the rest, so a deep link
            scrolls to the grid it has just filtered. */}
        {MOMENTS.map((m) => (
          <span key={m} id={MOMENT_SECTIONS[m].id} className="home-anchor" aria-hidden="true" />
        ))}

        <div className="home-types" role="group" aria-labelledby="types-label">
          <span id="types-label">Or browse by type:</span>{" "}
          {MOMENTS.map((m, i) => (
            <Fragment key={m}>
              {i > 0 && (
                <span className="home-type-sep" aria-hidden="true">
                  {" · "}
                </span>
              )}
              <span className="home-type-wrap">
                <button
                  type="button"
                  className="home-type"
                  aria-pressed={problem === null && question === m}
                  aria-controls="pattern-grid"
                  aria-describedby={`type-def-${m}`}
                  onClick={() => chooseQuestion(question === m ? null : m)}
                >
                  {MOMENT_SECTIONS[m].name}{" "}
                  <span className="home-type-n">
                    ({listed.filter((c) => c.moment === m).length})
                  </span>
                </button>
                <span id={`type-def-${m}`} role="tooltip" className="home-type-def">
                  {MOMENT_SECTIONS[m].descriptor}
                </span>
              </span>
            </Fragment>
          ))}
        </div>

        {/* Empty when nothing is filtered. Announced, so a screen reader
            hears what a pill or filter did to the grid. */}
        <p className="home-result" aria-live="polite">
          {activeLabel !== null && (
            <span className="home-chip">
              Showing <b>{shown.length}</b> {plural(shown.length)}
              <span aria-hidden="true"> · </span>
              <span className="home-chip-label">{activeLabel}</span>
              <button
                type="button"
                className="home-clear"
                aria-label={`Clear filter: ${activeLabel}`}
                onClick={clear}
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </span>
          )}
        </p>

        {animate ? (
          <LayoutGroup>
            <ul id="pattern-grid" className="home-grid">
              {/* initial={false}: the cards already on screen when motion
                  switches on do not fade in. */}
              <AnimatePresence initial={false} mode="popLayout">
                {shown.map((card) => (
                  <motion.li
                    key={card.slug}
                    className="hcard-item"
                    layout
                    initial={FADE.initial}
                    animate={FADE.animate}
                    exit={FADE.exit}
                    // The spring moves the card; FADE's own timings
                    // override it for opacity and y.
                    transition={{ ...SPRING.layout, ...FADE.transition }}
                  >
                    <PatternCard pattern={card} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </LayoutGroup>
        ) : (
          <ul id="pattern-grid" className="home-grid">
            {shown.map((card) => (
              <li key={card.slug} className="hcard-item">
                <PatternCard pattern={card} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
