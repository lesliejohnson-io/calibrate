---
number: 3
name: "Graceful Degradation"
intent: "When the system can't do what it's supposed to, it steps down to a planned fallback and says plainly what still works."
# The index card's line (redesign-handoff.md §2). Drafted on the redesign
# canvas, 2026-11-05 — not yet reviewed.
cardIntent: "When it can't do its job, the system steps down to a defined fallback and says so."

moment: failure
trustJobs: [recover, know]
risk: critical
reversibility: costly
autonomy: [3, 5]
domains: [maritime, aviation, driving, surgical]

status: reviewed
updated: "2026-12-09"

steps:
  - title: "Full capability"
    detail: "All systems nominal"
  - title: "Fault detected"
    detail: "Sensor, link or model loss"
  - title: "Step down"
    detail: "To the next defined fallback"
    note: "Fallbacks are designed in advance as a ladder: full, then reduced, then minimal-safe, then stop."
    key: true
  - title: "Signal limits"
    detail: "What still works, what doesn't"
  - title: "Restore"
    detail: "Or escalate via a Handoff"
    note: "Restore capability when it comes back, and hand control to the human when it doesn't."

# The mechanism's real shape (lib/diagram.ts). It replaces the row of
# steps on the page, notes included; `steps` above is no longer shown here.
diagram:
  elements:
    - { type: event, id: "01", title: "Full capability", note: "All systems nominal" }
    - { type: box, id: "02", title: "Fault detected" }
    - type: group
      items:
        - { id: "03", title: "Step down", key: true, note: "Fallbacks are designed in advance as a ladder: full, then reduced, then minimal-safe, then stop." }
        - { id: "04", title: "Signal limits" }
    - { type: box, id: "05", title: "Restore", note: "Restore capability when it comes back, and hand control to the human when it doesn't." }

antiPattern: "Silent Step-Down"
# The name's own support, shown under the heading. The description below is
# the library's, and labelled Speculative in `evidence`.
antiPatternNote: "**Observed.** The NTSB describes the result on the Royal Majesty as a single-point, “silent” failure mode.[cite:ntsb-mar-97-01]"

interface:
  component: graceful-degradation

cautionaryTale:
  title: "Royal Majesty cruise ship"
  date: "June 10, 1995"
  place: "Nantucket, Massachusetts"
  story: >-
    On 10 June 1995 the passenger ship Royal Majesty grounded on Rose and
    Crown Shoal with 1,509 people aboard, about 17 miles west of where its
    officers believed it to be.

    About 52 minutes out of St George's, Bermuda, the GPS antenna cable had
    separated enough that the receiver lost satellite data and fell back to
    dead reckoning. It said so. It displayed SOL and DR, sounded a chime of
    under a second, and closed an external alarm contact. The receiver sat
    in the chart room, the characters were smaller than the ordinary status
    text, and no external alarm had been connected to the contact.

    At the console where the officers worked, nothing changed. The display
    went on showing a position in the same form as before. The autopilot was
    not built to read the invalid-data bits the receiver was setting, so it
    kept steering to a position that no longer corrected for wind, current
    or sea.

    For more than 34 hours the ship drifted west of its track. The
    cross-check could not catch it: the autopilot compared the GPS position
    against its own dead-reckoned position, and both were computing from the
    same gyro and speed inputs, so they agreed. The NTSB called the result a
    single-point, "silent" failure mode.
  sourceId: ntsb-mar-97-01

# Evidence labels for the opening story, the anti-pattern and the demo,
# which have no lead-in of their own to carry one.
evidence:
  tale: observed
  antiPattern: speculative

therefore: >-
  When a system loses capability, it steps down to a fallback designed in
  advance, and tells the operator plainly what still works and what doesn't.

without:
  steps: ["Fault occurs", "Silence or alarm flood", "Operator guesses"]
  caption: "A system changes what it is doing and says so somewhere nobody is looking. The step-down is announced on the component that degraded, in a form too small, too brief or too remote to catch, while the display the operator works from carries on unchanged. Everything downstream keeps treating a degraded output as the one it replaced."

with:
  steps: ["Fault occurs", "Calm step-down", "Known limits"]
  caption: "The system names its new state and limits, so the operator adjusts instead of panicking."

related:
  - slug: handoff
    type: precedes
    note: "When the ladder runs out of fallbacks, the system escalates by handing control back."

openQuestions:
  - "How many rungs are too many? Each extra fallback state is one more mode the operator has to recognize, which risks the very confusion Shared Mental Model is about."
  - "Who decides when to step back up? Restoring capability automatically is convenient, but it changes the machine's behavior under the operator's hands."

sources:
  - id: ntsb-a-07-70
    title: "Safety Recommendation A-07-70 through -86 (to U.S. Customs and Border Protection)"
    author: "National Transportation Safety Board"
    year: 2007
    url: "https://www.ntsb.gov/safety/safety-recs/RecLetters/A07_70_86.pdf"
    type: incident-report
    note: "Observed. Letter dated 24 October 2007, from the NTSB's investigation of the 25 April 2006 Predator B accident near Nogales; read in full. The crash site within 100 yards of a house (p. 2). The two nearly identical consoles, and the condition lever that locks the camera iris on PPO-2 and closes the fuel valve once PPO-2 has control (pp. 2–3). The lockup checklist, the transfer without it, and the fuel shutoff commanded on transfer (p. 4). The blank heads-up display, the unprioritised warnings on the heads-down display, the single tone for all fault conditions, the restart that a quick diagnosis should have allowed, and the system's failure to diagnose a lockup (pp. 4–5). The lost-link profile ending in a crash along the route (pp. 5–6). Battery power, the shed satellite link and transponder, and the descent below the TFR (pp. 6–7). Nine lockups in three months, two that day, power cycling, no traced source, and no logged corrective action (p. 9). Recommendations A-07-71 and -72 (p. 13). The accident brief, CHI06MA121, is a separate document and has not been read."
  - id: newcastle-coroner-2019
    title: "Regulation 28 Report to Prevent Future Deaths, ref. 2019-0037"
    author: "Karen Dilks, Senior Coroner for the City of Newcastle upon Tyne"
    year: 2019
    url: "https://www.judiciary.uk/prevention-of-future-death-reports/stephen-pettitt/"
    type: incident-report
    note: "Observed. Dated 25 January 2019 and sent to the Royal College of Surgeons of England, after an inquest held from 5 to 8 November 2018; published by the Courts and Tribunals Judiciary. Read in the original scan. Section 3 gives the narrative conclusion and section 4 the circumstances: the surgeon's preparation, the absence of local or national guidelines, including on the role of proctors, the absence of a plan for cross clamp time or conversion, the proctors' engagement and departure, and a cross clamp time in excess of 6 hours."
  - id: sae-j3016
    title: "SAE J3016 — Taxonomy and Definitions for Terms Related to Driving Automation Systems"
    year: 2021
    url: "https://saemobilus.sae.org/standards/j3016_202104-taxonomy-definitions-terms-related-driving-automation-systems-road-motor-vehicles"
    type: standard
    note: "Defines the minimal risk condition and the DDT fallback — the formal name for a defined fallback state."
  - id: un-r157
    title: "UN Regulation No. 157 — Automated Lane Keeping Systems (ALKS)"
    url: "https://eur-lex.europa.eu/eli/reg/2021/389/oj/eng"
    type: standard
    note: "Defines the Minimum Risk Manoeuvre: what the system does when the human does not respond, or when a severe failure occurs. A worked regulatory example of stepping down. Paragraph 5.1.5 requires it after a transition demand the driver does not answer; 2.7 defines it."
  - id: norman-1990
    title: "The “Problem” of Automation: Inappropriate Feedback and Interaction, Not “Over-Automation”"
    author: "Donald A. Norman"
    year: 1990
    url: "https://ntrs.nasa.gov/api/citations/19900004678/downloads/19900004678.pdf"
    type: paper
    note: "Automation sits at an intermediate level of intelligence and fails precisely when the situation exceeds it, so degradation has to be designed in rather than discovered."
  - id: ntsb-mar-97-01
    title: "Grounding of the Panamanian Passenger Ship Royal Majesty on Rose and Crown Shoal near Nantucket, Massachusetts, June 10, 1995"
    author: "National Transportation Safety Board"
    year: 1997
    url: "https://www.ntsb.gov/investigations/AccidentReports/Reports/MAR9701.pdf"
    type: incident-report
    note: "Observed. NTSB/MAR-97/01, adopted 2 April 1997; read in full. The grounding about 17 miles from where the watch officers thought the vessel was, with 1,509 aboard (abstract). The antenna cable separating about 52 minutes out, the switch to dead reckoning, and the autopilot not programmed to detect the mode change or the invalid status bits (finding 3, p. 45). The receiver in the chart room, the 1-second chime and the very small SOL and DR characters (pp. 37, 43); no external alarm connected (p. 14, footnote 24). The position-fix alarm unable to fire because GPS and autopilot shared gyro and speed inputs, and the single-point, “silent” failure mode (pp. 32, 38). The fathometer alarm at 0 meters, the in-port setting, and the 40 minutes' warning a 3-meter setting might have given (p. 31). On p. 42 the report recounts Air Inter 148, from the French investigation: a secondary account there."
  - id: bea-af447
    title: "BEA Final Report — Air France Flight AF447, Rio de Janeiro to Paris"
    year: 2012
    url: "https://www.faa.gov/sites/faa.gov/files/f-cp090601.en_.pdf"
    type: incident-report
    note: "Observed: the system dropped to a degraded control mode after unreliable airspeed. The reconfiguration was called out from the ECAM, and the BEA concludes it is possible the pilot flying “was not fully aware of this reconfiguration and of what it implied.” The “says so” half of the pattern failed."
---

## Design considerations

- **Speculative.** **Design the ladder before the fault.** A system that improvises its way down can't tell the operator what it can still be trusted with, which is the thing they most need to know.[cite:norman-1990]
- **Speculative.** **Make every rung specific.** Each fallback state names which tasks are still available and which are gone.
- **Speculative.** **Say what still works, not just what failed.** A list of losses leaves the operator to work out the rest.
- **Speculative.** **Make each step down one event, not fifty.** A step down produces alerts by design; group them so the operator sees one change of state. [Alert Triage](/patterns/alert-triage) is how that grouping is done.
- **Speculative.** **Make the cross-check independent.** A comparison catches a failure only if the thing comparing does not share an input with the thing compared. **Observed.** On the Royal Majesty the autopilot checked the GPS position against its own dead-reckoned position, and both were computing from the same gyro and speed data, so the check agreed with itself and never fired.[cite:ntsb-mar-97-01] See [The Glass Box](/patterns/glass-box).
- **Speculative.** **Define the floor.** **Cited.** When every fallback is used up and nobody responds, the system gets itself to a safe state on its own: what the standards call a minimal risk condition or minimum risk maneuver.[cite:sae-j3016][cite:un-r157]

## In the field

**Observed · Aviation.** Air France 447: the flight controls stepped down to a mode without stall protection. The reconfiguration was called out from the ECAM, and the BEA concludes it is possible the pilot flying "was not fully aware of this reconfiguration and of what it implied."[cite:bea-af447]

**Observed · Surgical.** **Freeman Hospital, robotically assisted mitral valve repair, 2015.** No plan set out a maximum cross clamp time, or the circumstances in which the operation should convert to a conventional one. As complications accumulated there was no predetermined point at which the team stopped and changed approach. Cross clamp time exceeded six hours and the patient died.[cite:newcastle-coroner-2019] **Speculative.** A floor defined in advance is a decision made while there is still time to make it.

**Observed · Driving.** UN R157 requires an automated lane keeping system to perform a minimum risk manoeuvre when the driver does not resume control after a transition demand — the floor of the ladder, written into a regulation.[cite:un-r157]

**Observed · Aviation.** **CBP Predator B, Nogales, 2006.** The lost-link fallback was a predetermined autonomous flightpath the aircraft would fly until it ran out of fuel and crashed somewhere along the route. The NTSB recommended adding the capability to proceed to a safe zone for a crash landing (A-07-72).[cite:ntsb-a-07-70] **Speculative.** A fallback whose end state is an unspecified crash site is not a floor.
