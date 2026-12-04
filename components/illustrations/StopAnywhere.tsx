"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Stop Anywhere, on the paired shell.
 *
 * A warehouse robot is crossing aisle 4. The shared control is the stop:
 * pressed by the operator, or by someone standing beside the machine. It is
 * the rig's own segmented control, in phosphor like every other demo's.
 *
 * On the left the operator's stop is a pause: the robot resumes on its own to
 * complete a safe-park maneuver, and the stop is refused while it does. The
 * bystander's stop is wired to nothing. On the right either stop halts it at
 * once and latches, and moving again takes a two-second hold on Release.
 * Letting go early cancels. The hold is timed by the clock rather than
 * by frames, so a throttled tab cannot stretch it; it works from a pointer
 * and from the keyboard by holding Enter or Space.
 *
 * No figure here comes from the pattern's sources, none of which describe a
 * robot: the aisle, the robot and the timings are invented. What is taken
 * from them is the behaviour, a machine that treats its own stop as a pause
 * and completes a planned maneuver anyway, and a stop that latches until an
 * intentional human action releases it.
 */

type Who = "operator" | "nearby";

const HOLD_MS = 2000;

const STOPS: { value: Who; label: string }[] = [
  { value: "operator", label: "Stop (operator)" },
  { value: "nearby", label: "Stop (someone nearby)" },
];

function Without({ who }: { who: Who }) {
  const operator = who === "operator";
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Robot</dt>
          <dd data-alarm="">Moving</dd>
        </div>
        <div>
          <dt>{operator ? "Safe-park maneuver" : "External stop"}</dt>
          <dd data-alarm="">{operator ? "Completing" : "None"}</dd>
        </div>
      </dl>
      {operator ? (
        <p className="dm-outcome sa-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>Stop unavailable during maneuver
          </b>
          Resuming: completing safe-park maneuver.
          <span>It decided the stop was over. Now the control is refusing you.</span>
        </p>
      ) : (
        <p className="dm-outcome sa-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>No external stop
          </b>
          The robot keeps moving.
        </p>
      )}
    </>
  );
}

function With({
  released,
  progress,
  holdHandlers,
}: {
  released: boolean;
  progress: number;
  holdHandlers: React.ButtonHTMLAttributes<HTMLButtonElement>;
}) {
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Robot</dt>
          <dd>{released ? "Moving" : "Stopped"}</dd>
        </div>
        <div>
          <dt>Safe-park maneuver</dt>
          <dd>Suspended</dd>
        </div>
      </dl>
      <div>
        <button type="button" className="dm-key af-key" disabled={released} {...holdHandlers}>
          <i style={{ width: `${progress * 100}%` }} aria-hidden="true" />
          <span>Release (hold 2s)</span>
        </button>
        <p className="af-hold-note">Moving again takes a deliberate two-second hold.</p>
      </div>
      {released ? (
        <p className="dm-outcome sa-outcome">
          <b>Released</b>
          The robot is moving again.
        </p>
      ) : (
        <p className="dm-outcome sa-outcome">
          <b>Stopped. Holding until released.</b>
          Safe-park maneuver · suspended
          <span>Either control stops it. It makes no difference which.</span>
        </p>
      )}
    </>
  );
}

export function StopAnywhere() {
  const [who, setWho] = useState<Who>("operator");
  const [released, setReleased] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frame = useRef<number | null>(null);
  const keyHeld = useRef(false);

  const stopHold = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    timer.current = null;
    frame.current = null;
  }, []);

  // Leaving the page stops any hold in progress.
  useEffect(() => stopHold, [stopHold]);

  const press = (w: Who) => {
    stopHold();
    setWho(w);
    setReleased(false);
    setProgress(0);
    setStatus(
      (w === "operator"
        ? "Stopped by the operator. Without the pattern: resuming, completing safe-park maneuver. " +
          "Stop unavailable during maneuver. "
        : "Stopped from beside the machine. Without the pattern: no external stop. The robot keeps moving. ") +
        "With the pattern: stopped, holding until released. The safe-park maneuver is suspended.",
    );
  };

  const begin = () => {
    if (released || timer.current !== null) return;
    timer.current = setTimeout(() => {
      stopHold();
      setProgress(1);
      setReleased(true);
      setStatus("With the pattern: released. The robot is moving again.");
    }, HOLD_MS);
    const began = performance.now();
    const tick = () => {
      const t = (performance.now() - began) / HOLD_MS;
      if (t >= 1) return;
      setProgress(t);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  /** Letting go early is a cancellation: the stop is still holding. */
  const cancel = () => {
    if (released) return;
    stopHold();
    setProgress(0);
  };

  const holdHandlers: React.ButtonHTMLAttributes<HTMLButtonElement> = {
    onPointerDown: (e) => {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* no capture: pointerup on the button still ends the hold */
      }
      begin();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onKeyDown: (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault(); // Enter would otherwise fire a click
      if (keyHeld.current) return; // ignore auto-repeat
      keyHeld.current = true;
      begin();
    },
    onKeyUp: (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      keyHeld.current = false;
      cancel();
    },
    onBlur: () => {
      keyHeld.current = false;
      cancel();
    },
  };

  return (
    <>
      <DemoFrame
        label="Stop Anywhere demo"
        control={
          <DemoSegmented<Who>
            label="Stop pressed"
            value={who}
            onChange={press}
            options={STOPS}
          />
        }
        craft="Warehouse robot · crossing aisle 4"
        without={<Without who={who} />}
        withPattern={<With released={released} progress={progress} holdHandlers={holdHandlers} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
