import { getAllPatterns, toCardData } from "@/lib/patterns";
import { PatternBrowser } from "@/components/PatternBrowser";

export default function Home() {
  const patterns = getAllPatterns();
  const cards = patterns.map(toCardData);
  // Seeds are excluded from the count until the filter reveals them.
  const published = cards.filter((c) => c.status !== "seed");
  /**
   * The newest entry's own `updated:` date, among the patterns counted above.
   * ISO dates sort as strings, so the largest string is the latest day. This
   * moves only when a pattern is revised, not every time the site rebuilds.
   */
  const updated = patterns
    .filter((p) => p.status !== "seed")
    .map((p) => p.updated)
    .reduce((latest, d) => (d > latest ? d : latest), "");

  return (
    <div className="wrap">
      <PatternBrowser cards={cards} showSearch={false}>
        <header className="hero">
          {/* The name alone. What the library is belongs in the paragraph
              below and in the page title, not in a second heading. */}
          <h1 className="display hero-name">Calibrate</h1>
          <p className="lede">
            A design standard for human–machine trust. Sixteen patterns for autonomous systems that
            move, lift, cut and fly. Each one opens with a documented failure, names the
            anti-pattern behind it, and ends with the questions a design has to answer.
          </p>
          <p className="lede">
            The questions are structural. Each pattern carries six checks answerable from a spec or
            a screen: a design either answers them or it does not. Where a pattern cannot be judged
            from an artifact, it says so.
          </p>
          <p className="lede">
            This standard finds gaps. It does not score a design, and it does not claim what only
            testing with real operators can establish.
          </p>
          <p className="label hero-meta">
            {published.length} {published.length === 1 ? "pattern" : "patterns"}
            {` · updated ${updated}`}
          </p>
        </header>
      </PatternBrowser>
    </div>
  );
}
