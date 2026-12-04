"use client";

import { useState } from "react";

import { DemoFrame, DemoSegmented } from "../demo/DemoFrame";

/**
 * The Glass Box, ported from glass-box.html (shell v0.7).
 *
 * An autonomous truck in bay 7 proposes a lift; the operator accepts it or
 * doesn't. The shared control is what is actually in the bay. Both objects
 * sit on a 1200 × 800 footprint, which is what makes the truck's criteria
 * broad enough to swallow the second one, and the cage's tag does not
 * answer, as the Tornado's IFF did not.
 *
 * The readings are the same rows on both sides, because the truck's sensors
 * returned the same readings either way. Only what it says about them
 * differs. On the left the recommendation stands alone and one button can
 * only agree. On the right it comes with its reasons, few and checkable, and
 * two buttons: the pattern is agree, question or override. The last reason
 * is the one that would have saved the Tornado, so it is drawn in the alarm
 * colour.
 *
 * The copy is the HTML's, unchanged.
 */

type ObjId = "pallet" | "cage";
type Side = "without" | "with";
type Call = "accept" | "override" | null;

const OBJ: Record<
  ObjId,
  {
    name: string;
    fp: string;
    tag: string;
    ok: boolean;
    why: [string, boolean][];
    accept: [string, string];
    over: [string, string];
  }
> = {
  pallet: {
    name: "Pallet",
    fp: "1200 × 800",
    tag: "PLT-4471",
    ok: true,
    why: [
      ["Footprint 1200 × 800 — a euro pallet", false],
      ["Tag PLT-4471 answered", false],
      ["Nothing else fits these two readings", false],
    ],
    accept: ["Lifted", "Pallet PLT-4471 moved to staging."],
    over: ["Held", "Nothing moved. The truck logs that you disagreed."],
  },
  cage: {
    name: "Wheeled cage",
    fp: "1200 × 800",
    tag: "None",
    ok: false,
    why: [
      ["Footprint 1200 × 800 — a euro pallet", false],
      ["No tag reply", true],
      ["Also fits: wheeled cage, wrapped crate", true],
    ],
    accept: ["Forks went into a cage", "Nothing in the recommendation said it might not be a pallet."],
    over: ["Held", "Nothing moved. The truck logs that you disagreed, and which reason you disagreed with."],
  },
};

const on = (flag: boolean) => (flag ? "" : undefined);

function Conditions({ obj, flag }: { obj: ObjId; flag: boolean }) {
  const o = OBJ[obj];
  return (
    <dl className="dm-cond">
      <div>
        <dt>Footprint</dt>
        <dd>{o.fp}</dd>
      </div>
      <div>
        <dt>Tag reply</dt>
        <dd data-alarm={on(flag && !o.ok)}>{o.tag}</dd>
      </div>
    </dl>
  );
}

/** What the truck proposes. The same on both sides, whatever is in the bay. */
function Recommendation() {
  return (
    <p className="dm-outcome">
      <b>Pallet</b>
      <span>Lift and move to staging.</span>
    </p>
  );
}

function Result({ obj, call }: { obj: ObjId; call: Call }) {
  if (!call) {
    return (
      <p className="dm-outcome" data-quiet="">
        <b>Awaiting your call</b>
      </p>
    );
  }
  const o = OBJ[obj];
  const [head, body] = call === "accept" ? o.accept : o.over;
  const alarm = call === "accept" && !o.ok;
  return (
    <p className="dm-outcome" data-alarm={on(alarm)}>
      <b>
        {alarm && <span aria-hidden="true">⚠ </span>}
        {head}
      </b>
      <span>{body}</span>
    </p>
  );
}

function Without({ obj, call, onCall }: { obj: ObjId; call: Call; onCall: (c: Call) => void }) {
  return (
    <>
      <Conditions obj={obj} flag={false} />
      <Recommendation />
      <button type="button" className="dm-key" disabled={call !== null} onClick={() => onCall("accept")}>
        Accept
      </button>
      <Result obj={obj} call={call} />
    </>
  );
}

function With({ obj, call, onCall }: { obj: ObjId; call: Call; onCall: (c: Call) => void }) {
  return (
    <>
      <Conditions obj={obj} flag />
      <Recommendation />
      <ul className="gb-why" aria-label="Reasons">
        {OBJ[obj].why.map(([text, alarm]) => (
          <li key={text} data-alarm={on(alarm)}>
            {text}
          </li>
        ))}
      </ul>
      <div className="gb-acts">
        <button type="button" className="dm-key" disabled={call !== null} onClick={() => onCall("accept")}>
          Accept
        </button>
        <button type="button" className="dm-key" disabled={call !== null} onClick={() => onCall("override")}>
          Override
        </button>
      </div>
      <Result obj={obj} call={call} />
    </>
  );
}

export function GlassBox() {
  const [obj, setObj] = useState<ObjId>("pallet");
  const [calls, setCalls] = useState<Record<Side, Call>>({ without: null, with: null });
  const [status, setStatus] = useState("");

  const choose = (next: ObjId) => {
    setObj(next);
    setCalls({ without: null, with: null });
    setStatus(`${OBJ[next].name} in bay 7.`);
  };

  const decide = (side: Side) => (call: Call) => {
    if (!call) return;
    setCalls((c) => ({ ...c, [side]: call }));
    const [head, body] = call === "accept" ? OBJ[obj].accept : OBJ[obj].over;
    setStatus(`${side === "without" ? "Without" : "With"} the pattern: ${head}. ${body}`);
  };

  return (
    <>
      <DemoFrame
        label="The Glass Box demo"
        control={
          <DemoSegmented<ObjId>
            label="In bay 7"
            value={obj}
            onChange={choose}
            options={[
              { value: "pallet", label: "Pallet" },
              { value: "cage", label: "Wheeled cage" },
            ]}
          />
        }
        craft="Autonomous truck, bay 7. It proposes a lift; you accept it or you don't."
        without={<Without obj={obj} call={calls.without} onCall={decide("without")} />}
        withPattern={<With obj={obj} call={calls.with} onCall={decide("with")} />}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
