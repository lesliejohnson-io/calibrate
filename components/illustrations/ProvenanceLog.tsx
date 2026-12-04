"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Provenance Log, on the paired shell.
 *
 * A warehouse robot's speed setting has been changed three times, by three
 * parties: the operator, the remote fleet team, and the robot adjusting
 * itself. The shared control is the question, "Who set the speed to …?",
 * for each of the three values. Each party set a different value, so every
 * question has exactly one answer.
 *
 * On the left there is a current value and "last changed": both true, and
 * neither an answer, whichever value is asked about. On the right the same
 * three changes are an append-only log, and the answer is read off it. The
 * Edit control on the asked entry is real and refuses, because an editable
 * log is a draft.
 *
 * Nothing here is a reading from the pattern's sources, which describe a
 * Tesla, a Tempe crash and a UK accounting system rather than a warehouse:
 * the robot, the speeds, the clock and the version string are written for
 * this page. What is taken from them is the shape of the record (an actor,
 * a timestamp and a software version per entry, which is what UN R157
 * requires of an ALKS data storage system), held where the party to a
 * dispute cannot revise it.
 */

type ActorId = "operator" | "fleet" | "robot";

const SOFTWARE = "sw 4.21.3";

/** In the order they happened. Each starts from the one before. */
const LOG: { id: ActorId; time: string; logged: string; from: number; to: number }[] = [
  { id: "operator", time: "09:14", logged: "Operator", from: 8, to: 10 },
  { id: "fleet", time: "09:17", logged: "Remote: fleet team", from: 10, to: 12 },
  { id: "robot", time: "09:21", logged: "Robot: auto-adjust", from: 12, to: 9 },
];

const entry = (id: ActorId) => LOG.find((e) => e.id === id)!;
const CURRENT = LOG.at(-1)!.to;

const NO_RECORD = "No record of who. It's your word against the system.";
const NO_EDIT = "Entries can't be changed. Add a correction instead.";

function Without({ asked }: { asked: ActorId }) {
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Max speed</dt>
          <dd>{CURRENT} km/h</dd>
        </div>
        <div>
          <dt>Last changed</dt>
          <dd>2 min ago</dd>
        </div>
        <div>
          <dt>Set to {entry(asked).to} km/h by</dt>
          <dd data-faint="">No record</dd>
        </div>
      </dl>
      <p className="dm-outcome pl-outcome" data-alarm="">
        <b>
          <span aria-hidden="true">⚠ </span>No record of who
        </b>
        {"It's your word against the system."}
        <span>The panel knows what, and when. Not who.</span>
      </p>
    </>
  );
}

function With({
  asked,
  refused,
  onEdit,
}: {
  asked: ActorId;
  refused: boolean;
  onEdit: () => void;
}) {
  const e = entry(asked);
  return (
    <>
      <p className="pl-head">
        <span>Change log</span>
        <span>Append-only</span>
      </p>
      <ol className="pl-log">
        {LOG.map((l) => (
          <li key={l.id} data-asked={l.id === asked ? "" : undefined}>
            <time>{l.time}</time>
            <span>
              {l.logged}
              <small>
                {l.from} → {l.to} km/h · {SOFTWARE}
              </small>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className="dm-key" onClick={onEdit}>
        Edit the {e.time} entry
      </button>
      {refused ? (
        <p className="dm-outcome pl-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>Edit refused
          </b>
          {NO_EDIT}
        </p>
      ) : (
        <p className="dm-outcome pl-outcome">
          <b>
            {e.time} · {e.logged}
          </b>
          Set {e.to} km/h · {SOFTWARE}
          <span>Nobody had to be believed. The record was checkable.</span>
        </p>
      )}
    </>
  );
}

export function ProvenanceLog() {
  const [asked, setAsked] = useState<ActorId>("fleet");
  const [refused, setRefused] = useState(false);
  const [status, setStatus] = useState("");

  const choose = (id: ActorId) => {
    const e = entry(id);
    setAsked(id);
    setRefused(false);
    setStatus(
      `Who set the speed to ${e.to} kilometers per hour? Without the pattern: ${NO_RECORD} ` +
        `With the pattern: ${e.time}, ${e.logged} set ${e.to} kilometers per hour, software ${SOFTWARE}.`,
    );
  };

  const edit = () => {
    setRefused(true);
    setStatus(NO_EDIT);
  };

  return (
    <>
      <DemoFrame
        label="Provenance Log demo"
        control={
          <DemoSegmented<ActorId>
            label="Who set the speed to"
            value={asked}
            onChange={choose}
            options={LOG.map((l) => ({ value: l.id, label: `${l.to} km/h` }))}
          />
        }
        craft="Warehouse robot · three changes since 09:00"
        without={<Without asked={asked} />}
        withPattern={<With asked={asked} refused={refused} onEdit={edit} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
