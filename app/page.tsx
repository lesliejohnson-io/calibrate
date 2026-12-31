import { getChangelog } from "@/lib/changelog";
import { getAllPatterns, toCardData } from "@/lib/patterns";
import { resolveSymptoms } from "@/lib/symptoms";
import { HomeIndex } from "@/components/HomeIndex";

export default function Home() {
  const patterns = getAllPatterns();
  const cards = patterns.map(toCardData);
  const symptoms = resolveSymptoms(cards.map((c) => c.slug));
  /**
   * The later of two dates: the newest published pattern's own `updated:`,
   * and the changelog's `updated:`, which also moves for site changes that
   * touch no pattern. ISO dates sort as strings, so the largest string is
   * the latest day. Both are hand-kept, so this moves when something is
   * changed and logged, not every time the site rebuilds.
   */
  const updated = [
    ...patterns.filter((p) => p.status !== "seed").map((p) => p.updated),
    getChangelog(patterns.map((p) => p.slug)).updated,
  ].reduce((latest, d) => (d > latest ? d : latest), "");

  return (
    <HomeIndex cards={cards} symptoms={symptoms}>
      {/* The sentence, not the name: the header already says Calibrate. */}
      <h1 id="home-title" className="home-title">
        A design standard for human-machine trust
      </h1>
      {/* No count: the library grows, and a number here goes stale. */}
      <p className="home-lede">
        Patterns for autonomous systems that move, lift, cut and fly. Each one opens with a
        documented failure, names the anti-pattern behind it, and ends with the questions a design
        has to answer.
      </p>
      <p className="home-meta">Updated {updated}</p>
    </HomeIndex>
  );
}
