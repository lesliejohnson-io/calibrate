---
number: 13
name: "Operator-to-Operator Handover"
intent: "When responsibility passes between operators, the system carries the machine's true state across, including unfinished work and anything switched off."
# The index card's line (redesign-handoff.md §2). Drafted on the redesign
# canvas, 2026-11-05 — not yet reviewed.
cardIntent: "When responsibility passes between operators, the system carries its true state across."

moment: transition
trustJobs: [know]
risk: critical
reversibility: irreversible
autonomy: [1, 4]
domains: [industrial, clinical, surgical]

status: reviewed
updated: "2026-12-09"

steps:
  - title: "Shift ends"
    detail: "Responsibility is about to move"
  - title: "Machine states its own condition"
    detail: "Mode, work in progress, what is disabled"
  - title: "Structured, not freeform"
    detail: "The same fields every time"
  - title: "Receiver restates it"
    detail: "In their own words, back to the sender"
    key: true
  - title: "Responsibility moves"
    detail: "Recorded, with both parties named"

# The mechanism's real shape (lib/diagram.ts). It replaces the row of
# steps on the page, notes included; `steps` above is no longer shown here.
diagram:
  elements:
    - { type: event, id: "01", title: "Shift ends", note: "Responsibility is about to move" }
    - type: group
      items:
        - { id: "02", title: "Machine states its own condition" }
        - { id: "03", title: "Structured, not freeform" }
    - { type: box, id: "04", title: "Receiver restates it", key: true }
    - { type: box, id: "05", title: "Responsibility moves" }

antiPattern: "Lost at Shift Change"

interface:
  component: shift-handover

# The demo is an invented two-pump console, not the Piper Alpha control
# room: the fields, the wording and the equipment list are written for this
# page.
demoNote: "Simplified illustration."

cautionaryTale:
  title: "Piper Alpha oil platform"
  date: "July 6, 1988"
  place: "North Sea"
  story: >-
    On 6 July 1988 Piper Alpha was destroyed by fire and explosion. Of the
    226 men on the platform, 165 died.

    The night shift started condensate injection pump A. Unknown to them, a
    pressure safety valve had been removed from that pump's relief line for
    recertification, and the blank flange fitted in its place was not
    leak-tight. Lord Cullen found that the lack of awareness of the valve's
    removal resulted from failures in the communication of information at
    shift handover earlier in the evening, and from failure in the operation
    of the permit to work system.

    The valve's removal had a permit to work of its own. Where work under one
    permit could affect work under another, there was no cross-referencing
    between them. Reliance was placed on the memory of the Designated
    Authority.

    The filing made it worse. Active permits were held in the Control Room,
    filed by the location of the equipment, so work on associated equipment
    at different levels was not filed together. Suspended permits were held
    in the Safety Office, a different room, because the Control Room had no
    space to display them, and there they were filed by trade rather than by
    location. An operator who wanted to know what was isolated had to cross
    both a room and an index to find out. At shift changeover, lead
    production operators would not review or discuss the active or suspended
    permits at all.
  sourceId: cullen-1990

# Evidence labels for the opening story, the anti-pattern and the demo,
# which have no lead-in of their own to carry one.
evidence:
  tale: observed
  antiPattern: speculative

therefore: >-
  Carry the machine's true state across every change of operator, in the same
  form every time, with anything disabled shown first, and have the person
  taking over say back what they're taking charge of.

without:
  steps: ["Work unfinished", "Handover by memory", "Next shift acts blind"]
  caption: "The facts needed to prevent the accident are all written down, in separate records, with nothing linking them and no index that answers the question an operator would ask. Correlating them is left to someone's memory, and the handover does not review them. The record is complete and unusable."

with:
  steps: ["State assembled", "Receiver restates it", "Responsibility recorded"]
  caption: "The machine's real condition travels with the responsibility, and the receiver has to say it back before it is theirs."

related:
  - slug: handoff
    type: complements
    note: "The Handoff moves control between a machine and a human. This moves it between two humans, where the state has to survive a gap in which nobody is watching."
  - slug: provenance-log
    type: complements
    note: "A handover is a state change with two actors, and worth recording as one. Who accepted the machine, and in what condition, is exactly the question asked afterwards."

openQuestions:
  - "What should an incoming fleet operator see about robots that are paused, in maintenance, or running with a sensor disabled? Piper Alpha says the disabled ones should be the loudest thing on the screen, but few handover views seem to be built that way."
  - "Does saying it back still work in software? I-PASS works partly because one person says it out loud to another. A checkbox that does the same job is exactly the kind of step that gets cleared from habit."

sources:
  - id: cullen-1990
    title: "The Public Inquiry into the Piper Alpha Disaster (Cm 1310)"
    author: "The Hon Lord Cullen"
    year: 1990
    type: incident-report
    note: "Observed. HMSO, November 1990, two volumes; the public inquiry, the investigating body. Read in part: Volume One, chapter 1 and chapter 11, from the scan. 1.5: the leak from night-shift steps to restart the other condensate injection pump; the pressure safety valve removed from that pump's relief line, unknown to them; the blank flange not leak-tight; the lack of awareness resulting from failures of communication at shift handover earlier in the evening and of the permit to work system. 1.8 and 1.10: 226 men on the platform, 165 personnel on Piper who died, 61 survivors. 11.3 (iii) and 11.7: the permit for PSV 504, for its overhaul and recertification. 11.4 (ii): no cross-referencing where work under one permit could affect another, reliance on the memory of the Designated Authority, and active permits in the Control Room filed by location, so associated equipment on different levels was not filed together. 11.4 (iii): lead production operators would not review or discuss the active or suspended permits at shift changeover. 11.4 (iv): suspended permits in the Safety Office, apparently because the Control Room had no room to display them, filed by trade rather than location, making it difficult for any supervisor to check readily which equipment was isolated. 11.4: the night shift recommissioning the A condensate injection pump while its PSV was missing. Not read: chapter 6 and Volume Two. The earlier tale gave 167 deaths from secondary sources; the parts read give 165 for the personnel on Piper, so the page gives that."
  - id: newcastle-coroner-2019
    title: "Regulation 28 Report to Prevent Future Deaths, ref. 2019-0037"
    author: "Karen Dilks, Senior Coroner for the City of Newcastle upon Tyne"
    year: 2019
    url: "https://www.judiciary.uk/prevention-of-future-death-reports/stephen-pettitt/"
    type: incident-report
    note: "Observed. Dated 25 January 2019 and sent to the Royal College of Surgeons of England, after an inquest held from 5 to 8 November 2018; published by the Courts and Tribunals Judiciary. Read in the original scan. Section 3 gives the narrative conclusion and section 4 the circumstances: the surgeon's preparation, the absence of local or national guidelines, including on the role of proctors, the absence of a plan for cross clamp time or conversion, the proctors' engagement and departure, and a cross clamp time in excess of 6 hours."
  - id: icheme-lpb261
    title: "Loss Prevention Bulletin 261"
    author: "Institution of Chemical Engineers"
    url: "https://www.icheme.org/media/1982/lpb261_pg03.pdf"
    type: article
    note: "The sequence in detail: pump A isolated for maintenance, its “pressure relief valve had also been removed for maintenance under a separate permit and a blind flange almost certainly fitted in its place”, the flange “not, however, leak-tested or pressure-tested”, pump B tripping “at about 21.45”, and the finding that “because of the way in which work permits were organised on Piper Alpha, the operators would not have known that the pressure relief valve for pump A was missing.” Also the handover itself: communications “between shifts, and between crews was personal, informal”."
  - id: starmer-2014
    title: "Changes in Medical Errors after Implementation of a Handoff Program"
    author: "Amy J. Starmer et al."
    year: 2014
    url: "https://digitalcommons.wustl.edu/cgi/viewcontent.cgi?article=4493&context=open_access_pubs"
    type: paper
    note: "Observed. The I-PASS study as published in the New England Journal of Medicine (2014;371:1803-12), read in the Washington University open-access deposit. In 10,740 patient admissions across nine hospitals, “the medical-error rate decreased by 23% … (24.5 vs. 18.8 per 100 admissions, P<0.001), and the rate of preventable adverse events decreased by 30% (4.7 vs. 3.3 events per 100 admissions, P<0.001)”. There were “no significant changes … in the duration of oral handoffs (2.4 and 2.5 minutes per patient, respectively; P=0.55)”."

---

## Design considerations

- **Illustrative.** **Put related facts side by side.** At Piper Alpha the two permits existed but weren't cross-referenced. The handover view should show everything about a piece of equipment in one place.[cite:icheme-lpb261]
- **Speculative.** **Show what's disabled first, and loudest.** Things that are switched off, removed or bypassed are the items most likely to hurt the next person.
- **Speculative.** **Index the record the way the question gets asked.** An operator asks what is isolated right now. **Observed.** On Piper Alpha that answer was split between active permits in the Control Room, filed by location, and suspended permits in the Safety Office, filed by trade.[cite:cullen-1990] **Speculative.** No single index answered it, and checking meant crossing both a room and a filing scheme.
- **Speculative.** **Use the same fields every time.** A structured handover can't leave out what a free-text note forgets.
- **Speculative.** **Have the receiver say it back.** Most handover design focuses on the person leaving, which is the easier problem. Checking whether the person arriving has actually built the picture is the harder, more valuable one.[cite:starmer-2014]
- **Speculative.** **Record who handed over to whom.** Who accepted the machine, and in what condition, is exactly the question asked afterwards, which is what [Provenance Log](/patterns/provenance-log) is for.

## In the field

**Observed · Industrial.** [Piper Alpha](#tale): a pressure safety valve had been removed from the relief line of a condensate injection pump, and the leak came from the night shift's steps to restart that pump while the valve was missing. Where work under one permit could affect work under another there was no cross-referencing of the two permits, and reliance was placed on the memory of the Designated Authority.[cite:cullen-1990]

**Observed · Surgical.** **Freeman Hospital, robotically assisted mitral valve repair, 2015.** A surgical and an anaesthetic proctor, both experienced in robotic heart surgery, were engaged to advise and assist throughout the operation. They departed before it concluded, unplanned and unexpected.[cite:newcastle-coroner-2019] **Speculative.** Responsibility passed by their absence rather than by any handover, and the operation continued with no one establishing who held the expertise the plan depended on.

**Observed · Clinical.** I-PASS, a structured handoff program used across nine hospitals, where medical errors fell 23% and preventable adverse events 30%.[cite:starmer-2014]

## Notes

For a machine, the equivalent of I-PASS isn't a summary screen. It's asking the incoming operator to state what they think they've just taken charge of, including what on it is switched off.
