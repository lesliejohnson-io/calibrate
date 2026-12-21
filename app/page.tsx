import { getAllPatterns, toCardData } from "@/lib/patterns";
import { resolveProblems } from "@/lib/problems";
import { HomeIndex } from "@/components/HomeIndex";

export default function Home() {
  const patterns = getAllPatterns();
  const cards = patterns.map(toCardData);
  const problems = resolveProblems(cards.map((c) => c.slug));
  /**
   * The newest entry's own `updated:` date, among published patterns. ISO
   * dates sort as strings, so the largest string is the latest day. This
   * moves only when a pattern is revised, not every time the site rebuilds.
   */
  const updated = patterns
    .filter((p) => p.status !== "seed")
    .map((p) => p.updated)
    .reduce((latest, d) => (d > latest ? d : latest), "");

  return (
    <HomeIndex cards={cards} problems={problems}>
      {/* The sentence, not the name: the header already says Calibrate. */}
      <h1 id="home-title" className="home-title">
        A design standard for human-machine trust
      </h1>
      <p className="home-lede">
        Sixteen patterns for autonomous systems that move, lift, cut and fly. Each one opens with a
        documented failure, names the anti-pattern behind it, and ends with the questions a design
        has to answer.
      </p>
      {/* The date only. The lede already says how many patterns there are. */}
      <p className="home-meta">Updated {updated}</p>
    </HomeIndex>
  );
}
