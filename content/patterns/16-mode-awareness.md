---
number: 16
name: "Mode Awareness"
intent: "The machine makes its current mode, and every change of mode, impossible to miss, most of all when a change hands a job back to the operator."
# The index card's line. Drafted 2026-11-21, not yet reviewed.
cardIntent: "The current mode, and any change to it, is impossible to miss."

moment: during
trustJobs: [know]
risk: critical
reversibility: irreversible
autonomy: [1, 4]
domains: [aviation]

status: reviewed
updated: "2026-12-09"

steps:
  - title: "Mode changes"
    detail: "Selected, or switched by the machine"
  - title: "Name what moved"
    detail: "Which job the machine dropped or took on"
  - title: "Pair mode with value"
    detail: "Each number carries its mode and unit"
    key: true
  - title: "Escalate the handback"
    detail: "Stronger cue when a job returns to the operator"
  - title: "Check the result"
    detail: "Target and effect shown where the operator looks"

# The mechanism's real shape (lib/diagram.ts). It replaces the row of
# steps on the page, notes included; `steps` above is no longer shown here.
diagram:
  elements:
    - { type: event, id: "01", title: "Mode changes", note: "Selected, or switched by the machine" }
    - type: group
      items:
        - { id: "02", title: "Name what moved" }
        - { id: "03", title: "Pair mode + value", key: true }
        - { id: "05", title: "Check the result" }
    - type: branch
      condition: "When a job returns to the operator"
      item: { id: "04", title: "Escalate the handback" }

antiPattern: "Silent Mode Switch"
antiPatternNote: "**Observed.** The commission found that once this confusion has occurred, the error is “almost undetectable merely by looking at the displayed value” (section 22.335).[cite:bea-f-gged]"

interface:
  component: mode-awareness

# The demo invents its scene outright — a forklift, two speed modes, a number
# the reader types — rather than staging the accident, so it says so.
demoNote: "Simplified illustration: an invented forklift scene, not a record of this accident."

cautionaryTale:
  title: "Air Inter Flight 148 at Mont Sainte-Odile"
  date: "January 20, 1992"
  place: "Barr, Bas-Rhin, France"
  story: >-
    On 20 January 1992 Air Inter Flight 148 struck high ground near Mont
    Sainte-Odile during a night approach to Strasbourg. Five crew and 82
    passengers died. Nine people survived.

    The aircraft descended at about 3,300 feet per minute instead of about
    800. The commission could not identify a single scenario with certainty.
    Its first hypothesis: the crew set 3.3 on the flight control unit
    intending a 3.3 degree flight path angle, while the autopilot was still
    referenced to vertical speed, where the same two figures mean 3,300 feet
    per minute.

    One rotary knob and one window serve both modes. The knob is more than
    three times more sensitive in vertical speed: one click is 0.1 degrees in
    one mode and 100 feet per minute in the other. The mode letters appear in
    the window as well, considerably smaller than the numerals and legible
    only from directly in front of it. Beside the knob sits a second
    push-button identical to the mode selector, which displays altitude in
    metres, and neither button carries any indication of what it does.

    The design's own answer to all of this is that any selection made on the
    flight control unit must be checked on the primary flight display. The
    vertical flight path values are not shown there. Heading, track,
    altitude, speed and mach number are. The crew could not check the value
    that was being fed to the autopilot.
  sourceId: bea-f-gged

therefore: >-
  Show every value with the mode and unit it belongs to, on the display the
  operator is watching, so that a number meant for one mode cannot pass for
  the other.

without:
  steps: ["Value entered", "Wrong mode, same digits", "Descent no one sees"]
  caption: "One control and one window serve two modes, and a value that is valid in both carries no sign of which one it belongs to. The mode is shown, smaller and elsewhere. Once the wrong mode is set, the error is almost undetectable from the display, because the number displayed is a legitimate number in either mode. The check the design asks the operator to make cannot be made on the display they are told to make it on."

with:
  steps: ["Value entered", "Mode and unit shown with it", "Mismatch caught"]
  caption: "A path angle and a vertical speed look different on sight, and the target sits where the operator checks the airplane's response, so the wrong one is visible before it becomes a descent."

related:
  - slug: shared-mental-model
    type: complements
    note: "Shared Mental Model is the operator's whole picture of the machine matching the machine. Mode Awareness is the display job that keeps the mode part of that picture true."
  - slug: graceful-degradation
    type: complements
    note: "A step-down is a mode change. Graceful Degradation picks the rung; this decides whether the operator notices the machine has moved to it."
  - slug: alert-triage
    type: tension-with
    note: "A cue for every mode change is a flood by another route. Only changes that hand a job back should compete for attention at warning level."

review:
  - "Incident changed from the research's first choice. research/during.md named Asiana 214, but Shared Mental Model (05) already opens with it, its Therefore and its autothrottle demo. Air Inter 148 was added to research/during.md on 2026-11-21 by your call and read from the BEA report itself; Asiana stays as a second In the field example."
  - "Tale rests on the commission's hypotheses, not an established cause. Report 32.4: the reason for the high descent rate could not be determined with certainty; the vertical mode confusion and the setting error are both rated “assez probables”, and a FCU failure “très peu probable”. The tale says the investigators could not say for certain and gives the outcome the probable hypotheses share (3.3 entered in VS mode), not one of them as fact."
  - "Verified against the French report this pass (translations are mine): 20 January 1992, 18:20 UTC (synopsis); Lieu-dit “La Bloss”, Commune de Barr (Bas-Rhin), near Mont Sainte-Odile (synopsis); descent begun at the published 11 NM; 3300 ft/mn against about 800 ft/mn; reference “presque sûrement” HDG-VS (ch. 3.1); vertical speed about four times the reference, not perceived (32.5); impact 10.5 NM from the runway 05 threshold (ch. 3.1); 2 flight crew, 4 cabin crew and 90 passengers on board, 5 crew and 82 passengers killed, nine survivors (synopsis, ch. 1.2, ch. 3.1). 2 + 4 + 90 = 96 and 5 + 82 = 87."
  - "Tale: “a ridge near Mont Sainte-Odile” is my wording for Mont La Bloss (826 m). The title uses Mont Sainte-Odile because that is the name the accident is known by and the one the report's own title uses."
  - "Source is the French original. An English translation is hosted at faa.gov (sites/faa.gov/files/2022-11/Accident_Report_Eng.pdf) but returned 403 to an automated fetch and was not read. Swap the URL if you would rather link the English, after checking it says the same."
  - "Source year: 1993 from the report's own account of its schedule (final meetings and the consultation in 1993). A search result gives 26 November 1993 as the date; not confirmed in the text."
  - "Without caption, “about three times taller”: 22.335 says the selected values are “beaucoup plus lisible (hauteur triple)” than the mode indication."
  - "Drafted, needs your review: risk, reversibility, autonomy [1, 4], the five mechanism steps, the With side, and the cardIntent. None is from research."
  - "Not carried over from research: the Asiana “wake-up” finding (that an automatic wake-up in HOLD would likely have added power about 20 seconds before impact). Research has it from Swissinfo/Reuters only; the primary, NTSB AAR-14/01, still needs pulling for that finding. AIN and Business & Commercial Aviation articles also left out: not read this pass."
  - "What Airbus changed on the FCU after the accident is not stated in the report text read here, so the page does not claim it."
  - "Demo built 2026-11-22, and not the concept DEMOS.md held for this pattern. That one was the A320's own vertical window, with every figure from the report; this one is an autonomous forklift whose speed window serves a precision mode in cm/s and a transit mode in km/h, and the machine switches between them. Your call, after weighing whether a demo should let a reader set the descent that killed 87 people. The departure is recorded in DEMOS.md."
  - "Demo: nothing in it is a reading from the report, which describes an A320's FCU rather than a forklift. The two modes, the units and the speed are written for this page, and the speed is whatever the reader types. Two things are taken from the report: the shape of the failure, and the proportion — the Without window sets the digits at three times the height of the mode label, per 22.335."
  - "Demo: it does not repeat the autothrottle demo Shared Mental Model already uses. There the failure is missing a mode change; here the mode change is benign on its own and the harm is the value that carried over. Worth checking the two read as different things on the site, since this is the second page on which the distinction is being asked to carry weight."
  - "Demo: the arrow in \"PRECISION → TRANSIT\" is the third U+2192 inside a printed display on the site, after Operator-to-Operator Handover and Provenance Log, and carries the same caveat — `.fc-line` is a fixed monospace stack, so the character can fall back if a font in it lacks the glyph."
  - "Worth settling: whether Mode Awareness stands apart from Shared Mental Model. Both now open on vertical-mode error in aviation; Shared Mental Model's Therefore is close to this pattern's intent."

# Evidence labels for the opening story, the anti-pattern and the demo,
# which have no lead-in of their own to carry one.
evidence:
  tale: observed
  antiPattern: speculative
  demo: cited

openQuestions:
  - "Which mode changes deserve a cue strong enough to interrupt, and which should stay quiet? Every alert spent on a routine change trains operators to look past the one that hands a job back."
  - "How does this carry over to machines without a flight deck's display discipline — a forklift switching from autonomous to manual, a surgical robot changing control scheme? The research so far is all aviation."

sources:
  - id: ntsb-a-07-70
    title: "Safety Recommendation A-07-70 through -86 (to U.S. Customs and Border Protection)"
    author: "National Transportation Safety Board"
    year: 2007
    url: "https://www.ntsb.gov/safety/safety-recs/RecLetters/A07_70_86.pdf"
    type: incident-report
    note: "Observed. Letter dated 24 October 2007, from the NTSB's investigation of the 25 April 2006 Predator B accident near Nogales; read in full. The crash site within 100 yards of a house (p. 2). The two nearly identical consoles, and the condition lever that locks the camera iris on PPO-2 and closes the fuel valve once PPO-2 has control (pp. 2–3). The lockup checklist, the transfer without it, and the fuel shutoff commanded on transfer (p. 4). The blank heads-up display, the unprioritised warnings on the heads-down display, the single tone for all fault conditions, the restart that a quick diagnosis should have allowed, and the system's failure to diagnose a lockup (pp. 4–5). The lost-link profile ending in a crash along the route (pp. 5–6). Battery power, the shed satellite link and transponder, and the descent below the TFR (pp. 6–7). Nine lockups in three months, two that day, power cycling, no traced source, and no logged corrective action (p. 9). Recommendations A-07-71 and -72 (p. 13). The accident brief, CHI06MA121, is a separate document and has not been read."
  - id: ntsb-mar-97-01
    title: "Grounding of the Panamanian Passenger Ship Royal Majesty on Rose and Crown Shoal near Nantucket, Massachusetts, June 10, 1995"
    author: "National Transportation Safety Board"
    year: 1997
    url: "https://www.ntsb.gov/investigations/AccidentReports/Reports/MAR9701.pdf"
    type: incident-report
    note: "Illustrative here. NTSB/MAR-97/01, adopted 2 April 1997; read in full. The grounding about 17 miles from where the watch officers thought the vessel was, with 1,509 aboard (abstract). The antenna cable separating about 52 minutes out, the switch to dead reckoning, and the autopilot not programmed to detect the mode change or the invalid status bits (finding 3, p. 45). The receiver in the chart room, the 1-second chime and the very small SOL and DR characters (pp. 37, 43); no external alarm connected (p. 14, footnote 24). The position-fix alarm unable to fire because GPS and autopilot shared gyro and speed inputs, and the single-point, “silent” failure mode (pp. 32, 38). The fathometer alarm at 0 meters, the in-port setting, and the 40 minutes' warning a 3-meter setting might have given (p. 31). On p. 42 the report recounts Air Inter 148, from the French investigation: a secondary account there."
  - id: bea-f-gged
    title: "Official Report of the Commission of Investigation into the accident on 20 January 1992 near Mont Sainte-Odile (Bas-Rhin) of the Airbus A320 registered F-GGED operated by Air Inter"
    author: "Commission of Investigation, Ministry of Transport and Tourism, France"
    year: 1993
    url: "https://www.faa.gov/sites/faa.gov/files/2022-11/Accident_Report_Eng.pdf"
    type: incident-report
    note: "Observed for the parts read; dated 26 November 1993. The commission's own official English report, not a third-party translation. Read in part: synopsis, 1.2, 116.13, 3.1, 21.4 and 22.332 to 22.344. Synopsis: 2 flight crew, 4 cabin crew and 90 passengers aboard; a night VORTAC approach to Strasbourg-Entzheim, ending on the mountain La Bloss. 1.2 and 116.13: 5 crew and 82 passengers killed, nine survivors. 3.1: vertical speed stabilised at 3,300 ft/min instead of about 800. 21.4: no single scenario established with certainty; Hypothesis No. 1, the crew selecting 33 believing FPA mode selected while in HDG-VS, judged quite probable. 22.332: one knob and one window for VS and FPA. 22.333: the identical push-button beside the knob for altitude in metres, with no indication of the purpose of either. 22.335: the knob more than three times more sensitive in VS (one click 0.1° FPA, 100 ft/min VS); the selected value three times as legible as the mode; two-figure coding raising the probability of confusing 33 and 3.3; the error, once made, almost undetectable from the displayed value. 22.342: mode letters considerably smaller than the numerals and readable only from immediately in front of the window; the ten-second FMA highlight box readable within about 2° of visual angle, and not always effective on a pilot not expecting a change. 22.343: FCU selections to be checked on the PFD, the vertical values not displayed there unlike heading, track, altitude, speed and mach, a conflict with the manufacturer's philosophy; the crew unable to check the value fed to the FMGC. Not read: the recommendations (44.1 and 44.2) and the descent's perception (32.5), which stay Cited."
  - id: ntsb-aar-14-01
    title: "Descent Below Visual Glidepath and Impact With Seawall, Asiana Airlines Flight 214, Boeing 777-200ER, HL7742, San Francisco, California, July 6, 2013"
    author: "National Transportation Safety Board"
    year: 2014
    url: "https://www.ntsb.gov/investigations/AccidentReports/Reports/AAR1401.pdf"
    type: incident-report
    note: "Observed. NTSB/AAR-14/01. Moving the thrust levers to idle put the autothrottle into HOLD, where it does not control airspeed, and none of the three flight crewmembers noted the change (1.1). The flight mode annunciator shows the active autothrottle mode in green, boxed for ten seconds when it becomes active (1.6.3.3)."
---

## Design considerations

- **Cited.** **Put the mode beside the number it governs.** On the A320 at the time, vertical speed and flight path angle shared one knob and one window, and the digits stood about three times taller than the mode label next to them. The value was what the eye read.[cite:bea-f-gged]
- **Speculative.** **Never give two modes the same format.** **Observed.** Vertical speed was shown in two digits, hundreds of feet per minute, so 33 and 3.3 looked nearly alike. The commission found that a two-figure code standing for a three- or four-digit number raises the probability of confusing the two, and that once made, the error is almost undetectable from the displayed value.[cite:bea-f-gged]
- **Speculative.** **Keep one gesture from meaning two magnitudes.** Where a single control serves more than one mode, the same movement should not produce different magnitudes in each. **Observed.** One click of the A320's vertical knob was 0.1 degrees of flight path angle or 100 feet per minute of vertical speed, more than three times the change at approach speed.[cite:bea-f-gged] **Speculative.** A correction made by feel was right in one mode and three times too large in the other.
- **Speculative.** **Show the target where the operator checks the result.** **Observed.** The selected vertical speed or path angle appeared on the control panel but not on the primary flight display, which is where crews were taught to check what the airplane was doing. The manufacturer's own philosophy required selections on the flight control unit to be checked there, and the commission named the conflict: the vertical values were not displayed.[cite:bea-f-gged] **Cited.** The commission recommended putting them there.[cite:bea-f-gged]
- **Speculative.** **Don't rely on a word in a status row.** Small text labels need to be read head-on and decoded, which gives them little power to alert an operator whose picture is already wrong. **Observed.** On the A320 the mode letters were considerably smaller than the numerals and readable only from immediately in front of the window, and the ten-second highlight box on the flight mode annunciator was readable within about two degrees of visual angle.[cite:bea-f-gged] On Asiana Airlines Flight 214 at San Francisco, HOLD appeared boxed on both pilots' displays and none of the three pilots in the cockpit noted it.[cite:ntsb-aar-14-01]
- **Speculative.** **Escalate when a job comes back.** A mode change that leaves the operator responsible for something the machine was doing needs a stronger cue than one that doesn't.

## In the field

**Cited · Aviation.** [Air Inter Flight 148 at Mont Sainte-Odile](#tale): a descent four times steeper than planned, probably set by a value meant for the other mode, on a panel where the two looked the same.[cite:bea-f-gged] **Illustrative.** The NTSB, recounting the French investigation in a later report, describes the confusion between the vertical speed and flight path angle display modes, and the entry of a 3,300 foot per minute descent in place of an intended 3.3 degrees.[cite:ntsb-mar-97-01]

**Observed · Aviation.** On Asiana 214, moving the thrust levers to idle left the autothrottle in HOLD, where it no longer controls airspeed. The flight mode annunciator showed the change in green, boxed for ten seconds, and none of the three pilots noted it.[cite:ntsb-aar-14-01]

**Observed · Aviation.** **CBP Predator B, Nogales, 2006.** The levers on the two control consoles were identical in appearance and different in function depending on which console held control of the aircraft. The lever that locked the camera iris on the second console became the fuel shutoff the moment control transferred to it.[cite:ntsb-a-07-70]

## Notes

Both incidents have the same shape: the mode was on the display, and nobody saw it. That's why this pattern isn't satisfied by annunciating the mode. The question is whether the operator can tell, at a glance and under load, which mode a number belongs to and what the machine has stopped doing.
