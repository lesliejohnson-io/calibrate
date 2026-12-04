"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Intent Preview, ported from calibrate-demos.zip (demos/intent-preview.html).
 *
 * One shared control picks what was typed. "R" matches two fixes, ROZO
 * dead ahead at 8 NM and ROMEO 132 NM away to the east; "ROZO" matches one.
 * On the left the first match is executed as typed. On the right every match
 * is drawn on the bearing arc before anything is flown, and the operator
 * commits to one.
 *
 * The arc is drawn from the zip's geometry, not from a rendered picture:
 * the span runs 060 to 240, leg length carries distance, and own ship points
 * along the heading of 192. The copy is the zip's, unchanged.
 */

type EntryId = "R" | "ROZO";
type FixId = "ROZO" | "ROMEO";

const FIX: Record<FixId, { name: string; dist: string; nm: number; brg: number; hazard: boolean }> = {
  ROZO: { name: "ROZO", dist: "8 NM", nm: 8, brg: 192, hazard: false },
  ROMEO: { name: "ROMEO", dist: "132 NM", nm: 132, brg: 90, hazard: true },
};

const ENTRY: Record<EntryId, { matches: FixId[]; blind: FixId; label: string }> = {
  R: { matches: ["ROZO", "ROMEO"], blind: "ROMEO", label: "Two fixes" },
  ROZO: { matches: ["ROZO"], blind: "ROZO", label: "One fix" },
};

/* ---- Arc geometry, as in the zip ---------------------------------------- */
const W = 300;
const H = 150;
const CX = 150;
const CY = 126;
const R = 108;
const SPAN0 = 60;
const HDG = 192;
const MAXD = 132;

const tOf = (brg: number) => brg - SPAN0;
function dir(t: number): [number, number] {
  const th = ((180 - t) * Math.PI) / 180;
  return [Math.cos(th), -Math.sin(th)];
}
function pt(t: number, rad: number): [number, number] {
  const d = dir(t);
  return [CX + rad * d[0], CY + rad * d[1]];
}
const f = (n: number) => Math.round(n * 10) / 10;
const legLen = (d: number) => 34 + (Math.min(d, MAXD) / MAXD) * (R - 52);

/** Own ship: a triangle rotated onto its heading. */
function shipPoints(t: number) {
  const d = dir(t);
  const p = [-d[1], d[0]];
  const nose = [CX + 16 * d[0], CY + 16 * d[1]];
  const tail = [CX - 5 * d[0], CY - 5 * d[1]];
  const b1 = [tail[0] + 5.5 * p[0], tail[1] + 5.5 * p[1]];
  const b2 = [tail[0] - 5.5 * p[0], tail[1] - 5.5 * p[1]];
  return [nose, b1, b2].map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
}

type Leg = { fix: FixId; cls: "" | "alt" | "bad" };

function Arc({ legs }: { legs: Leg[] }) {
  const L = pt(0, R);
  const Rt = pt(180, R);
  const ticks = [];
  for (let t = 0; t <= 180; t += 15) {
    const major = t % 45 === 0;
    const a = pt(t, R);
    const b = pt(t, R - (major ? 8 : 4));
    ticks.push(
      <line
        key={`t${t}`}
        className={`ip-tick${major ? " is-major" : ""}`}
        x1={f(a[0])}
        y1={f(a[1])}
        x2={f(b[0])}
        y2={f(b[1])}
      />,
    );
  }
  const terrain = [];
  for (let k = 12; k <= 48; k += 9) {
    const a = pt(k, R + 2);
    const b = pt(k, R + 9);
    terrain.push(<line key={`k${k}`} className="ip-terr" x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} />);
  }

  return (
    <svg className="ip-arc" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bearing arc">
      <path className="ip-face" d={`M${f(L[0])} ${f(L[1])} A ${R} ${R} 0 0 1 ${f(Rt[0])} ${f(Rt[1])}`} />
      {ticks}
      <text className="ip-cap" textAnchor="start" x={f(L[0])} y={f(CY + 13)}>
        060
      </text>
      <text className="ip-cap" textAnchor="end" x={f(Rt[0])} y={f(CY + 13)}>
        240
      </text>
      {terrain}
      <polygon className="ip-ship" points={shipPoints(tOf(HDG))} />
      {legs.map(({ fix, cls }) => {
        const g = FIX[fix];
        const tt = tOf(g.brg);
        const st = pt(tt, 20);
        const end = pt(tt, legLen(g.nm));
        const label = `${g.name} ${g.brg}°`;
        const wpx = label.length * 5.9;
        const left = tt < 90;
        let anchor: "start" | "end" = left ? "end" : "start";
        let x = end[0] + (left ? -9 : 9);
        // Keep the label inside the viewBox: flip sides rather than clip.
        if (left && x - wpx < 4) {
          anchor = "start";
          x = end[0] + 9;
        }
        if (!left && x + wpx > W - 4) {
          anchor = "end";
          x = end[0] - 9;
        }
        return (
          <g key={fix}>
            <line
              className={`ip-leg${cls ? ` is-${cls}` : ""}`}
              x1={f(st[0])}
              y1={f(st[1])}
              x2={f(end[0])}
              y2={f(end[1])}
            />
            <circle className={`ip-fix${g.hazard ? " is-bad" : ""}`} cx={f(end[0])} cy={f(end[1])} r="3.5" />
            <text className={`ip-tag${g.hazard ? " is-bad" : ""}`} textAnchor={anchor} x={f(x)} y={f(end[1] + 3.5)}>
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const on = (flag: boolean) => (flag ? "" : undefined);

function Without({ entry }: { entry: EntryId }) {
  const blind = FIX[ENTRY[entry].blind];
  return (
    <>
      <Arc legs={[{ fix: ENTRY[entry].blind, cls: blind.hazard ? "bad" : "" }]} />
      <dl className="dm-cond">
        <div>
          <dt>Entered</dt>
          <dd>{entry}</dd>
        </div>
        <div>
          <dt>Executed</dt>
          <dd data-alarm={on(blind.hazard)}>{blind.name}</dd>
        </div>
      </dl>
      <p className="dm-outcome" data-alarm={on(blind.hazard)} data-quiet={on(!blind.hazard)}>
        <b>Route modified</b>
        {blind.hazard && <span>Turn commanded. Terrain ahead.</span>}
      </p>
    </>
  );
}

function With({
  entry,
  committed,
  onCommit,
}: {
  entry: EntryId;
  committed: FixId | null;
  onCommit: (fix: FixId) => void;
}) {
  const e = ENTRY[entry];
  const legs: Leg[] = e.matches.map((n) => {
    const x = FIX[n];
    return { fix: n, cls: committed === n ? (x.hazard ? "bad" : "") : x.hazard ? "alt" : "" };
  });
  const c = committed ? FIX[committed] : null;

  return (
    <>
      <Arc legs={legs} />
      <dl className="dm-cond">
        <div>
          <dt>Entered</dt>
          <dd>{entry}</dd>
        </div>
        <div>
          <dt>Matches</dt>
          <dd data-alarm={on(e.matches.length > 1)}>{e.label}</dd>
        </div>
      </dl>
      {c ? (
        <p className="dm-outcome" data-alarm={on(c.hazard)}>
          <b>{c.name} committed</b>
          <span>
            {c.dist}
            {c.hazard ? ". Terrain ahead." : ". Path clear."}
          </span>
        </p>
      ) : (
        <>
          <p className="dm-outcome">
            <b>Confirm waypoint</b>
          </p>
          <div className="ip-choice">
            {e.matches.map((n) => {
              const x = FIX[n];
              return (
                <button key={n} type="button" data-hazard={on(x.hazard)} onClick={() => onCommit(n)}>
                  <b>{x.name}</b>
                  <span>{x.dist}</span>
                  {x.hazard && <em>terrain</em>}
                </button>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

export function IntentPreview() {
  const [entry, setEntry] = useState<EntryId>("R");
  const [committed, setCommitted] = useState<FixId | null>(null);
  const [status, setStatus] = useState("");

  const choose = (next: EntryId) => {
    setEntry(next);
    setCommitted(null);
    const e = ENTRY[next];
    const blind = FIX[e.blind];
    setStatus(
      `Entered ${next}. Without the pattern: executed ${blind.name}, route modified` +
        (blind.hazard ? ", turn commanded, terrain ahead. " : ". ") +
        `With the pattern: ${e.label.toLowerCase()} match, confirm waypoint: ` +
        e.matches.map((n) => `${FIX[n].name} ${FIX[n].dist}${FIX[n].hazard ? ", terrain" : ""}`).join("; ") +
        ".",
    );
  };

  const commit = (fix: FixId) => {
    setCommitted(fix);
    const c = FIX[fix];
    setStatus(`With the pattern: ${c.name} committed. ${c.dist}${c.hazard ? ". Terrain ahead." : ". Path clear."}`);
  };

  return (
    <>
      <DemoFrame
        label="Intent Preview demo"
        control={
          <DemoSegmented<EntryId>
            label="Entry"
            value={entry}
            onChange={choose}
            options={[
              { value: "R", label: "R", hint: "Two fixes match" },
              { value: "ROZO", label: "ROZO", hint: "One fix matches" },
            ]}
          />
        }
        without={<Without entry={entry} />}
        withPattern={<With entry={entry} committed={committed} onCommit={commit} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
