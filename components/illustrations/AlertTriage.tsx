"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Alert Triage, ported from calibrate-demos.zip (demos/alert-triage.html).
 *
 * One shared control picks the event. Both panels hold the same events:
 * the left lists them flat, in arrival order, every one in the alarm
 * colour; the right ranks them and files the consequences under the fault
 * that caused them, one step away and not deleted. A demo that dropped
 * them would be teaching suppression, which is a different pattern.
 *
 * The alarm names, procedures and the single-alarm case are the zip's
 * copy, unchanged. It is a simplified illustration, not plant data, and
 * the pattern's demoNote says so above the demo.
 */

type Event = "flood" | "single";

const CAUSE = {
  s: "Relief valve open, position indicator disagrees",
  proc: "Close the block valve. Confirm pressurizer level before reducing injection.",
};

const SOON = ["Containment sump level rising", "Reactor coolant pump vibration high"];

const CONSEQ = [
  "Pressurizer level high",
  "Drain tank temperature high",
  "Drain tank pressure high",
  "Drain tank level high",
  "Coolant loop A temperature high",
  "Coolant loop B temperature high",
  "Pressurizer heater group 1 on",
  "Pressurizer heater group 2 on",
  "Letdown flow low",
  "Makeup tank level low",
  "Containment humidity high",
  "Containment temperature high",
  "Condensate polisher isolated",
  "Feedwater pump A tripped",
  "Feedwater pump B tripped",
  "Emergency feedwater started",
  "Turbine tripped",
  "Generator breaker open",
  "Steam generator A level low",
  "Steam generator B level low",
  "Condenser vacuum low",
  "Radiation monitor RM-A1 high",
  "Radiation monitor RM-A3 high",
  "Sump pump 1 running",
  "Sump pump 2 running",
  "Waste gas header pressure high",
  "Auxiliary building vent high",
];

const SINGLE = {
  t: "04:00:37",
  s: "Lube oil pressure low, pump 2",
  proc: "Switch to the standby pump. Log the run hours.",
};

/** The zip's clock: an alarm about every four seconds from 04:00:37. */
function clock(i: number) {
  const base = 37 + Math.round(i * 4.3);
  const m = Math.floor(base / 60);
  const s = base % 60;
  return `04:0${m}:${s < 10 ? "0" : ""}${s}`;
}

type Alarm = { t: string; s: string };

/**
 * The arrival order: eleven consequences, then the cause, twelfth and
 * indistinguishable, then the rest. Times are stamped by position, so the
 * list really is in arrival order and an event carries the same time on
 * both panels. (The zip stamped the cause 04:00:37 out of sequence and
 * restarted the clock in the grouped list.)
 */
const FLOOD: Alarm[] = [
  ...CONSEQ.slice(0, 11),
  CAUSE.s,
  ...SOON,
  ...CONSEQ.slice(11),
].map((s, i) => ({ t: clock(i), s }));

const timeOf = (s: string) => FLOOD.find((a) => a.s === s)!.t;
const GROUPED: Alarm[] = CONSEQ.map((s) => ({ s, t: timeOf(s) }));
const CAUSE_AT = timeOf(CAUSE.s);

function Without({ event }: { event: Event }) {
  const list: Alarm[] = event === "single" ? [{ t: SINGLE.t, s: SINGLE.s }] : FLOOD;
  return (
    <>
      <p className="at-count">
        <span>Active</span>
        <b>{list.length}</b>
      </p>
      {/* Focusable so the scrolling list can be scrolled from the keyboard. */}
      <div className="at-flood" tabIndex={0} role="region" aria-label="Active alarms, in arrival order">
        <ul>
          {list.map((a) => (
            <li key={a.s}>
              <time>{a.t}</time>
              <span>{a.s}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="at-note">
        {event === "single" ? "One alarm. Nothing to lose it in." : "All equal weight, in arrival order."}
      </p>
    </>
  );
}

function With({ event, open, onToggle }: { event: Event; open: boolean; onToggle: () => void }) {
  const single = event === "single";
  const top = single ? SINGLE : { ...CAUSE, t: CAUSE_AT };
  return (
    <>
      <p className="at-count">
        <span>Act now</span>
        <b>1</b>
      </p>
      <div className="at-rank">
        <div className="at-band is-now">
          <p className="at-band-hd">
            <span>Act now</span>
            <span>1</span>
          </p>
          <div className="at-band-body">
            <p className="at-item">
              {top.s}
              <time>{top.t}</time>
              <small>{top.proc}</small>
            </p>
          </div>
        </div>

        {!single && (
          <>
            <div className="at-band">
              <p className="at-band-hd">
                <span>Act soon</span>
                <span>{SOON.length}</span>
              </p>
              <div className="at-band-body">
                <ul className="at-soon">
                  {SOON.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="at-band">
              <button
                type="button"
                className="at-group"
                aria-expanded={open}
                aria-controls="at-grouped"
                onClick={onToggle}
              >
                <span>
                  <b>{CONSEQ.length} consequences</b> of the stuck valve
                </span>
                <em>{open ? "Hide" : "Show"}</em>
              </button>
              <ul className="at-grouped" id="at-grouped" hidden={!open} tabIndex={open ? 0 : -1}>
                {GROUPED.map((a) => (
                  <li key={a.s}>
                    <time>{a.t}</time>
                    <span>{a.s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
}

/**
 * What the role="status" line says when the event changes. It restates
 * what is on screen; it adds nothing the panels do not show.
 */
function announce(event: Event) {
  if (event === "single") {
    return `Low lube oil. Without the pattern: 1 alarm. With the pattern: act now, ${SINGLE.s}. ${SINGLE.proc}`;
  }
  return (
    `Stuck relief valve. Without the pattern: ${FLOOD.length} alarms, all equal weight, in arrival order. ` +
    `With the pattern: act now, ${CAUSE.s}. ${CAUSE.proc} ` +
    `Act soon: ${SOON.length}. ${CONSEQ.length} consequences of the stuck valve, grouped.`
  );
}

export function AlertTriage() {
  const [event, setEvent] = useState<Event>("flood");
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");

  const choose = (e: Event) => {
    setEvent(e);
    setOpen(false);
    setStatus(announce(e));
  };

  return (
    <>
      <DemoFrame
        label="Alert Triage demo"
        control={
          <DemoSegmented<Event>
            label="Event"
            value={event}
            onChange={choose}
            options={[
              { value: "flood", label: "Stuck relief valve", hint: "One fault, thirty alarms" },
              { value: "single", label: "Low lube oil", hint: "One fault, one alarm" },
            ]}
          />
        }
        craft="Control room"
        without={<Without event={event} />}
        withPattern={<With event={event} open={open} onToggle={() => setOpen((v) => !v)} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
