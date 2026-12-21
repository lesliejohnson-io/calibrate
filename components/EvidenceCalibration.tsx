import { FILL_ORDER, mixLabel, segmentWidth, type Calibration } from "@/lib/evidence";

const TICKS = [0, 25, 50, 75, 100];

/**
 * The calibration of evidence on a card (calibrate-build-spec.md §5).
 *
 * The filled length is the score. Each segment is as wide as its own
 * weighted contribution, strongest first, so the bar's right edge lands on
 * the reading and the empty track beyond it is the deficit. Speculative
 * claims carry no weight and take no width.
 *
 * There is no marker. An earlier version drew a composition bar across the
 * full track with a pointer beneath it, so horizontal position meant two
 * things at once. One coding technique carries one dimension (Alert Triage,
 * consideration 2). Do not bring the pointer back.
 *
 * Under three claims the fill drops to 45% opacity. The claim count leads
 * the caption. Patterns with no In the field section get no element at all.
 */
export function EvidenceCalibration({ calibration }: { calibration: Calibration | null }) {
  if (!calibration) return null;
  const { counts, total, score, thin } = calibration;
  const claims = `${total} ${total === 1 ? "claim" : "claims"}`;

  const label =
    `Evidence ${Math.round(score * 100)} per cent, from ${claims} in the field: ${mixLabel(counts)}` +
    (thin ? ". Too few claims to rely on." : ".");

  return (
    <span className="cal">
      <span className={thin ? "cal-meter is-thin" : "cal-meter"} role="img" aria-label={label}>
        <span className="cal-track">
          <span className="cal-fill">
            {FILL_ORDER.map((k) =>
              counts[k] > 0 ? (
                <i
                  key={k}
                  className={`cal-${k}`}
                  style={{ width: `${(segmentWidth(calibration, k) * 100).toFixed(2)}%` }}
                />
              ) : null,
            )}
          </span>
        </span>
        <span className="cal-scale">
          {TICKS.map((t) => (
            <u key={t} style={{ left: `${t}%` }} />
          ))}
        </span>
      </span>
      <span className="cal-mix" aria-hidden="true">
        {[claims, ...mixLabel(counts).split(" · ")].map((part, i) => (
          <span key={part}>
            {i > 0 && " · "}
            <span className="cal-part">{part}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
