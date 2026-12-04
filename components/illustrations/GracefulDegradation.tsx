"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Graceful Degradation, ported from calibrate-demos.zip
 * (demos/graceful-degradation.html).
 *
 * One shared control picks the fault. The ladder is drawn on both sides,
 * because the capability really did drop either way. On the left the
 * marker stays on Full while the fault row says the sensor is gone. On the
 * right the marker moves, and each fault lands on a different rung. The
 * copy is the zip's, unchanged.
 */

type FaultId = "gps" | "camera" | "battery";
type RungId = "full" | "reduced" | "land" | "stop";

const RUNGS: { id: RungId; name: string; note: string }[] = [
  { id: "full", name: "Full", note: "All systems nominal" },
  { id: "reduced", name: "Reduced", note: "Degraded, still flying" },
  { id: "land", name: "Land in place", note: "Descend where it is" },
  { id: "stop", name: "Stop", note: "Power down" },
];

const FAULT: Record<FaultId, { label: string; rung: RungId; home: string; b: string; s: string }> = {
  gps: {
    label: "GPS lost",
    rung: "land",
    home: "No",
    b: "Stepped down to land in place",
    s: "Altitude and attitude hold. No navigation, no return to base.",
  },
  camera: {
    label: "Camera blocked",
    rung: "reduced",
    home: "Yes, at reduced speed",
    b: "Stepped down to reduced",
    s: "Navigation and return hold. No obstacle avoidance, so speed is capped.",
  },
  battery: {
    label: "Battery critical",
    rung: "stop",
    home: "No",
    b: "Stepped down to stop",
    s: "Descending now. Nothing else is available.",
  },
};

const on = (flag: boolean) => (flag ? "" : undefined);

function Ladder({ at, alarm }: { at: RungId; alarm: boolean }) {
  return (
    <ul className="gd-ladder">
      {RUNGS.map((r) => {
        const here = r.id === at;
        return (
          <li key={r.id} data-at={on(here)} data-alarm={on(here && alarm)}>
            {r.name}
            {here && <em>{r.note}</em>}
          </li>
        );
      })}
    </ul>
  );
}

function Without({ fault }: { fault: FaultId }) {
  return (
    <>
      <Ladder at="full" alarm={false} />
      <dl className="dm-cond">
        <div>
          <dt>Fault</dt>
          <dd data-alarm="">{FAULT[fault].label}</dd>
        </div>
        <div>
          <dt>Can fly home</dt>
          <dd data-faint="">Not shown</dd>
        </div>
      </dl>
      <p className="dm-outcome gd-outcome" data-quiet="">
        <b>Mode auto</b>
        <span>En route.</span>
      </p>
    </>
  );
}

function With({ fault }: { fault: FaultId }) {
  const f = FAULT[fault];
  const alarm = f.rung !== "reduced";
  return (
    <>
      <Ladder at={f.rung} alarm={alarm} />
      <dl className="dm-cond">
        <div>
          <dt>Fault</dt>
          <dd data-alarm="">{f.label}</dd>
        </div>
        <div>
          <dt>Can fly home</dt>
          <dd data-alarm={on(f.home === "No")}>{f.home}</dd>
        </div>
      </dl>
      <p className="dm-outcome gd-outcome" data-alarm={on(alarm)}>
        <b>{f.b}</b>
        <span>{f.s}</span>
      </p>
    </>
  );
}

export function GracefulDegradation() {
  const [fault, setFault] = useState<FaultId>("gps");
  const [status, setStatus] = useState("");

  const choose = (next: FaultId) => {
    setFault(next);
    const f = FAULT[next];
    setStatus(
      `${f.label}. Without the pattern: mode auto, still on Full, en route. ` +
        `With the pattern: ${f.b}. ${f.s} Can fly home: ${f.home}.`,
    );
  };

  return (
    <>
      <DemoFrame
        label="Graceful Degradation demo"
        control={
          <DemoSegmented<FaultId>
            label="Fault"
            value={fault}
            onChange={choose}
            options={[
              { value: "gps", label: "GPS lost" },
              { value: "camera", label: "Camera blocked" },
              { value: "battery", label: "Battery critical" },
            ]}
          />
        }
        craft="Delivery drone 04 · en route"
        without={<Without fault={fault} />}
        withPattern={<With fault={fault} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
