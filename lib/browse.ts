import {
  MOMENTS,
  MOMENT_SECTIONS,
  type Domain,
  type Moment,
  type Status,
} from "./schema";

/**
 * The slice of a pattern the index needs. Deliberately narrow: this crosses
 * the server/client boundary, and the full pattern carries rendered HTML.
 */
export type PatternCardData = {
  slug: string;
  number: number;
  name: string;
  intent: string;
  moment: Moment;
  domains: Domain[];
  status: Status;
  aliases: string[];
  /** Key into the thumbnail map — the pattern's slug unless it names one. */
  thumbnail: string;
  /**
   * Where the hand-drawn illustration lives, if one has been drawn. Only the
   * path and the export frame cross to the client -- the index is a client
   * component, and the drawing itself is fetched as a file like any other
   * image. `null` for the patterns nobody has drawn yet.
   */
  illustration: { src: string; width: number; height: number } | null;
};

export type { Domain, Moment, Status, TrustJob } from "./schema";

/*
 * There is no grouping choice. The index is always the five moments in order,
 * because the order is the argument the library is making — the control loop,
 * start to finish — and an A–Z list of the same fifteen cards said nothing
 * the names did not. `?group=` is simply unrecognized now, so an old link
 * still opens the index rather than breaking.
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
 * false about scope. `?domain=` is now unrecognized like `?group=`, so an old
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

export function isFiltered(state: BrowseState): boolean {
  return state.showSeeds || state.query !== "";
}

/** Matches name, intent and aliases (spec §4). */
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

export type CardGroup = {
  key: string;
  /** The heading as it is written. */
  name: string;
  /** The question the section answers, on its own line under the name. */
  purpose: string;
  /** What the patterns in it do, on a third line under the question. */
  descriptor: string;
  anchor: string;
  cards: PatternCardData[];
};

/**
 * The five moments in order, with the moments nothing matched left out — a
 * heading over no cards is a dead end, and filtering is the only way a moment
 * ends up empty. The rail still lists all five, greyed out, so the shape of
 * the library stays visible while a filter is narrowing it.
 */
export function groupCards(cards: PatternCardData[]): CardGroup[] {
  return MOMENTS.map((moment) => ({
    key: moment,
    name: MOMENT_SECTIONS[moment].name,
    purpose: MOMENT_SECTIONS[moment].question,
    descriptor: MOMENT_SECTIONS[moment].descriptor,
    anchor: MOMENT_SECTIONS[moment].id,
    cards: cards.filter((c) => c.moment === moment),
  })).filter((g) => g.cards.length > 0);
}
