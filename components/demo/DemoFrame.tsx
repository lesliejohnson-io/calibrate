import type { ReactNode } from "react";

/**
 * The paired demo shell: one control above two panels, Without and With,
 * on black glass. Styles are in app/demo-shell.css.
 *
 * The control is shared on purpose. Both panels answer the same situation,
 * so the reader changes the situation once and watches the two systems
 * respond, rather than operating two copies of one control.
 *
 * Theming is the one data-theme attribute on the rig. Components inside
 * never name a colour; every colour comes from a --dm- token.
 */
export function DemoFrame({
  label,
  control,
  craft,
  without,
  withPattern,
  theme = "phosphor",
}: {
  /** Names the pair for assistive tech, e.g. "Alert Triage demo". */
  label: string;
  /** The shared control, usually a <DemoSegmented>. */
  control: ReactNode;
  /** A one-line scene setter above the panels. Optional. */
  craft?: ReactNode;
  without: ReactNode;
  withPattern: ReactNode;
  theme?: "phosphor" | "mono";
}) {
  return (
    <div className="dm-rig" data-theme={theme} role="group" aria-label={label}>
      <div className="dm-ctl">{control}</div>
      {craft && <p className="dm-craft">{craft}</p>}
      <div className="dm-pair">
        <section className="dm-panel">
          <h3 className="dm-panel-lab">Without the pattern</h3>
          <div className="dm-panel-body">{without}</div>
        </section>
        <section className="dm-panel">
          <h3 className="dm-panel-lab">With the pattern</h3>
          <div className="dm-panel-body">{withPattern}</div>
        </section>
      </div>
    </div>
  );
}

/**
 * A row of mutually exclusive buttons with aria-pressed, which is what every
 * zip demo uses for its shared control. Plain buttons rather than a radio
 * group, so each is a tab stop and Enter or Space selects it.
 */
export function DemoSegmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; hint?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <>
      <span className="dm-ctl-lab" aria-hidden="true">
        {label}
      </span>
      <div className="dm-seg" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
            {o.hint && <small>{o.hint}</small>}
          </button>
        ))}
      </div>
    </>
  );
}
