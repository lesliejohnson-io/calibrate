"use client";

import { useRef, useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Operator-to-Operator Handover, on the paired shell.
 *
 * A console with two condensate pumps, at the moment the day shift hands
 * over to the night shift. The reader is the incoming operator. The shared
 * control is Pump B: running, or tripped, which makes starting Pump A the
 * obvious move on both sides.
 *
 * On the left the handover is a free-text note, every word of it true, and
 * Start Pump A is live. On the right the same state arrives in fixed fields,
 * DISABLED first, and nothing is handed over until the reader says back what
 * is switched off. The say-back is a real gate: Pump B is not accepted. Once
 * it is accepted, Start Pump A is present and unavailable, because being
 * unable to press it is the whole difference from the other side.
 *
 * Nothing here comes from the pattern's sources, which describe a platform
 * control room in 1988: the two-pump console, the field names and the
 * wording are written for this page. What is taken from them is the shape of
 * the failure, two true facts held apart and a handover that depended on one
 * person joining them up. The pattern's demoNote says so above the demo.
 */

type PumpB = "running" | "tripped";
type Pump = "A" | "B";

const on = (flag: boolean) => (flag ? "" : undefined);

function Without({ pumpB, started, onStart }: { pumpB: PumpB; started: boolean; onStart: () => void }) {
  const tripped = pumpB === "tripped";
  return (
    <>
      <dl className="dm-cond">
        <div>
          <dt>Handover note</dt>
          <dd>Day shift</dd>
        </div>
      </dl>
      <p className="sh-note">
        Pump A: maintenance today.
        <br />
        All good otherwise.
      </p>
      <dl className="dm-cond">
        <div>
          <dt>Pump B</dt>
          <dd data-alarm={on(tripped)}>{tripped ? "Tripped" : "Running"}</dd>
        </div>
      </dl>
      <button type="button" className="dm-key" disabled={!tripped || started} onClick={onStart}>
        Start Pump A
      </button>
      {started ? (
        <p className="dm-outcome sh-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>Pump A started
          </b>
          Its safety valve had been removed.
          <span>Both facts were true and known. Neither of them reached you together.</span>
        </p>
      ) : tripped ? (
        <p className="dm-outcome sh-outcome" data-alarm="">
          <b>
            <span aria-hidden="true">⚠ </span>Pump B tripped
          </b>
          Start Pump A?
          <span>The other pump is down. Starting Pump A is the obvious move.</span>
        </p>
      ) : (
        <p className="dm-outcome sh-outcome" data-quiet="">
          <b>Normal</b>
          <span>The day shift leaves a note. You are the night shift.</span>
        </p>
      )}
    </>
  );
}

function With({
  pumpB,
  accepted,
  refused,
  onSayBack,
  resultRef,
}: {
  pumpB: PumpB;
  accepted: boolean;
  refused: boolean;
  onSayBack: (p: Pump) => void;
  /** Takes focus once the say-back buttons it replaces are gone. */
  resultRef: React.RefObject<HTMLParagraphElement | null>;
}) {
  const tripped = pumpB === "tripped";
  return (
    <>
      <dl className="dm-cond sh-fields">
        <div data-alarm="">
          <dt>Disabled</dt>
          <dd data-alarm="">Pump A · safety valve removed · do not start</dd>
        </div>
        <div>
          <dt>In progress</dt>
          <dd>Pump A valve refit · not begun</dd>
        </div>
        <div>
          <dt>Normal</dt>
          <dd>Pump B · running</dd>
        </div>
      </dl>

      {!accepted ? (
        <>
          <p className="sh-ask" id="sh-sayback">
            Say back what is disabled:
          </p>
          <div className="gb-acts" role="group" aria-labelledby="sh-sayback">
            <button type="button" className="dm-key" onClick={() => onSayBack("A")}>
              Pump A
            </button>
            <button type="button" className="dm-key" onClick={() => onSayBack("B")}>
              Pump B
            </button>
          </div>
          {refused ? (
            <p className="dm-outcome sh-outcome" data-alarm="">
              <b>
                <span aria-hidden="true">⚠ </span>Not accepted
              </b>
              Read the DISABLED section.
            </p>
          ) : (
            <p className="dm-outcome sh-outcome" data-quiet="">
              <b>Handover pending</b>
              <span>Nothing is yours until you say back what is switched off.</span>
            </p>
          )}
        </>
      ) : (
        <>
          <button type="button" className="dm-key" disabled>
            Start Pump A
          </button>
          {tripped ? (
            <p className="dm-outcome sh-outcome" data-alarm="" ref={resultRef} tabIndex={-1}>
              <b>
                <span aria-hidden="true">⚠ </span>Pump B tripped
              </b>
              Pump A disabled: safety valve removed.
              <span>The lock-out came across with the responsibility, so the button was never yours.</span>
            </p>
          ) : (
            <p className="dm-outcome sh-outcome" ref={resultRef} tabIndex={-1}>
              <b>Handover accepted</b>
              day shift → night shift
            </p>
          )}
        </>
      )}
    </>
  );
}

export function ShiftHandover() {
  const [pumpB, setPumpB] = useState<PumpB>("tripped");
  const [started, setStarted] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [refused, setRefused] = useState(false);
  const [status, setStatus] = useState("");
  const resultRef = useRef<HTMLParagraphElement>(null);

  const choose = (p: PumpB) => {
    setPumpB(p);
    setStarted(false);
    setStatus(
      p === "tripped"
        ? "Pump B tripped. Without the pattern: the handover note says Pump A, maintenance today, all good otherwise. Start Pump A?" +
            (accepted ? " With the pattern: Start Pump A is unavailable. Pump A disabled, safety valve removed." : "")
        : "Pump B running.",
    );
  };

  const start = () => {
    setStarted(true);
    setStatus("Without the pattern: Pump A started. Its safety valve had been removed.");
  };

  const sayBack = (p: Pump) => {
    if (p === "B") {
      setRefused(true);
      setStatus("Not accepted. Read the disabled section.");
      return;
    }
    setAccepted(true);
    setRefused(false);
    // The say-back buttons are about to unmount; focus goes to what replaces them.
    requestAnimationFrame(() => resultRef.current?.focus());
    setStatus(
      "Handover accepted, day shift to night shift." +
        (pumpB === "tripped" ? " Pump B tripped. Start Pump A is unavailable: Pump A disabled, safety valve removed." : ""),
    );
  };

  return (
    <>
      <DemoFrame
        label="Operator-to-Operator Handover demo"
        control={
          <DemoSegmented<PumpB>
            label="Pump B"
            value={pumpB}
            onChange={choose}
            options={[
              { value: "running", label: "Running" },
              { value: "tripped", label: "Tripped" },
            ]}
          />
        }
        craft="Condensate pumps · day shift hands over to night shift"
        without={<Without pumpB={pumpB} started={started} onStart={start} />}
        withPattern={
          <With
            pumpB={pumpB}
            accepted={accepted}
            refused={refused}
            onSayBack={sayBack}
            resultRef={resultRef}
          />
        }
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
