"use client";

import { useCallback, useMemo, useRef } from "react";
import {
  DEFAULT_STATE,
  filterCards,
  groupCards,
  isFiltered,
  type PatternCardData,
} from "@/lib/browse";
import { MOMENTS, MOMENT_SECTIONS, type Moment } from "@/lib/schema";
import { useBrowse } from "./BrowseProvider";
import { MomentRail, type RailNode } from "./MomentRail";
import { PatternCard } from "./PatternCard";

/**
 * The index: the library, with the moment rail in a sticky column on the
 * right -- the same column a pattern page puts its contents list in.
 *
 * State lives in the URL so a view can be linked and shared, but the
 * component renders server-side in its default state first, so the whole
 * library is in the HTML without JavaScript.
 *
 * The grouping is fixed: the five moments, in the order the loop runs. The
 * only control is the search field, hidden on the home page for now. There
 * is no domain filter: domains say where a pattern's evidence came from, not
 * where it applies. Search matches names, intents and aliases only.
 */
export function PatternBrowser({
  cards,
  children,
  showSearch = true,
}: {
  cards: PatternCardData[];
  /**
   * Hidden on the home page for now. While it's hidden, a query that
   * arrives in the URL is ignored too, so nothing gets filtered with no box
   * on screen to show why or to clear it.
   */
  showSearch?: boolean;
  /** The page's own masthead, which sits above the controls in the column. */
  children?: React.ReactNode;
}) {
  /* The state lives in the layout's provider rather than here, so a selection
     survives a trip into a pattern page and back. */
  const { state: stored, update } = useBrowse();
  const state = useMemo(
    () => (showSearch ? stored : { ...stored, query: "" }),
    [stored, showSearch],
  );
  const searchRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => filterCards(cards, state), [cards, state]);
  const groups = useMemo(() => groupCards(visible), [visible]);

  // All five moments, always, so the rail keeps its shape while a filter
  // narrows the page. A moment with nothing in it reads as unavailable
  // rather than disappearing.
  const railNodes = useMemo<RailNode[]>(
    () =>
      MOMENTS.map((moment) => ({
        moment,
        count: visible.filter((c) => c.moment === moment).length,
      })),
    [visible],
  );

  const railHref = useCallback(
    (moment: Moment) => `#${MOMENT_SECTIONS[moment].id}`,
    [],
  );

  const clearQuery = () => {
    update({ ...state, query: "" });
    searchRef.current?.focus();
  };

  return (
    <div className="index-layout">
      <div className="index-main">
        {children}

        {showSearch && (
          <div className="controls">
            <label className="search-label" htmlFor="pattern-search">
              Search patterns
            </label>
            <div className="controls-row">
              <div className="search">
                <svg
                  className="search-icon"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <circle
                    cx="7"
                    cy="7"
                    r="4.75"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M10.5 10.5 14 14"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  id="pattern-search"
                  ref={searchRef}
                  type="search"
                  value={state.query}
                  onChange={(e) => update({ ...state, query: e.target.value })}
                  /* Escape empties the box, the way it does in a find bar. The
                       native search-input clear is hidden in CSS, so there is one
                       cross rather than two. */
                  onKeyDown={(e) => {
                    if (e.key !== "Escape" || !state.query) return;
                    e.preventDefault();
                    clearQuery();
                  }}
                />
                {state.query && (
                  <button
                    type="button"
                    className="search-clear"
                    aria-label="Clear search"
                    onClick={clearQuery}
                  >
                    <svg viewBox="0 0 12 12" aria-hidden="true">
                      <path
                        d="M2.5 2.5 9.5 9.5M9.5 2.5 2.5 9.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        {/* Seeds have no control of their own: ?status=all still reveals
            them, which is all the About page promises. */}

        <header className="sections-head">
          <h2 className="sections-title">Where trust breaks</h2>
          <p className="sections-sub">
            Grouped by the question each pattern answers.
          </p>
          {/* The key to the thumbnails' two shapes. The shapes are 25% smaller
              than first drawn, each kept on its own centre, and the words
              moved in by the same amount so the gap to them is unchanged.
              The figure carries the accessible text; the drawing inside it
              is hidden from screen readers so the words aren't read twice. */}
          <figure
            className="shape-legend"
            role="img"
            aria-label="Key: a circle represents the human. A square represents the machine."
          >
            <svg
              width="200"
              height="24"
              viewBox="0 0 200 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="10" cy="12" r="6.75" fill="currentColor" />
              <text x="25.75" y="16" fontSize="13" fill="currentColor">
                Human
              </text>
              <rect
                x="102.25"
                y="5.25"
                width="13.5"
                height="13.5"
                fill="currentColor"
              />
              <text x="123.75" y="16" fontSize="13" fill="currentColor">
                Machine
              </text>
            </svg>
          </figure>
        </header>

        <div id="pattern-results" className="index-results">
          {groups.length === 0 ? (
            <p className="no-results">
              No patterns match.{" "}
              <button
                type="button"
                className="clear-filters-inline"
                onClick={() => update(DEFAULT_STATE)}
              >
                Clear filters
              </button>
            </p>
          ) : (
            groups.map((group) => (
              <section
                key={group.key}
                id={group.anchor}
                className="group"
                aria-labelledby={`group-${group.key}`}
              >
                {/* Three lines at three type levels: the name, the question
                    the section answers, and what its patterns do. */}
                <header className="group-head">
                  <h3 id={`group-${group.key}`} className="group-name">
                    {group.name}
                  </h3>
                  <p className="group-question">{group.purpose}</p>
                  <p className="group-descriptor">{group.descriptor}</p>
                </header>
                <ul className="cards">
                  {group.cards.map((card) => (
                    <PatternCard key={card.slug} pattern={card} />
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        {isFiltered(state) && groups.length > 0 && (
          <p className="result-count label">
            {visible.length} of {cards.length} patterns shown ·{" "}
            <button
              type="button"
              className="clear-filters-inline"
              onClick={() => update(DEFAULT_STATE)}
            >
              Clear filters
            </button>
          </p>
        )}
      </div>

      {/* After the library in the DOM as well as on the page: it is a jump
          list for what is beside it, so it reads after it. */}
      <MomentRail nodes={railNodes} hrefFor={railHref} />
    </div>
  );
}
