"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Learning Loop, on the paired shell.
 *
 * A ferry master finds the bow doors open after departure and reports it,
 * every sailing. The shared control is the sailing. On the left each report
 * is filed and nothing else happens: the door row stays "no indicator" and
 * the reports pile up where nobody who could fit one sees them. On the right
 * reporting is one tap with no blame, and the report has a status track that
 * moves one stage per sailing: received, routed, change made. On the fourth
 * sailing the door row reads closed before departure.
 *
 * The track carries ● done and ○ pending plus the words, with "done" and
 * "pending" written out for a screen reader, so a stage never rests on
 * colour or on position. Nothing animates.
 *
 * Nothing here comes from the Sheen Report, which describes a ferry rather
 * than this console: the sailing count, the stages and the "3 other masters"
 * figure are written for this page. What is taken from it is the shape of
 * the failure, a report filed in writing with the fix named in it, that
 * stopped at management. The pattern's demoNote says so above the demo.
 */

type Sailing = "1" | "2" | "3" | "4";

const SAILINGS: Sailing[] = ["1", "2", "3", "4"];
const COUNT = ["One", "Two", "Three", "Four"];

/** From this sailing on, the anti-pattern states its own count. */
const REVEAL = 3;

const TRACK = ["Received · no blame", "Routed to the fleet's technical team", "Change made"] as const;

/** What each stage adds once it is reached. */
const TRACK_NOTE = ["", "3 other masters reported this", "Door indicators fitted on the bridge"];

const EVENT = "After departure, the deck crew found the bow doors still open.";

function Without({ n }: { n: number }) {
  const revealed = n >= REVEAL;
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Bow doors</dt>
          <dd data-faint="">No indicator</dd>
        </div>
        <div>
          <dt>Reports</dt>
          <dd>{n} filed</dd>
        </div>
      </dl>
      <ul className="ll-reports" aria-label="Reports">
        {Array.from({ length: n }, (_, i) => (
          <li key={i}>Request: fit a door indicator on the bridge · Filed</li>
        ))}
      </ul>
      <p className="dm-outcome ll-outcome" data-alarm="">
        <b>
          <span aria-hidden="true">⚠ </span>Bow doors open after departure
        </b>
        They closed them at sea.
        {revealed && (
          <span>
            {COUNT[n - 1]} reports. Still no indicator. Nobody who could fit one saw them.
          </span>
        )}
      </p>
    </>
  );
}

function With({ n }: { n: number }) {
  // Sailing 1 files the report; each sailing after it moves it one stage.
  const reached = Math.min(n, TRACK.length);
  const fitted = n > TRACK.length - 1;
  const closed = n > TRACK.length;
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Bow doors</dt>
          <dd>{closed ? "● Closed" : fitted ? "Indicator fitted" : "No indicator"}</dd>
        </div>
        <div>
          <dt>Your report</dt>
          <dd>{TRACK[reached - 1].split(" · ")[0]}</dd>
        </div>
      </dl>
      <ul className="ll-track">
        {TRACK.map((stage, i) => {
          const done = i < reached;
          return (
            <li key={stage} data-done={done ? "" : undefined}>
              <span aria-hidden="true">{done ? "●" : "○"}</span>
              <span>
                {stage}
                <span className="sr-only">{done ? ", done" : ", pending"}</span>
                {done && TRACK_NOTE[i] && <em>{TRACK_NOTE[i]}</em>}
              </span>
            </li>
          );
        })}
      </ul>
      {closed ? (
        <p className="dm-outcome ll-outcome">
          <b>Bow doors closed before departure</b>
          Shown on the bridge.
          <span>Fitted because of your report.</span>
        </p>
      ) : (
        <p className="dm-outcome ll-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>Bow doors open after departure
          </b>
          They closed them at sea.
          <span>
            {fitted ? "The change is made. One more sailing." : "Take the next sailing and watch the report move."}
          </span>
        </p>
      )}
    </>
  );
}

function announce(n: number) {
  const without =
    `Without the pattern: ${EVENT} ${n} report${n === 1 ? "" : "s"} filed, no indicator.` +
    (n >= REVEAL ? ` ${COUNT[n - 1]} reports. Still no indicator. Nobody who could fit one saw them.` : "");
  const reached = Math.min(n, TRACK.length);
  const withP =
    n > TRACK.length
      ? "With the pattern: bow doors closed, shown on the bridge before departure. Fitted because of your report."
      : `With the pattern: ${EVENT} Report status: ${TRACK[reached - 1]}.` +
        (TRACK_NOTE[reached - 1] ? ` ${TRACK_NOTE[reached - 1]}.` : "");
  return `Sailing ${n}. ${without} ${withP}`;
}

export function LearningLoop() {
  const [sailing, setSailing] = useState<Sailing>("4");
  const [status, setStatus] = useState("");
  const n = Number(sailing);

  const choose = (s: Sailing) => {
    setSailing(s);
    setStatus(announce(Number(s)));
  };

  return (
    <>
      <DemoFrame
        label="Learning Loop demo"
        control={
          <DemoSegmented<Sailing>
            label="Sailing"
            value={sailing}
            onChange={choose}
            options={SAILINGS.map((s) => ({ value: s, label: s }))}
          />
        }
        craft="Ferry · bridge · reported after every sailing"
        without={<Without n={n} />}
        withPattern={<With n={n} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
