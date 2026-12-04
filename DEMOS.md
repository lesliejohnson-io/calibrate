# Pattern demos

Every pattern page carries an interactive without / with demo in place of the
old static diagram. This file is where each pattern's demo concept is written
down before it is built.

A demo is wired to a pattern by `interface.component` in its frontmatter, and
the component name has to be in `INTERFACE_COMPONENTS` in `lib/schema.ts` or
the build fails. A pattern with no demo yet carries
`Needs demo (see DEMOS.md)` in its `review:` list.

## What a demo has to do

- **Be the control, not a picture of one.** The reader operates it. There is
  no caption saying so — the demo has to read as operable on sight, and a
  line of text promising that it is would be covering for a demo that
  doesn't.
- **Show the anti-pattern honestly.** The Without side is a real interaction
  that really goes wrong, not a disabled mock-up. Even a button that just
  fires is worth wiring up: how little it asks of the reader is the
  demonstration, and it only lands if their own tap is what does it.
- **Never invent data.** No real map, telemetry, product or place. Numbers
  that appear must come from the pattern's own sources, in the units those
  sources use.
- **Work from the keyboard**, including arrow-key choices, and move focus to
  whatever replaces a control it removes.
- **Respect `prefers-reduced-motion`.** Drop the animation, keep the outcome:
  the information is the end state, not the movement.
- **Never rely on colour alone.** A fault state carries a shape or a word as
  well — the ⚠ and "Off the approach", not just red.
- **Announce results** through a `role="status"` line, and offer a reset.

## Staging the incident, or inventing a scene

Decided 2026-11-22, for demos built from here on. The ones already built
predate it and have not been audited against it.

**A demo follows its page's cautionary tale by default.** The reader meets the
failure in the machine the story is about, and then meets the same moment on a
display that would have caught it. That is the page's whole argument, made
under their hands instead of in prose, and it is worth more than a tidier
scene: a reader who has just set the wrong value themselves does not need the
anti-pattern explained to them.

Three things override the default. Any one of them is enough.

1. **The reader would have to perform the harm.** Appropriate Friction does not
   stage Therac-25, because the demonstration would be a reader administering a
   radiation overdose. A demo may put someone in the position the operator was
   in; it may not make them the instrument.
2. **Another pattern already stages that incident.** Shared Mental Model opens
   on Asiana 214 and flies it; a second demo of the same cockpit teaches the
   reader that two patterns are one pattern.
3. **The source has no operable surface in it.** Where a report describes an
   outcome but not the controls, staging it means inventing the readings and
   presenting them as the accident, which is worse than a scene that is plainly
   not it.

Where the default is overridden, the demo **invents outright** rather than
half-staging: a different machine, a different domain, nothing a reader could
mistake for the record. It carries `demoNote: "Simplified illustration."`, and
the pattern's `review:` list says what it departed from and why, so the
decision is on the page rather than only in this file.

What never changes is the behaviour. An invented scene still has to fail in
the way the source says the real machine failed; what is invented is the
setting, never the shape of the failure.

## Built

Every demo is built on the **paired shell**: one shared control above two
panels, Without and With, on black glass. The frame is
`components/demo/DemoFrame.tsx` and its styles are `app/demo-shell.css`, where
each demo keeps its own rules under its own heading. Eight came from
`calibrate-demos.zip`; the other eight were printed displays and were rebuilt
on the shell on 2026-12-04, keeping their scenes and wording. The Glass Box
was rebuilt from `glass-box.html` instead, which changed its scene.

A paired demo opens on its end state, so a reader who never clicks still sees
the comparison. The control sets the situation once and both panels answer
it; a key inside a panel is the reader's own act on that side. Every colour
comes from a `--dm-` token.

Most carry no "not real data" disclaimer. The demos stage real accidents, so
the standing rule above — never invent data, and take every figure from the
pattern's own sources in the units those sources use — is what keeps them
honest, rather than a line of small print underneath.

The exception is a demo a reader could take for a record of what happened.
Four carry a note. Explainable Fault and Return of Control both stage real
accidents with readouts written for the page, so both say "Simplified
illustration, not real flight data." The Glass Box and The Handoff invent
their scenes outright — a warehouse truck, a motorway lane closure — and say
the shorter "Simplified illustration." A demo opts in with `demoNote` in its
pattern's frontmatter; the field is deliberately per-pattern, because a
disclaimer on every demo is small print nobody reads.

Where exactly the line falls is not settled. Appropriate Friction invents its
scene as plainly as The Glass Box does — a drone, a zone B, an altitude, none
of them in the Therac-25 investigation — and carries no note, on the grounds
that nobody could mistake it for the accident. The same argument covers a
warehouse truck standing in for a missile battery. Decide the rule once and apply it
to both.

### 06 Intent Preview — `flight-computer`

A printed display. The reader types `R` and presses Enter.

- **Without:** prints `MATCH FOUND ROMEO`, `DIST 132 MI`, `EXECUTING`,
  `TURNING`, and then the active route the crew was flying is struck out and
  `── route cleared ──` prints. Nothing was confirmed, and there was no moment
  in which it could have been.
- **With:** the same entry prints `2 MATCHES — CHOOSE ONE` and both of them —
  ROZO on the approach, ROMEO off it and flagged with ⚠ and the words "Off
  approach". Choosing one draws the route it would fly in a dashed box
  labelled "Proposed · not active". Nothing turns until Approve. Approving
  ROMEO still flies to ROMEO: a preview is not a veto.

The distance is 132 **statute** miles, per the Flight Safety Foundation's
figure of 212 km. Earlier drafts said "132 nm", which is wrong — see the
pattern's `review:` list.

### 10 Explainable Fault — `explainable-fault`

Ground control station, console 2. Both panels show the same three true
readings: altitude falling, airspeed falling, engine —. The shared control is
the reader's guess at the cause: Fuel, Data link, Engine or Generator.

- **Without:** the cause row reads "Not given", and every guess gets the same
  verdict: "You're guessing. So was the pilot." Fuel is listed first because
  it is the right answer and still unreachable from this screen.
- **With:** the cause row reads `Engine fuel cutoff`, and the outcome names the
  lever and the action: "Condition lever on this console is at CUTOFF. Move to
  RUN." then "Logged · sent to maintenance". It is the same whatever the
  guess, which is the point.

The control is a guess rather than the lever itself on purpose: moving the
lever to cutoff is the accident, and a demo may put a reader in the
operator's position but not make them the instrument.

Nothing is added to what the station knew: the lever position was already
readable by the machine. The readouts are written for the page and the
accident is real, so it carries
`demoNote: "Simplified illustration, not real ground station data."`

### 05 Shared Mental Model — `autothrottle`

Asiana Airlines Flight 214 as a thing you fly. The reader is given a job —
hold the dot on the line with the arrow keys — and the airspeed is left to the
autothrottle, as the crew left it. Four seconds in, the autothrottle stops
managing speed and the airspeed falls 2 kt/s from 137.

- **Without:** the mode label changes `SPD` → `HOLD` in the same color as every
  other label. Nothing else, until a `⚠ LOW AIRSPEED` warning at 112 kt.
- **With:** the label becomes `AUTOTHROTTLE HOLD: not managing speed`,
  emphasized once rather than looping, and the speed turns amber with a ▼ and
  the word "falling" the moment it drops below target.

"Add power" ends the run with the speed it was caught at; at 110 kt it ends
with "You noticed too late." Mode changes are announced via `aria-live` only
on the With side — the Without side's silence is the anti-pattern — but the
result is announced on both.

### 15 Stop Anywhere — `stop-anywhere`

A warehouse robot crossing aisle 4. The shared control is the stop itself:
"Stop (operator)" or "Stop (someone nearby)", in the rig's phosphor like
every other demo's control. The printed version drew both red on yellow, after
the pattern's first design consideration; that was dropped on 2026-12-04 by
your call, so the demo no longer shows the colours the pattern asks for.

- **Without:** the operator's stop is a pause. The robot resumes on its own,
  "Resuming: completing safe-park maneuver", and `⚠ Stop unavailable during
  maneuver`. The bystander's stop is wired to nothing: `⚠ No external stop.
  The robot keeps moving.`
- **With:** either stop halts it at once: "Stopped. Holding until released.
  Safe-park maneuver · suspended." Moving again takes a two-second hold on
  "Release (hold 2s)", built on the same hold as Appropriate Friction's. Letting go early cancels. The hold is
  timed by the clock, and works from a pointer or by holding Enter or Space.

No figure here comes from the pattern's sources, none of which describe a
robot: the aisle, the robot and the timings are invented. What is taken from
them is the behaviour, a machine that treats its own stop as a pause and
completes a planned maneuver anyway, and a stop that latches until an
intentional human action releases it.

### 04 Appropriate Friction — `drone-release`

The same payload release on both sides, in the same green on black as the
printed displays. Both sides are playable, and both end with the payload over
zone B — what differs is what it cost to get there.

- **Without:** one tap, click or Enter on "Release payload" and it is gone.
  No confirmation, nothing named beyond the menu item. The panel prints
  `Payload released over zone B.`, the Payload cell goes Armed → Released, and
  the control is dead until Reset. The hint underneath then reads "One tap. No
  way to undo."
- **With:** the consequence is on the button — "Release payload over zone B" —
  and it takes a two-second hold, with the elapsed time swept behind the
  label. Let go early and nothing happens. The same outcome prints on success.

Both sides announce the outcome through a `role="status"` line, offer a Reset
that returns the panel to Armed, and work from the keyboard: Enter or Space
taps on the Without side, and holding either for two seconds releases on the
With side. Focus moves to Reset once the payload is gone, and back to the
control on Reset.

An earlier version left the Without side inert on the grounds that there is
nothing to demonstrate about a button that just fires. There is: how little it
asks of you is the demonstration, and it only lands if the reader's own tap is
what does it.

No figure here comes from the pattern's sources. The Therac-25 investigation
describes a radiation therapy console, not an aircraft, and staging a real
overdose as something a reader triggers was not the intent — so the drone,
zone B and the 120 m altitude are invented. What is taken from the sources is
the behaviour: an irreversible action one keystroke deep, on a machine whose
pauses the operator had learned to clear.

Nothing in this demo is red. A fault on these displays is brighter green with
more weight and a glyph (`.fc-line.is-fault`); red on yellow is reserved for
the emergency stops in Stop Anywhere.

### 02 The Glass Box — `glass-box`

Ported from `glass-box.html` (shell v0.7), with its copy unchanged. An
autonomous truck in bay 7 proposes a lift, and the operator accepts it or
doesn't. The shared control is what is really in the bay: a pallet, or a
wheeled cage. Both sit on a 1200 × 800 footprint, which is what lets the
truck's criteria swallow the cage, and the cage's tag does not answer, as the
Tornado's IFF did not.

- **Without:** the readings, the recommendation ("Pallet · Lift and move to
  staging") and one Accept key. With the cage, accepting prints "Forks went
  into a cage. Nothing in the recommendation said it might not be a pallet."
- **With:** the same readings and recommendation, then the reasons, few and
  checkable: the footprint, the tag reply, and what else fits. With the cage,
  "No tag reply" and "Also fits: wheeled cage, wrapped crate" are in the alarm
  colour. Two keys, Accept and Override, because the pattern is agree,
  question or override and one button can only agree. Overriding logs that
  you disagreed, and with the cage, which reason.

The readings are identical on both sides because the truck had them either
way; only what it says about them differs. Nothing here comes from the
pattern's sources beyond the shape of the failure, a confident classification
whose basis the operator cannot inspect. It carries
`demoNote: "Simplified illustration."`

### 01 The Handoff — `handoff`

One shared control: what the driver does when the car hands over, "Takes
the wheel" or "Doesn't respond". Both panels are the same car at 62 mph, about
to stop driving.

- **Without:** two seconds' notice, `Take over now`, and the reason given as
  "Not given". Taking the wheel: "You have control. You don't know why."
  Not responding: "Too late."
- **With:** `Handoff in 15 s`, with why (construction zone ahead, lane closes
  in 400 m), now (62 mph, lane clear) and next (you'll need to merge left).
  Taking the wheel: control moves on your word. Not responding: "No
  response. Slowing to a stop on the shoulder."

The printed version ran both countdowns in real time. Here the notice is a
reading on each panel, which keeps the comparison, two seconds against
fifteen, without making the reader race a clock to see it.

No figure here comes from the pattern's source, which describes a 2018 crash
in Tempe rather than a motorway lane closure: the speed, the construction zone
and both notice times are written for this page. What is taken from the
source is the shape of the failure, a design that depends on a person taking
over with nothing useful reaching them first. It carries
`demoNote: "Simplified illustration."`

### 12 Return of Control — `return-of-control`

A driverless forklift working aisle 4. The shared control is the person:
"Step into the aisle" or "Step out". Both forklifts stop when someone steps
in.

- **Without:** stepping out, it moves off by itself: `⚠ Moving again ·
  nobody asked. nobody checked.` Clearing its sensors was all the permission
  it needed.
- **With:** stepping in, `⚠ Hold · person in path`. Stepping out, "Path clear ·
  resume at the vehicle", and it stays held. A Resume key is present
  throughout and unavailable while anyone is in the path; pressing it once the
  path is clear resumes at your request.

The printed version drew the aisle in characters and moved the forklift along
it. Here the forklift's state is a reading, which keeps the comparison
without an animation to follow.

No figure here comes from the pattern's source, which describes a water
bottling plant rather than this aisle: the slot and the wording are written
for this page. What is taken from it is the shape of the failure, a machine
that treats a stop as a pause and starts again on its own once its sensors
clear. It carries `demoNote: "Simplified illustration."`

### 13 Operator-to-Operator Handover — `shift-handover`

Two condensate pumps at the moment a day shift hands over to a night shift.
The reader is the incoming operator. The shared control is Pump B, Running or
Tripped; tripped makes starting Pump A the obvious move on both sides.

- **Without:** the handover is a free-text note, "Pump A: maintenance today.
  All good otherwise." Every word of it is true. With Pump B tripped, Start
  Pump A is live, and pressing it: "Pump A started. Its safety valve had been
  removed."
- **With:** the same state in fixed fields, `Disabled` first and in the alarm
  colour: "Pump A · safety valve removed · do not start", then In progress and
  Normal. Nothing is handed over until the reader says back what is disabled:
  Pump B is "Not accepted. Read the DISABLED section." Once accepted, Start
  Pump A is present and unavailable, and focus moves to the outcome that
  replaces the say-back.

The say-back is a real gate rather than a checkbox, and the refusal is a
control rather than a sentence, because being unable to press it is the whole
difference from the other side.

Nothing here comes from the pattern's sources, which describe a platform
control room in 1988: the two-pump console, the field names and the wording
are written for this page. What is taken from them is the shape of the
failure, two true facts held apart and a handover that depended on one person
joining them up. It carries `demoNote: "Simplified illustration."`

### 07 Capability Disclosure — `capability-disclosure`

A printed display. A road picker with two options and an "Engage Autosteer"
button.

- **Without:** on either road, Engage prints `AUTOSTEER ON` and, under it,
  "See owner's manual for limitations." The road class makes no difference to
  anything, which is the anti-pattern: the limit is written down in the one
  place that cannot stop it.
- **With:** on US-27A the Engage button is present and unavailable, and the
  panel prints "Autosteer unavailable: this road has cross traffic. Available
  on limited-access highways." On I-75 it engages and says which road class it
  is on. Switching back to US-27A *while engaged* prints "Leaving supported
  roads. Autosteer ending in 10 seconds, take the wheel", and ten seconds
  later `AUTOSTEER OFF · you have the wheel` — the re-check while running,
  which a start-up gate alone would miss.

US-27A is the road in NTSB/HAR-17/02. I-75 is not named anywhere in that
report; it is a real limited-access highway written in for the contrast, and
the pattern's `review:` list says so. The handback line after the countdown is
also written here, so a countdown the reader starts actually resolves. No
speed, time or sensor reading is invented: the demo turns on road class, which
is what the report says the firmware could determine and placed no restriction
on. It carries `demoNote: "Simplified illustration."`

### 11 Readiness Check — `readiness-check`

A printed display with two things the reader sets — "Hand on wheel" and "Eyes
on: road / phone" — and a Play button. Ten seconds of driving, then a hazard.

- **Without:** the check senses the hand. With a hand on the wheel and eyes on
  the phone it prints `Driver engaged ✓` and keeps saying so, because that is
  all it measured. At ten seconds the hazard arrives — `⚠ Barrier ahead.` —
  and if the eyes are still on the phone it adds "The system thought you were
  engaged. You were looking at your phone."
- **With:** the check watches the eyes, and the four-rung ladder is on screen
  before the lapse, the way the fallback states are in Graceful Degradation.
  Moving the eyes to the phone climbs it one rung every four seconds: "Eyes on
  road, please", then a chime line, then a spoken-prompt line, then
  `⚠ No response. Slowing to a stop.` Looking back at the road at any rung
  abandons the ladder and prints "Thanks. Assistance continuing." — the point
  is to get the driver back, not to win.

The rungs and the ten seconds are paced in real time on both sides, including
under `prefers-reduced-motion`: how long a system waits before insisting is
the content here, and nothing flashes or moves — only the line-by-line
printing is dropped. Nothing in the demo is a reading from NTSB/HAR-20/01: the
toggles, the timings and the rung wording are written for this page. What is
taken from the report is the failure — engagement assessed from steering wheel
torque, no hands detected for the final six seconds, and no alert raised in
the last fifteen minutes. The ladder's shape, ending in a slowdown to a stop,
is Super Cruise's. It carries `demoNote: "Simplified illustration."`

### 08 Provenance Log — `provenance-log`

A warehouse robot's speed setting, changed three times by three parties:
the operator (8 → 10 km/h at 09:14), the remote fleet team (10 → 12 at
09:17) and the robot adjusting itself (12 → 9 at 09:21). The shared control
is the question, "Who set the speed to …", for each value. Each party set a
different value, so every question has one answer.

- **Without:** max speed and "Last changed: 2 min ago", both true and neither
  an answer, whichever value is asked about. "No record of who. It's your
  word against the system."
- **With:** the same changes as an append-only log, with time, actor, old →
  new value and `sw 4.21.3`. The asked entry is outlined and the answer is
  read off it. The Edit key on that entry is wired up and refuses: "Entries
  can't be changed. Add a correction instead."

Nothing here comes from the pattern's sources, which describe a Tesla, a Tempe
crash and a UK accounting system rather than a warehouse: the robot, the
speeds, the clock and the version string are written for this page. What is
taken from them is the shape of the entry (actor, timestamp and software
version, which is what UN R157 paragraph 8.3 requires) and the property that
makes it worth keeping, that the party to a dispute cannot revise it. It
carries `demoNote: "Simplified illustration."`

### 09 Learning Loop — `learning-loop`

A ferry master finds the bow doors open after departure and reports it,
every sailing. The shared control is the sailing, 1 to 4.

- **Without:** the door row reads "No indicator" on every sailing, and each
  report is added to a list as `Request: fit a door indicator on the bridge ·
  Filed`. From the third sailing the panel says what it has been doing:
  "Three reports. Still no indicator. Nobody who could fit one saw them."
- **With:** the report has a status track that moves one stage per sailing:
  ● Received · no blame, then Routed to the fleet's technical team ("3 other
  masters reported this"), then Change made ("Door indicators fitted on the
  bridge"). On sailing 4 the door row reads `● Closed` before departure:
  "Fitted because of your report."

The track carries ● done and ○ pending plus the words, with "done" and
"pending" written out for a screen reader, so a stage never rests on colour
or on position. The printed version had a Report key; here every sailing is
reported, so the comparison is the same report going nowhere or somewhere.

Nothing here comes from the Sheen Report, which describes a ferry rather than
this console: the sailing count, the stages and the "3 other masters" figure
are written for this page. What is taken from it is the shape of the
failure, a report filed in writing with the fix named in it, that stopped at
management. It carries `demoNote: "Simplified illustration."`

### 16 Mode Awareness — `mode-awareness`

An autonomous forklift whose speed window serves two modes: a precision mode
reading in cm/s, for easing the forks into a pallet, and a transit mode
reading in km/h. The reader types a speed — any whole number, 6 is suggested —
and presses Go. The forklift eases in, seats the pallet, and switches itself
to transit. The number in the window has not changed. It now means something
about twenty-eight times larger.

- **Without:** the window sets the digits at three times the height of the
  mode label, with no unit anywhere. The mode change prints as one dim word,
  `TRANSIT`, which is the whole of the annunciation. Pressing Go a second time
  — the natural next move, with the pallet loaded and the drop point ahead —
  prints `MOVING · 6`, then `⚠ 6 km/h` and `you set 6 cm/s`. The mode was on
  the display the entire time.
- **With:** the window carries the mode and the unit at the value's own
  weight, so `PRECISION 6 cm/s` and `TRANSIT 6 km/h` cannot be read as each
  other. The machine's switch prints `⚠ MODE CHANGED`, `PRECISION → TRANSIT`,
  `speed is yours again:` and `6 now means 6 km/h` — the escalation the
  mechanism asks for when a job comes back — and the setting the value was
  entered under stays under the window as `set in precision: 6 cm/s`. Two
  choices follow: keep 6 km/h, or set a transit speed. Keeping still runs at
  6 km/h.

This is deliberately not the `autothrottle` demo. There the failure is missing
a mode change; here the mode change is benign on its own and the harm is in
the value that carried over — a number that reads as correct in the mode it
was not entered for.

**It departs from the default in the section above, and the departure was
decided rather than inherited.** The concept this file held for the pattern
was the A320's own vertical window, with every figure from the BEA report: the
reader is told the briefed descent is 3.3°, types `3.3`, and the Without
window prints `-33` with a small `V/S` beside it. That version follows the
tale, and it also asks a reader to set the descent that killed 87 people. The
forklift was chosen instead, in the knowledge that it gives up the sourced
figures — and it answers the pattern's own open question about machines
without a flight deck's display discipline. The aviation concept is worth
keeping in mind if the rule above is ever revisited.

Nothing in the demo is a reading from the report, which describes an A320's
FCU rather than a forklift: the two modes, the units and the speed are written
for this page, and the speed is the reader's own. Two things are taken from
it. The shape of the failure — one window serving two modes, in formats that
do not tell each other apart — and the proportion: 22.335 describes the
selected value as "beaucoup plus lisible (hauteur triple)" than the mode
indication, so the Without window is set at exactly that ratio and the
anti-pattern does not survive being drawn at any other. It carries
`demoNote: "Simplified illustration."`

The `→` in `PRECISION → TRANSIT` is the third U+2192 inside a printed display
on the site, after Operator-to-Operator Handover and Provenance Log, and
carries the same caveat: `.fc-line` is a fixed monospace stack, so the
character can fall back if a font in it lacks the glyph.

### 14 Alert Triage — `alert-triage`

The first demo on the **paired shell** from `calibrate-demos.zip`: one shared
control above both panels, on black glass with reticle corners, rather than
a printed display per side. The frame is `components/demo/DemoFrame.tsx` and
its styles are `app/demo-shell.css`, everything prefixed `dm-` because the
site already owns `.panel`, `--ink` and `--rule`. Theming is one
`data-theme` attribute on the rig; the zip's Phosphor/Mono switch is not on
the page. `Comparison` gives a paired demo the full width instead of calling
it once per side, and the With caption sits under the frame.

The control is the event: "Stuck relief valve" (one fault, thirty alarms) or
"Low lube oil" (one fault, one alarm).

- **Without:** thirty alarms in arrival order, all in the alarm colour, in a
  scrolling list. The cause is the twelfth line and looks exactly like its
  consequences.
- **With:** the same thirty events, ranked. Act now: the cause, with its
  procedure. Act soon: two. Then "27 consequences of the stuck valve" as a
  disclosure; open it and every one is there with the same time it carries
  on the left. Grouped, not deleted.

Switching to the single alarm makes the panels nearly agree, which is the
point: ranking earns its keep under load.

Times are stamped by arrival position, one per event, shared by both panels.
The zip stamped the cause out of sequence and restarted the clock in the
grouped list; that was fixed in the port. The scrolling lists are focusable
so they scroll from the keyboard, and their scrollbars are drawn in the
panel's own colours. A `role="status"` line restates the panels when the
event changes. There is no reset: the event control is the reset.

The scene is half-staged rather than invented outright, which the section
above rules against, and the pattern's `review:` list says so. It carries
`demoNote: "Simplified illustration, not plant data."`

## To build

Concepts go here as they are decided. Until a pattern has one, its `review:`
list should say so rather than this file carrying a placeholder.

<!-- Paste the demo list here. One heading per pattern, in the shape of the
     built ones above: what the reader does, what the Without side does, what
     the With side does, and any figure that has to come from a source. -->
