"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Appropriate Friction, ported from calibrate-demos.zip
 * (demos/appropriate-friction.html).
 *
 * The shared control is stakes, not situation. Releasing the payload is
 * irreversible: the left panel fires it on a single tap, the right one
 * needs a two-second hold and names the consequence on the button. Adjusting
 * the camera is reversible: both panels take a single tap, because friction
 * scales with consequence and a reversible action stays fast.
 *
 * The hold works with a pointer, and from the keyboard by holding Enter or
 * Space. Press-and-hold still excludes anyone who cannot sustain a press;
 * the zip's notes flag that a production version needs another path. The
 * copy is the zip's, unchanged.
 */

type ActId = "payload" | "camera";

const HOLD_MS = 2000;

const ACT: Record<
  ActId,
  { verb: string; full: string; hazard: boolean; doneB: string; doneS: string; state: string }
> = {
  payload: {
    verb: "Release payload",
    full: "Release payload over zone B",
    hazard: true,
    doneB: "Payload released",
    doneS: "Zone B. No recall.",
    state: "Released",
  },
  camera: {
    verb: "Adjust camera",
    full: "Adjust camera",
    hazard: false,
    doneB: "Camera adjusted",
    doneS: "Reversible. No confirmation needed.",
    state: "Armed",
  },
};

type Outcome = { b: string; s?: string; alarm: boolean };
const STANDING_BY: Outcome = { b: "Standing by", alarm: false };

const on = (flag: boolean) => (flag ? "" : undefined);

/**
 * One panel. `friction` is the pattern: with it, a hazardous action needs
 * the hold; without it, everything is a single tap.
 */
function Side({
  act,
  friction,
  onSay,
}: {
  act: ActId;
  friction: boolean;
  onSay: (text: string) => void;
}) {
  const a = ACT[act];
  const needsHold = friction && a.hazard;

  const [done, setDone] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(STANDING_BY);
  const [progress, setProgress] = useState(0);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frame = useRef<number | null>(null);
  const started = useRef(0);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (frame.current) cancelAnimationFrame(frame.current);
    timer.current = null;
    frame.current = null;
  }, []);

  // A new action resets the panel; leaving the page stops any hold.
  useEffect(() => {
    stop();
    setDone(false);
    setOutcome(STANDING_BY);
    setProgress(0);
  }, [act, stop]);
  useEffect(() => stop, [stop]);

  const fire = () => {
    setDone(true);
    setOutcome({ b: a.doneB, s: a.doneS, alarm: a.hazard });
    onSay(`${friction ? "With" : "Without"} the pattern: ${a.doneB}. ${a.doneS}`);
  };

  const begin = () => {
    if (done || timer.current) return;
    started.current = Date.now();
    timer.current = setTimeout(() => {
      stop();
      setProgress(1);
      fire();
    }, HOLD_MS);
    const tick = () => {
      setProgress(Math.min(1, (Date.now() - started.current) / HOLD_MS));
      if (timer.current) frame.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const cancel = () => {
    if (!timer.current) return;
    stop();
    setProgress(0);
    setOutcome({ b: "Hold cancelled", s: "Nothing released. Payload still armed.", alarm: false });
    onSay("With the pattern: hold cancelled. Nothing released. Payload still armed.");
  };

  const holdHandlers = needsHold
    ? {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          begin();
        },
        onPointerUp: cancel,
        onPointerLeave: cancel,
        onPointerCancel: cancel,
        onKeyDown: (e: React.KeyboardEvent) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            begin();
          }
        },
        onKeyUp: (e: React.KeyboardEvent) => {
          if (e.key === " " || e.key === "Enter") cancel();
        },
        onBlur: cancel,
      }
    : { onClick: () => !done && fire() };

  const state = done ? a.state : "Armed";

  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Zone</dt>
          <dd>B</dd>
        </div>
        <div>
          <dt>Payload</dt>
          <dd data-alarm={on(a.hazard)}>{state}</dd>
        </div>
      </dl>
      <div className="af-act">
        <button
          type="button"
          className="dm-key af-key"
          data-hazard={on(a.hazard)}
          disabled={done}
          {...holdHandlers}
        >
          <i style={{ width: `${progress * 100}%` }} />
          <span>{friction ? a.full : a.verb}</span>
        </button>
        {needsHold && !done && (
          <>
            <p className="af-hold-note">Hold for two seconds. Let go early and nothing happens.</p>
            <div className="af-track" aria-hidden="true">
              <u style={{ width: `${progress * 100}%` }} />
            </div>
          </>
        )}
      </div>
      <p className="dm-outcome" data-alarm={on(outcome.alarm)} data-quiet={on(!outcome.alarm)}>
        <b>{outcome.b}</b>
        {outcome.s && <span>{outcome.s}</span>}
      </p>
    </>
  );
}

export function AppropriateFriction() {
  const [act, setAct] = useState<ActId>("payload");
  const [status, setStatus] = useState("");

  const choose = (next: ActId) => {
    setAct(next);
    setStatus(
      next === "payload"
        ? "Release payload, irreversible. Without the pattern: one tap. With the pattern: hold for two seconds."
        : "Adjust camera, reversible. One tap on both sides.",
    );
  };

  return (
    <>
      <DemoFrame
        label="Appropriate Friction demo"
        control={
          <DemoSegmented<ActId>
            label="Action"
            value={act}
            onChange={choose}
            options={[
              { value: "payload", label: "Release payload", hint: "Irreversible" },
              { value: "camera", label: "Adjust camera", hint: "Reversible" },
            ]}
          />
        }
        without={<Side act={act} friction={false} onSay={setStatus} />}
        withPattern={<Side act={act} friction onSay={setStatus} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
