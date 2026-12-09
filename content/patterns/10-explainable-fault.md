---
number: 10
name: "Explainable Fault"
intent: "When something goes wrong, the system names the actual fault in the operator's terms and points to what to do about it."
# The index card's line (redesign-handoff.md §2). Drafted on the redesign
# canvas, 2026-11-05 — not yet reviewed.
cardIntent: "The system names the actual fault in the operator's terms and points at what to do."

moment: failure
trustJobs: [know, recover]
risk: critical
reversibility: irreversible
autonomy: [1, 4]
domains: [drone, aviation]

status: reviewed
updated: "2026-12-09"

steps:
  - title: "Fault occurs"
    detail: "A sensor, link or subsystem fails"
  - title: "Diagnose it"
    detail: "Find the cause behind the symptoms"
  - title: "Name it in the operator's terms"
    detail: "The condition, not an error code"
    key: true
  - title: "Point at the response"
    detail: "The procedure that goes with it"
  - title: "Record it"
    detail: "So maintenance inherits the diagnosis"

# The mechanism's real shape (lib/diagram.ts). It replaces the row of
# steps on the page, notes included; `steps` above is no longer shown here.
diagram:
  elements:
    - { type: event, id: "01", title: "Fault occurs", note: "A sensor, link or subsystem fails" }
    - { type: box, id: "02", title: "Diagnose it" }
    - type: group
      items:
        - { id: "03", title: "Name it in the operator's terms", key: true }
        - { id: "04", title: "Point at the response" }
    - { type: box, id: "05", title: "Record it" }

antiPattern: "Symptoms Without a Cause"

interface:
  component: explainable-fault

# Shown above the demo. This one stages a real accident with invented
# readouts, so it says so rather than leaving the reader to assume the lines
# are from the recorder.
demoNote: "Simplified illustration, not real ground station data."

cautionaryTale:
  title: "CBP Predator B drone"
  date: "April 25, 2006"
  place: "Nogales, Arizona"
  story: >-
    On 25 April 2006 a Predator B flown for U.S. Customs and Border
    Protection crashed in Arizona, within 100 yards of a house.

    The pilot was flying from a ground control station with two
    near-identical consoles. His console locked up. The station's consoles
    had locked up nine times in the previous three months, twice that
    morning before takeoff. He switched control to the second console
    without working through the lockup checklist, which has the pilot match
    the levers on the two consoles before transferring. The levers look
    alike and do different things depending on which console holds control.
    On the second console the lever sat in the position that locks the
    camera iris. On transfer, that position became fuel cutoff. The engine
    stopped.

    What followed was recoverable. The second console was working, and had
    the pilot diagnosed the engine failure quickly he should have been able
    to restart it. He could not diagnose it. The console he had moved to
    does not normally show flight graphics, so his heads-up display was
    blank. Engine data and fault annunciations sat on the heads-down display
    among a large amount of information, including several highlighted
    warnings that were not prioritised. One tone served every fault
    condition. And the system does not diagnose a lockup at all: no message,
    no cause, no extent.

    He knew the aircraft was not holding altitude. He did not know why.
    Running on battery, it shed its satellite link and its transponder, air
    traffic control lost it, and it glided below protected airspace and
    crashed.
  sourceId: ntsb-a-07-70

# Evidence labels for the opening story, the anti-pattern and the demo,
# which have no lead-in of their own to carry one.
evidence:
  tale: observed
  antiPattern: speculative
  demo: cited

therefore: >-
  Name the fault itself, not just its symptoms, and record it so it reaches
  the people who can fix it.

without:
  steps: ["Fault occurs", "Symptoms only", "Wrong diagnosis"]
  caption: "The system reports what is happening and not what is wrong. Faults arrive as readings and undifferentiated warnings, one tone for all of them, with nothing naming the condition or ranking it against the others. Where the fault is in the control system itself, nothing is reported at all. The operator is handed a diagnosis task at the moment they have least time to do it."

with:
  steps: ["Fault occurs", "Cause named", "Response to hand", "Fault recorded"]
  caption: "The alert names the condition in terms the operator recognizes and carries the procedure with it, so the diagnosis isn't left to inference. Because the fault has a name, it's logged and reaches maintenance before the next flight."

related:
  - slug: graceful-degradation
    type: complements
    note: "Degradation is the step down; this is the part that says which fault caused it. A fallback nobody can name is hard to work with."
  - slug: learning-loop
    type: complements
    note: "An unnamed fault cannot feed back. Without the alert, the JT610 crew could not document the faulty sensor, so it was not available to help maintenance. JT610 is now an In the field entry on this page rather than its opening."

openQuestions:
  - "How specific should the named cause be when the system can't tell which of several faults it's seeing? Naming the wrong cause confidently is worse than showing the symptoms, and the honest middle ground, a short list of candidates, is harder to act on under time pressure."

sources:
  - id: ntsb-a-07-70
    title: "Safety Recommendation A-07-70 through -86 (to U.S. Customs and Border Protection)"
    author: "National Transportation Safety Board"
    year: 2007
    url: "https://www.ntsb.gov/safety/safety-recs/RecLetters/A07_70_86.pdf"
    type: incident-report
    note: "Observed. Letter dated 24 October 2007, from the NTSB's investigation of the 25 April 2006 Predator B accident near Nogales; read in full. The crash site within 100 yards of a house (p. 2). The two nearly identical consoles, and the condition lever that locks the camera iris on PPO-2 and closes the fuel valve once PPO-2 has control (pp. 2–3). The lockup checklist, the transfer without it, and the fuel shutoff commanded on transfer (p. 4). The blank heads-up display, the unprioritised warnings on the heads-down display, the single tone for all fault conditions, the restart that a quick diagnosis should have allowed, and the system's failure to diagnose a lockup (pp. 4–5). The lost-link profile ending in a crash along the route (pp. 5–6). Battery power, the shed satellite link and transponder, and the descent below the TFR (pp. 6–7). Nine lockups in three months, two that day, power cycling, no traced source, and no logged corrective action (p. 9). Recommendations A-07-71 and -72 (p. 13). The accident brief, CHI06MA121, is a separate document and has not been read."
  - id: ntsb-a-07-65
    title: "Safety Recommendation A-07-65 through -69 (to the Federal Aviation Administration)"
    author: "National Transportation Safety Board"
    year: 2007
    url: "https://www.ntsb.gov/safety/safety-recs/RecLetters/A07_65_69.pdf"
    type: incident-report
    note: "Read in full. The companion letter to the FAA from the same investigation, dated 24 October 2007: transponder power on the emergency or battery bus, recorded communications, operational reviews with air traffic control, emergency procedures for unmanned aircraft, and safety data analysis (A-07-65 to -69). No claim on this page rests on it."
  - id: airlineratings-knkt
    title: "Lion Air MAX report finds Boeing, airline, pilots contributed to tragedy"
    author: "AirlineRatings"
    year: 2019
    url: "https://www.airlineratings.com/articles/lion-air-max-report-finds-boeing-airline-pilots-contributed-tragedy"
    type: article
    note: "Secondary reporting on the KNKT final report. The source for the miscalibrated angle-of-attack sensor, the inoperative AOA DISAGREE alert, and the finding that without the alert the sensor could not be documented by the crew and so never reached maintenance."
  - id: leeham-jt610
    title: "Bjorn's Corner: Analysing the Lion Air JT610 crash, Part 3"
    author: "Leeham News"
    year: 2019
    url: "https://leehamnews.com/2019/11/15/bjorns-corner-analysing-the-lion-air-jt610-crash-part-3/"
    type: article
    note: "Secondary. The symptoms the crew actually saw — stick shaker at rotation, IAS DISAGREE and ALT DISAGREE on the captain's display — and the previous flight's captain logging the trim behaviour as “Speed Trim trimmed in the wrong direction”. Also records that MCAS was built on the speed trim system and behaved like it."
  - id: mit-16422
    title: "16.422 Human Supervisory Control of Automated Systems — alerting systems"
    author: "MIT OpenCourseWare"
    year: 2004
    url: "https://ocw.mit.edu/courses/16-422-human-supervisory-control-of-automated-systems-spring-2004/8d934ba66f80b2ca1f6f82cb0ee3e4bf_040804alertsys_1.pdf"
    type: talk
    note: "Observed. Course material on the 777 EICAS: alerts are defined as operational or system conditions, a checklist icon appears beside a message whenever an electronic checklist needs completing and clears when it is done, and pressing CHKL brings up the right non-normal checklist rather than leaving the crew to find it."
  - id: amershi-2019
    title: "Guidelines for Human-AI Interaction"
    author: "Saleema Amershi et al."
    year: 2019
    url: "https://www.microsoft.com/research/blog/guidelines-for-human-ai-interaction-design/"
    type: paper
    note: "CHI 2019. Guideline 11 is “Make clear why the system did what it did” — “Enable the user to access an explanation of why the AI system behaved as it did.” The same requirement stated for software."
  - id: pair-guidebook
    title: "People + AI Guidebook — Errors + Graceful Failure"
    author: "Google PAIR"
    url: "https://pair.withgoogle.com/chapter/errors-failing/"
    type: article
    note: "“Don't miss an opportunity to explain your AI system.” The chapter treats an unexplained action as itself a kind of error — the system is “working as intended,” but the actions “aren't well-explained” — and asks products to “explain why a certain result couldn't be given and provide alternative paths forward”. It also names the cost of ungrouped symptoms: “Signal crashes increase the user's mental load because the user has to parse multiple information sources to figure out what happened, and what action they need to take.”"
---

## Design considerations

- **Speculative.** **Name the condition, not the code.** The operator should recognize what failed without looking anything up.
- **Speculative.** **Group symptoms under their cause.** A stick shaker, two disagree alerts and moving trim are one fault, not four. **Observed.** Leaving them ungrouped makes the operator "parse multiple information sources to figure out what happened, and what action they need to take".[cite:pair-guidebook] **Speculative.** That is [Alert Triage](/patterns/alert-triage)'s problem, met here from the other side.
- **Speculative.** **Point to the response.** **Illustrative.** On the 777, the message names the condition and an icon beside it shows there's a checklist to run; pressing CHKL brings up that checklist rather than leaving the crew to pick one.[cite:mit-16422]
- **Illustrative.** **Record what you name.** Naming the fault is what makes it reportable, so it reaches maintenance before the next flight.[cite:airlineratings-knkt]
- **Observed.** **Explain what the system did and why.** Stated for software as Amershi's eleventh guideline, "Make clear why the system did what it did", and by PAIR as an error in its own right when a system's actions aren't well explained.[cite:amershi-2019][cite:pair-guidebook]

## In the field

**Illustrative · Aviation.** Lion Air 610. The crew had the stick shaker, disagreeing instruments and runaway trim, but no alert named the faulty sensor behind them.[cite:airlineratings-knkt][cite:leeham-jt610]

**Illustrative · Aviation.** The 777's crew alerting pairs each message with a checklist indicator: the icon sits beside the message while its checklist is outstanding and clears once it is done, so the alert carries its response rather than just its name.[cite:mit-16422]

## Notes

Symptoms are not a diagnosis. That's why the last step of this pattern is recording rather than displaying: naming the condition is what makes it travel, from the crew to maintenance to the next flight.
