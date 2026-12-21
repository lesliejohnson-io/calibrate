import { EVIDENCE_ORDER, mixLabel, type Calibration } from "@/lib/evidence";

const TICKS = [0, 25, 50, 75, 100];

/**
 * The calibration of evidence on a card (calibrate-build-spec.md §5): a bar
 * of In the field claims, weakest to strongest, over a scale with a fulcrum
 * marker at the weighted centre.
 *
 * Under three claims the marker is drawn hollow, an instrument's way of
 * marking a reading not to lean on. The claim count is printed beneath, so
 * the glance and the detail agree.
 *
 * Patterns with no In the field section get nothing: the caller passes null
 * and this renders no element at all, rather than a bar at zero.
 */
export function EvidenceCalibration({ calibration }: { calibration: Calibration | null }) {
  if (!calibration) return null;
  const { counts, total, centre, thin } = calibration;
  const pct = Math.round(centre * 100);
  const claims = `${total} ${total === 1 ? "claim" : "claims"}`;

  const label =
    `Evidence from ${claims} in the field: ${mixLabel(counts)}. ` +
    `Weighted centre ${pct} per cent` +
    (thin ? ", from too few claims to rely on." : ".");

  return (
    <span className="cal">
      <span className="cal-meter" role="img" aria-label={label}>
        <span className="cal-bars">
          {EVIDENCE_ORDER.map((k) =>
            counts[k] > 0 ? (
              <i key={k} className={`cal-${k}`} style={{ flex: counts[k] }} />
            ) : null,
          )}
        </span>
        <span className="cal-scale">
          {TICKS.map((t) => (
            <u key={t} style={{ left: `${t}%` }} />
          ))}
          <svg
            className={thin ? "cal-idx is-thin" : "cal-idx"}
            style={{ left: `${(centre * 100).toFixed(1)}%` }}
            width="9"
            height="7"
            viewBox="0 0 9 7"
            aria-hidden="true"
          >
            <path d="M4.5 0.75 8.25 6.25H0.75Z" />
          </svg>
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
