"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Explainable Fault, on the paired shell.
 *
 * Ground control station, console 2, the moment the aircraft starts coming
 * down. Both panels show the same three true readings: altitude falling,
 * airspeed falling, no engine indication. The shared control is the
 * reader's guess at the cause. On the left every guess gets the same
 * verdict, because nothing on the display could settle it. Fuel is listed
 * first because it is the right answer and still unreachable from that
 * screen. On the right the same readings sit under the condition that
 * produced them, named, with the lever and the action, whatever the guess.
 *
 * The control is a guess rather than the lever itself on purpose: moving the
 * lever to cutoff is the accident, and a demo may put a reader in the
 * operator's position but not make them the instrument (DEMOS.md).
 *
 * Nothing is added to what the station knew: the lever position was already
 * readable by the machine. The readouts are written for the page, so the
 * pattern carries a demoNote saying this is not real ground station data.
 */

const GUESSES = ["Fuel", "Data link", "Engine", "Generator"] as const;
type Guess = (typeof GUESSES)[number];

function Readings({ flag }: { flag: boolean }) {
  return (
    <dl className="dm-cond">
      <div>
        <dt>Alt</dt>
        <dd data-alarm="">Falling</dd>
      </div>
      <div>
        <dt>Airspeed</dt>
        <dd data-alarm="">Falling</dd>
      </div>
      <div>
        <dt>Engine</dt>
        <dd data-alarm="">—</dd>
      </div>
      <div>
        <dt>Cause</dt>
        {flag ? <dd data-alarm="">Engine fuel cutoff</dd> : <dd data-faint="">Not given</dd>}
      </div>
    </dl>
  );
}

function Without({ guess }: { guess: Guess }) {
  return (
    <>
      <Readings flag={false} />
      <p className="dm-outcome ef-outcome" data-alarm="">
        <b>
          <span aria-hidden="true">⚠ </span>You guessed {guess}
        </b>
        {"You're guessing. So was the pilot."}
        <span>
          Nothing on this display could have settled it. The lever that caused it is on this console,
          unannounced.
        </span>
      </p>
    </>
  );
}

function With() {
  return (
    <>
      <Readings flag />
      <p className="dm-outcome ef-outcome" data-alarm="">
        <b>
          <span aria-hidden="true">⚠ </span>Engine fuel cutoff
        </b>
        Condition lever on this console is at CUTOFF. Move to RUN.
        <span>Logged · sent to maintenance</span>
      </p>
    </>
  );
}

export function ExplainableFault() {
  const [guess, setGuess] = useState<Guess>("Fuel");
  const [status, setStatus] = useState("");

  const choose = (g: Guess) => {
    setGuess(g);
    setStatus(
      `You guessed ${g}. Without the pattern: altitude falling, airspeed falling, no engine indication, ` +
        "no cause given. You're guessing. So was the pilot. " +
        "With the pattern: engine fuel cutoff. The condition lever on this console is at CUTOFF. Move it to RUN. " +
        "Logged and sent to maintenance.",
    );
  };

  return (
    <>
      <DemoFrame
        label="Explainable Fault demo"
        control={
          <DemoSegmented<Guess>
            label="What's wrong?"
            value={guess}
            onChange={choose}
            options={GUESSES.map((g) => ({ value: g, label: g }))}
          />
        }
        craft="Ground control station · console 2"
        without={<Without guess={guess} />}
        withPattern={<With />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
