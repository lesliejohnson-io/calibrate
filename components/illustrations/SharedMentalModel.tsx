"use client";

import { useEffect, useRef, useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Shared Mental Model, ported from calibrate-demos.zip
 * (demos/shared-mental-model.html).
 *
 * Both panels display the mode. The left reads HOLD, correctly, and nothing
 * else: its only warning arrives from the airspeed itself. The right replaces
 * the mode row with its consequence ("Speed held by: Nobody") and draws a
 * dashed mark where the speed is heading before it gets there. Switch to
 * Speed and the two panels agree.
 *
 * Time is compressed: the decay runs in about eight seconds. Picking Hold
 * again replays it. The demo opens at the moment HOLD was set. Under reduced
 * motion the decay jumps straight to its end. The copy is the zip's,
 * unchanged.
 */

type ModeId = "hold" | "spd";

const TGT = 137;
const FLOOR = 103;
const LOW = 124;
const DUR = 8000;
// The tape runs 95 to 150 kt.
const LO = 95;
const HI = 150;
const pct = (v: number) => `${((v - LO) / (HI - LO)) * 100}%`;

const on = (flag: boolean) => (flag ? "" : undefined);

function Tape({ val, proj, alarm }: { val: number; proj: number | null; alarm: boolean }) {
  return (
    <div className="sm-tape" aria-hidden="true">
      <div className="sm-target" style={{ left: pct(TGT) }} />
      {proj !== null && <div className="sm-proj" data-lab={proj} style={{ left: pct(proj) }} />}
      <div className="sm-now" data-alarm={on(alarm)} style={{ left: pct(val) }} />
      <div className="sm-ends">{LO}</div>
      <div className="sm-val" data-alarm={on(alarm)}>
        {Math.round(val)} kt
      </div>
    </div>
  );
}

function Without({ mode, spd }: { mode: ModeId; spd: number }) {
  const low = spd < LOW;
  return (
    <>
      <Tape val={spd} proj={null} alarm={low} />
      <dl className="dm-cond">
        <div>
          <dt>Autothrottle</dt>
          <dd>{mode === "hold" ? "HOLD" : "SPD"}</dd>
        </div>
        <div>
          <dt>Airspeed</dt>
          <dd data-alarm={on(low)}>{Math.round(spd)} kt</dd>
        </div>
      </dl>
      {low ? (
        <p className="dm-outcome sm-outcome" data-alarm="">
          <b>Airspeed low</b>
          <span>
            {Math.round(spd)} kt against a target of {TGT}.
          </span>
        </p>
      ) : (
        <p className="dm-outcome sm-outcome" data-quiet="">
          <b>On approach</b>
          <span>Target {TGT}.</span>
        </p>
      )}
    </>
  );
}

function With({ mode, spd }: { mode: ModeId; spd: number }) {
  const hold = mode === "hold";
  const low = spd < LOW;
  return (
    <>
      <Tape val={spd} proj={hold ? FLOOR : null} alarm={hold} />
      <dl className="dm-cond">
        <div>
          <dt>Speed held by</dt>
          <dd data-alarm={on(hold)}>{hold ? "Nobody" : "Autothrottle"}</dd>
        </div>
        <div>
          <dt>Airspeed</dt>
          <dd data-alarm={on(hold && low)}>{Math.round(spd)} kt</dd>
        </div>
      </dl>
      {hold ? (
        <p className="dm-outcome sm-outcome" data-alarm="">
          <b>Nobody is adding power</b>
          <span>Airspeed will decay toward {FLOOR} kt. Hold will not recover it.</span>
        </p>
      ) : (
        <p className="dm-outcome sm-outcome">
          <b>Autothrottle has the speed</b>
          <span>Holding {TGT} kt. It will add power if speed drops.</span>
        </p>
      )}
    </>
  );
}

export function SharedMentalModel() {
  const [mode, setMode] = useState<ModeId>("hold");
  const [spd, setSpd] = useState(TGT);
  const [status, setStatus] = useState("");
  const frame = useRef<number | null>(null);

  const stop = () => {
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = null;
  };

  // Stop the decay when the page is left.
  useEffect(() => stop, []);

  const run = () => {
    stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSpd(FLOOR);
      return;
    }
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / DUR);
      setSpd(TGT - (TGT - FLOOR) * p);
      frame.current = p < 1 ? requestAnimationFrame(tick) : null;
    };
    tick();
  };

  const choose = (next: ModeId) => {
    setMode(next);
    setSpd(TGT);
    if (next === "hold") {
      run();
      setStatus(
        `Hold. Without the pattern: autothrottle HOLD, on approach. ` +
          `With the pattern: speed held by nobody. Nobody is adding power. ` +
          `Airspeed will decay toward ${FLOOR} kt. Hold will not recover it.`,
      );
    } else {
      stop();
      setStatus(
        `Speed. Both panels agree. Autothrottle has the speed. Holding ${TGT} kt. It will add power if speed drops.`,
      );
    }
  };

  return (
    <>
      <DemoFrame
        label="Shared Mental Model demo"
        control={
          <DemoSegmented<ModeId>
            label="Autothrottle"
            value={mode}
            onChange={choose}
            options={[
              { value: "hold", label: "Hold", hint: "Will not add power" },
              { value: "spd", label: "Speed", hint: "Managing airspeed" },
            ]}
          />
        }
        craft="Approach · target 137 kt"
        without={<Without mode={mode} spd={spd} />}
        withPattern={<With mode={mode} spd={spd} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
