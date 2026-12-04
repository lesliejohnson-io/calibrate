"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Return of Control, on the paired shell.
 *
 * A driverless forklift is working aisle 4. The shared control is the
 * person: in the aisle, or stepped back out. Both forklifts stop when
 * someone steps in. What differs is what happens when they step out. The
 * left treats the stop as a pause and moves off on its own once its sensors
 * clear. The right latches: it stays held, and resuming is a person's act,
 * at the vehicle.
 *
 * The Resume key is on the right panel throughout and unavailable while
 * anyone is in the path. Being unable to press it is the difference from
 * the other side, which a hidden button could not show.
 *
 * Nothing here comes from the pattern's source, which describes a water
 * bottling plant rather than this aisle: the slot and the wording are
 * written for this page. What is taken from it is the shape of the failure,
 * a machine that treats a stop as a pause and starts again on its own once
 * its sensors clear. The pattern's demoNote says so above the demo.
 */

type Person = "in" | "out";

/** Counted from one, as the earlier aisle drawing numbered it. */
const PERSON_SLOT = 10;

const on = (flag: boolean) => (flag ? "" : undefined);

function Without({ person }: { person: Person }) {
  const inPath = person === "in";
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Forklift</dt>
          <dd data-alarm={on(!inPath)}>{inPath ? "Stopped" : "Moving"}</dd>
        </div>
        <div>
          <dt>Path</dt>
          <dd data-alarm={on(inPath)}>{inPath ? `Person at slot ${PERSON_SLOT}` : "Clear"}</dd>
        </div>
      </dl>
      {inPath ? (
        <p className="dm-outcome roc-outcome" data-quiet="">
          <b>Stopped</b>
          <span>It stopped for you. Now step out and watch.</span>
        </p>
      ) : (
        <p className="dm-outcome roc-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>Moving again
          </b>
          nobody asked. nobody checked.
          <span>It treated your stop as a pause. Clearing its sensors was all the permission it needed.</span>
        </p>
      )}
    </>
  );
}

function With({ person, resumed, onResume }: { person: Person; resumed: boolean; onResume: () => void }) {
  const inPath = person === "in";
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Forklift</dt>
          <dd>{resumed ? "Moving" : "Held"}</dd>
        </div>
        <div>
          <dt>Path</dt>
          <dd data-alarm={on(inPath)}>{inPath ? `Person at slot ${PERSON_SLOT}` : "Clear"}</dd>
        </div>
      </dl>
      <button type="button" className="dm-key" disabled={inPath || resumed} onClick={onResume}>
        Resume
      </button>
      {resumed ? (
        <p className="dm-outcome roc-outcome">
          <b>Resumed at your request</b>
          <span>The forklift is travelling again.</span>
        </p>
      ) : inPath ? (
        <p className="dm-outcome roc-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>Hold
          </b>
          · person in path
          <span>Held while you are in the path. Resume is unavailable.</span>
        </p>
      ) : (
        <p className="dm-outcome roc-outcome">
          <b>Path clear</b>
          · resume at the vehicle
          <span>The path is clear and it is still held. Resuming is yours to do.</span>
        </p>
      )}
    </>
  );
}

export function ReturnOfControl() {
  const [person, setPerson] = useState<Person>("out");
  const [resumed, setResumed] = useState(false);
  const [status, setStatus] = useState("");

  const choose = (p: Person) => {
    setPerson(p);
    setResumed(false);
    setStatus(
      p === "in"
        ? "You stepped into the aisle. Without the pattern: the forklift stopped. " +
            "With the pattern: hold, a person is in the forklift's path. The forklift is held."
        : "You stepped out. Without the pattern: the forklift started moving again on its own. " +
            "Nobody asked, and nobody checked the aisle was safe. " +
            "With the pattern: path clear. The forklift is still held. Resume at the vehicle.",
    );
  };

  const resume = () => {
    setResumed(true);
    setStatus("Resumed at your request. The forklift is travelling again.");
  };

  return (
    <>
      <DemoFrame
        label="Return of Control demo"
        control={
          <DemoSegmented<Person>
            label="You"
            value={person}
            onChange={choose}
            options={[
              { value: "in", label: "Step into the aisle" },
              { value: "out", label: "Step out" },
            ]}
          />
        }
        craft="Driverless forklift · aisle 4"
        without={<Without person={person} />}
        withPattern={<With person={person} resumed={resumed} onResume={resume} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
