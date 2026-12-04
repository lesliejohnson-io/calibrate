"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Mode Awareness, ported from calibrate-demos.zip (demos/mode-awareness.html).
 *
 * The same aircraft as the opening story. One knob, one window, both modes:
 * the crew enters 33 on a night approach with a planned descent of 800
 * ft/min. On the left, flipping the mode leaves the big number unchanged;
 * only the small mode label beside it moves, at about a third of the digit
 * height. On the right the unit is part of the value, at the value's weight,
 * and the planned descent sits on the same display.
 *
 * The digit-to-label ratio comes from the page's anti-pattern text, which is
 * flagged there as unconfirmed. If the report puts it differently, this
 * window is the thing to change. The copy is the zip's, unchanged.
 */

type ModeId = "vs" | "fpa";

const MODE: Record<
  ModeId,
  { label: string; num: string; unit: string; shown: string; rate: string; b: string; s: string; alarm: boolean }
> = {
  vs: {
    label: "V/S",
    num: "-33",
    unit: "ft/min",
    shown: "-3300",
    rate: "3300 ft/min",
    b: "3300 feet per minute",
    s: "Four times the planned descent. Ground rising ahead.",
    alarm: true,
  },
  fpa: {
    label: "FPA",
    num: "-33",
    unit: "degrees",
    shown: "-3.3",
    rate: "800 ft/min",
    b: "3.3 degrees",
    s: "About 800 ft/min. As planned.",
    alarm: false,
  },
};

const on = (flag: boolean) => (flag ? "" : undefined);

function Without({ mode }: { mode: ModeId }) {
  const M = MODE[mode];
  return (
    <>
      <div className="ma-win">
        <span className="ma-num">{M.num}</span>
        <span className="ma-mode">{M.label}</span>
      </div>
      <dl className="dm-cond">
        <div>
          <dt>Descent rate</dt>
          <dd data-faint="">Not shown</dd>
        </div>
        <div>
          <dt>Planned</dt>
          <dd data-faint="">Not shown</dd>
        </div>
      </dl>
      <p className="dm-outcome ma-outcome" data-quiet="">
        <b>Descending</b>
      </p>
    </>
  );
}

function With({ mode }: { mode: ModeId }) {
  const M = MODE[mode];
  return (
    <>
      <div className="ma-win">
        <span className="ma-num" data-alarm={on(M.alarm)}>
          {M.shown}
        </span>
        <span className="ma-unit" data-alarm={on(M.alarm)}>
          {M.unit}
        </span>
        <span className="ma-tag">{M.label}</span>
      </div>
      <dl className="dm-cond">
        <div>
          <dt>Descent rate</dt>
          <dd data-alarm={on(M.alarm)}>{M.rate}</dd>
        </div>
        <div>
          <dt>Planned</dt>
          <dd>800 ft/min</dd>
        </div>
      </dl>
      <p className="dm-outcome ma-outcome" data-alarm={on(M.alarm)}>
        <b>{M.b}</b>
        <span>{M.s}</span>
      </p>
    </>
  );
}

export function ModeAwareness() {
  const [mode, setMode] = useState<ModeId>("vs");
  const [status, setStatus] = useState("");

  const choose = (next: ModeId) => {
    setMode(next);
    const M = MODE[next];
    setStatus(
      `${M.label}. Without the pattern: the window reads ${M.num}, ${M.label}, descending. ` +
        `With the pattern: ${M.b}. ${M.s}`,
    );
  };

  return (
    <>
      <DemoFrame
        label="Mode Awareness demo"
        control={
          <DemoSegmented<ModeId>
            label="Mode"
            value={mode}
            onChange={choose}
            options={[
              { value: "vs", label: "V/S", hint: "Vertical speed" },
              { value: "fpa", label: "FPA", hint: "Flight path angle" },
            ]}
          />
        }
        craft="Night approach · crew enters 33 · planned descent 800 ft/min"
        without={<Without mode={mode} />}
        withPattern={<With mode={mode} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
