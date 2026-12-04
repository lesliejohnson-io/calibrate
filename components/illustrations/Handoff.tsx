"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * The Handoff, on the paired shell.
 *
 * One shared control: what the driver does when the car hands over. Both
 * panels are the same car at the same moment, about to stop driving. The
 * left gives two seconds and nothing to go on; the right gives fifteen, with
 * why, now and next, and moves control only on the driver's word. If nobody
 * answers, the left has already let go and the right keeps the problem.
 *
 * The earlier printed version ran both countdowns in real time. Here the
 * notice is a reading on each panel, which keeps the comparison (two seconds
 * against fifteen) without making the reader race a clock to see it.
 *
 * Nothing here is from the pattern's source, which describes a 2018 crash in
 * Tempe rather than a motorway lane closure: the speed, the construction zone
 * and both notice times are written for this page. The pattern's demoNote
 * says so above the demo.
 */

type Response = "takes" | "none";

const on = (flag: boolean) => (flag ? "" : undefined);

const OUTCOME: Record<"without" | "with", Record<Response, { b: string; t: string; s: string; alarm: boolean }>> = {
  without: {
    takes: {
      b: "You have control",
      t: "You don't know why.",
      s: "You won the race and still lost: you are steering a situation nobody described.",
      alarm: true,
    },
    none: {
      b: "Too late",
      t: "",
      s: "The car asked at the moment it needed you, which is the moment it was already too late.",
      alarm: true,
    },
  },
  with: {
    takes: {
      b: "You have control",
      t: "",
      s: "Control moved when you said so, not when the timer ran out.",
      alarm: false,
    },
    none: {
      b: "No response",
      t: "Slowing to a stop on the shoulder.",
      s: "Nobody answered, so the car kept the problem rather than handing it to no one.",
      alarm: false,
    },
  },
};

function Outcome({ side, response }: { side: "without" | "with"; response: Response }) {
  const o = OUTCOME[side][response];
  return (
    <p className="dm-outcome ho-outcome" data-alarm={on(o.alarm)}>
      <b>
        {o.alarm && <span aria-hidden="true">⚠ </span>}
        {o.b}
      </b>
      {o.t}
      <span>{o.s}</span>
    </p>
  );
}

function Without({ response }: { response: Response }) {
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Autopilot</dt>
          <dd>62 mph</dd>
        </div>
        <div>
          <dt>Notice</dt>
          <dd data-alarm="">2 s · Take over now</dd>
        </div>
        <div>
          <dt>Why</dt>
          <dd data-faint="">Not given</dd>
        </div>
      </dl>
      <Outcome side="without" response={response} />
    </>
  );
}

function With({ response }: { response: Response }) {
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Autopilot</dt>
          <dd>62 mph</dd>
        </div>
        <div>
          <dt>Notice</dt>
          <dd>Handoff in 15 s</dd>
        </div>
        <div>
          <dt>Why</dt>
          <dd>Construction zone ahead, lane closes in 400 m</dd>
        </div>
        <div>
          <dt>Now</dt>
          <dd>62 mph, lane clear</dd>
        </div>
        <div>
          <dt>Next</dt>
          <dd>{"You'll need to merge left"}</dd>
        </div>
      </dl>
      <Outcome side="with" response={response} />
    </>
  );
}

function announce(r: Response) {
  const w = OUTCOME.without[r];
  const p = OUTCOME.with[r];
  return (
    `${r === "takes" ? "You take the wheel" : "You don't respond"}. ` +
    `Without the pattern, two seconds' notice: ${w.b}. ${w.t} ` +
    `With the pattern, fifteen seconds' notice, with why, now and next: ${p.b}. ${p.t}`
  );
}

export function Handoff() {
  const [response, setResponse] = useState<Response>("none");
  const [status, setStatus] = useState("");

  const choose = (r: Response) => {
    setResponse(r);
    setStatus(announce(r));
  };

  return (
    <>
      <DemoFrame
        label="The Handoff demo"
        control={
          <DemoSegmented<Response>
            label="Driver"
            value={response}
            onChange={choose}
            options={[
              { value: "takes", label: "Takes the wheel" },
              { value: "none", label: "Doesn't respond" },
            ]}
          />
        }
        craft="Motorway · the car is about to stop driving"
        without={<Without response={response} />}
        withPattern={<With response={response} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
