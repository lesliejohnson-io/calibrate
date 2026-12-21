import type { Calibration } from "./evidence";
import { MOMENTS, MOMENT_SECTIONS, type Domain, type Moment, type Status } from "./schema";

/**
 * The slice of a pattern the index needs. Deliberately narrow: this crosses
 * the server/client boundary, and the full pattern carries rendered HTML.
 */
export type PatternCardData = {
  slug: string;
  number: number;
  name: string;
  intent: string;
  /** "Three Mile Island, 1979", or null where none is assigned. */
  incident: string | null;
  moment: Moment;
  domains: Domain[];
  status: Status;
  aliases: string[];
  /** The evidence calibration from In the field, or null when it has none. */
  calibration: Calibration | null;
};

export type { Domain, Moment, Status, TrustJob } from "./schema";

/*
 * The index is one flat grid in number order. It is not grouped by question:
 * the groups are four, five, three, two and two patterns, which leaves ragged
 * half-rows at four across. The question filters on the home page carry the
 * grouping instead (calibrate-build-spec.md §4).
 */
export type BrowseState = {
  /** Seeds are hidden by default; this reveals them. */
  showSeeds: boolean;
  query: string;
};

export const DEFAULT_STATE: BrowseState = {
  showSeeds: false,
  query: "",
};

/**
 * Reads state out of a query string, ignoring anything unrecognized.
 *
 * There is no domain filter. Domains record where a pattern's evidence came
 * from, not where it applies, so offering them as a filter said something
 * false about scope. `?domain=` and `?group=` are unrecognized, so an old
 * filtered link opens the full index rather than an empty one.
 */
export function parseState(search: string): BrowseState {
  const params = new URLSearchParams(search);

  return {
    showSeeds: params.get("status") === "all",
    query: params.get("q")?.trim() ?? "",
  };
}

/** The inverse. Defaults are left out so a clean view has a clean URL. */
export function stateToQuery(state: BrowseState): string {
  const params = new URLSearchParams();
  if (state.showSeeds) params.set("status", "all");
  if (state.query) params.set("q", state.query);

  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Matches name, intent and aliases. */
function matchesQuery(card: PatternCardData, query: string): boolean {
  const needle = query.toLowerCase();
  return (
    card.name.toLowerCase().includes(needle) ||
    card.intent.toLowerCase().includes(needle) ||
    card.aliases.some((a) => a.toLowerCase().includes(needle))
  );
}

export function filterCards(cards: PatternCardData[], state: BrowseState): PatternCardData[] {
  return cards.filter((card) => {
    if (!state.showSeeds && card.status === "seed") return false;
    if (state.query && !matchesQuery(card, state.query)) return false;
    return true;
  });
}

/**
 * The question a home-page anchor names, or null. `/#visibility` is where
 * the breadcrumbs, the mobile drawer and the old /moments/* redirects all
 * point; with the grid ungrouped, it selects the Visibility filter instead
 * of scrolling to a heading that no longer exists.
 */
export function momentFromHash(hash: string): Moment | null {
  const id = hash.replace(/^#/, "");
  return MOMENTS.find((m) => MOMENT_SECTIONS[m].id === id) ?? null;
}
