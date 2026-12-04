"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * Capability Disclosure, ported from calibrate-demos.zip
 * (demos/capability-disclosure.html).
 *
 * One shared control picks the road. The condition rows read the same on
 * both sides on purpose: the car knew the road either way. Only the
 * response differs. On the left, Autosteer engages anywhere. On the right
 * it engages only inside its limits, and names what is missing.
 *
 * US-27A is the road in the Williston report. I-75 is a limited-access
 * highway written in for the contrast. The copy is the zip's, unchanged.
 */

type RoadId = "us27a" | "i75";

const ROAD: Record<RoadId, { ok: boolean; cls: string; cross: string; why: string }> = {
  us27a: { ok: false, cls: "Divided arterial", cross: "Present", why: "This road has cross traffic." },
  i75: { ok: true, cls: "Limited access", cross: "None", why: "" },
};

function Conditions({ road, flag }: { road: RoadId; flag: boolean }) {
  const r = ROAD[road];
  return (
    <dl className="dm-cond">
      <div>
        <dt>Road class</dt>
        <dd>{r.cls}</dd>
      </div>
      <div>
        <dt>Cross traffic</dt>
        <dd data-alarm={flag && !r.ok ? "" : undefined}>{r.cross}</dd>
      </div>
    </dl>
  );
}

function Without({ road, engaged, onEngage }: { road: RoadId; engaged: boolean; onEngage: () => void }) {
  return (
    <>
      <Conditions road={road} flag={false} />
      <button type="button" className="dm-key" disabled={engaged} onClick={onEngage}>
        Engage autosteer
      </button>
      <p className="dm-outcome" data-quiet="">
        <b>{engaged ? "Autosteer engaged" : "Autosteer off"}</b>
      </p>
    </>
  );
}

function With({ road, engaged, onEngage }: { road: RoadId; engaged: boolean; onEngage: () => void }) {
  const r = ROAD[road];
  return (
    <>
      <Conditions road={road} flag />
      <button type="button" className="dm-key" disabled={!r.ok || engaged} onClick={onEngage}>
        Engage autosteer
      </button>
      {r.ok ? (
        <p className="dm-outcome">
          <b>{engaged ? "Autosteer engaged" : "Autosteer available"}</b>
          Conditions met on this road.
        </p>
      ) : (
        <p className="dm-outcome" data-alarm="">
          <b>Autosteer unavailable</b>
          {r.why}
          <span>Available on limited-access highways.</span>
        </p>
      )}
    </>
  );
}

export function CapabilityDisclosure() {
  const [road, setRoad] = useState<RoadId>("us27a");
  const [engaged, setEngaged] = useState(true);
  const [status, setStatus] = useState("");

  const choose = (next: RoadId) => {
    setRoad(next);
    setEngaged(true);
    const r = ROAD[next];
    setStatus(
      `${next === "us27a" ? "US-27A" : "I-75"}. Without the pattern: autosteer engaged. ` +
        (r.ok
          ? "With the pattern: autosteer engaged, conditions met on this road."
          : `With the pattern: autosteer unavailable. ${r.why} Available on limited-access highways.`),
    );
  };

  return (
    <>
      <DemoFrame
        label="Capability Disclosure demo"
        control={
          <DemoSegmented<RoadId>
            label="Road"
            value={road}
            onChange={choose}
            options={[
              { value: "us27a", label: "US-27A" },
              { value: "i75", label: "I-75" },
            ]}
          />
        }
        without={<Without road={road} engaged={engaged} onEngage={() => setEngaged(true)} />}
        withPattern={<With road={road} engaged={engaged} onEngage={() => setEngaged(true)} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
