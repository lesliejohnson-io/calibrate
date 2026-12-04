"use client";

import { useEffect, useRef, useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Readiness Check, ported from calibrate-demos.zip (demos/readiness-check.html).
 *
 * One shared control: where the driver is looking. The left panel senses a
 * hand on the wheel and nothing else, so it reads Supervised either way. The
 * right panel senses the eyes, and when they are on the phone it escalates on
 * its own, because attention lapsing is what starts it: prompt, chime,
 * spoken, stop. Picking "Eyes on phone" again replays the escalation.
 *
 * The demo opens on the end state, so a reader who never clicks still sees
 * it. The live rung's marker blinks, faster at each step (1.2 s, 0.8 s,
 * 0.5 s, about 2 Hz at most); the Stop rung holds steady. Under reduced
 * motion the blink becomes a steady outline, so the "this rung is live"
 * signal survives. The copy is the zip's, unchanged.
 */

type Look = "phone" | "road";

const RUNGS = [
  { name: "Prompt", note: "Icon on the cluster", at: 0, rate: "1.2s" },
  { name: "Chime", note: "Audible, repeating", at: 2, rate: "0.8s" },
  { name: "Spoken", note: "“Eyes on the road”", at: 4, rate: "0.5s" },
  { name: "Stop", note: "Slow and hold the lane", at: 6, rate: null },
] as const;

const LAST = RUNGS.length - 1;

const on = (flag: boolean) => (flag ? "" : undefined);

/** The right panel's outcome for a step: -1 is watching, LAST is stopped. */
function outcomeFor(step: number): { b: string; s: string; alarm: boolean } {
  if (step < 0) return { b: "Watching", s: "Eyes on road, hands on wheel.", alarm: false };
  if (step < LAST) {
    return { b: "Escalating", s: `${RUNGS[step].name} at ${RUNGS[step].at} s. No response yet.`, alarm: true };
  }
  return { b: "Slowing to a stop", s: "Three prompts, no response. Holding the lane.", alarm: true };
}

function Without() {
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Hands</dt>
          <dd>On wheel</dd>
        </div>
        <div>
          <dt>Eyes</dt>
          <dd data-faint="">Not sensed</dd>
        </div>
      </dl>
      <p className="dm-outcome rc-outcome" data-quiet="">
        <b>Supervised</b>
        <span>Hand on wheel.</span>
      </p>
    </>
  );
}

function With({ look, step }: { look: Look; step: number }) {
  const out = outcomeFor(step);
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Hands</dt>
          <dd>On wheel</dd>
        </div>
        <div>
          <dt>Eyes</dt>
          <dd data-alarm={on(look === "phone")}>{look === "phone" ? "Phone" : "Road"}</dd>
        </div>
      </dl>
      <ul className="rc-ladder">
        {RUNGS.map((r, i) => {
          const at = i === step;
          const blink = at && r.rate !== null;
          return (
            <li
              key={r.name}
              data-at={on(at)}
              data-past={on(i < step)}
              data-blink={on(blink)}
              style={blink ? ({ "--rate": r.rate } as React.CSSProperties) : undefined}
            >
              {r.name}
              <em>
                {r.at} s · {r.note}
              </em>
            </li>
          );
        })}
      </ul>
      <p className="dm-outcome rc-outcome" data-alarm={on(out.alarm)}>
        <b>{out.b}</b>
        <span>{out.s}</span>
      </p>
    </>
  );
}

export function ReadinessCheck() {
  const [look, setLook] = useState<Look>("phone");
  // Opens on the end state.
  const [step, setStep] = useState(LAST);
  const [status, setStatus] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Stop the escalation when the page is left.
  useEffect(() => clearTimers, []);

  const goTo = (next: number) => {
    setStep(next);
    const out = outcomeFor(next);
    setStatus(`With the pattern: ${out.b}. ${out.s}`);
  };

  const choose = (next: Look) => {
    setLook(next);
    clearTimers();
    if (next === "phone") {
      goTo(-1);
      RUNGS.forEach((r, i) => {
        timers.current.push(setTimeout(() => goTo(i), r.at * 1000));
      });
    } else {
      goTo(-1);
    }
  };

  return (
    <>
      <DemoFrame
        label="Readiness Check demo"
        control={
          <DemoSegmented<Look>
            label="Driver"
            value={look}
            onChange={choose}
            options={[
              { value: "phone", label: "Eyes on phone", hint: "Hand still on wheel" },
              { value: "road", label: "Eyes on road", hint: "Hand still on wheel" },
            ]}
          />
        }
        craft="Highway assist · engaged"
        without={<Without />}
        withPattern={<With look={look} step={step} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
