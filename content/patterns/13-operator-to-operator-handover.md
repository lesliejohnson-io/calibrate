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
    That day, engineers removed a safety valve from one of the platform's two
    condensate pumps and sealed the open pipe with a temporary cover. The
    work wasn't finished when the day shift ended, and the permit for the
    valve work was kept separately from the permit for the pump, with nothing
    connecting the two. That night the other pump failed, and the night
    shift, not knowing the valve was gone, restarted the first one. Condensate
    escaped through the temporary cover and ignited, and the explosions and
    fires that followed destroyed the platform and killed 167 people.
  sourceId: [jesip-piper-alpha, icheme-lpb261, btw-piper-alpha, fsa-cullen]

therefore: >-
  Carry the machine's true state across every change of operator, in the same
  form every time, with anything disabled shown first, and have the person
  taking over say back what they're taking charge of.

without:
  steps: ["Work unfinished", "Handover by memory", "Next shift acts blind"]
  caption: >-
    Nobody lost the information. Both facts existed: this pump is being
    worked on, and this pump's safety valve is gone. But they sat on separate
    pieces of paper, and the handover depended on someone holding both in
    their head at once.[cite:icheme-lpb261] Occidental's procedure required
    maintenance and operations to meet at the work site and sign off the
    permits together. In practice the paperwork was left behind
    instead.[cite:icheme-lpb261]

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
  - id: newcastle-coroner-2019
    title: "Regulation 28 Report to Prevent Future Deaths, ref. 2019-0037"
    author: "Karen Dilks, Senior Coroner for the City of Newcastle upon Tyne"
    year: 2019
    url: "https://www.judiciary.uk/prevention-of-future-death-reports/stephen-pettitt/"
    type: incident-report
    note: "Observed. Dated 25 January 2019 and sent to the Royal College of Surgeons of England, after an inquest held from 5 to 8 November 2018; published by the Courts and Tribunals Judiciary. Read in the original scan. Section 3 gives the narrative conclusion and section 4 the circumstances: the surgeon's preparation, the absence of local or national guidelines, including on the role of proctors, the absence of a plan for cross clamp time or conversion, the proctors' engagement and departure, and a cross clamp time in excess of 6 hours."
  - id: jesip-piper-alpha
    title: "Piper Alpha Explosion: Lessons Learnt"
    author: "Joint Emergency Services Interoperability Principles (JESIP)"
    year: 2008
    url: "https://jesip.org.uk/uploads/media/incident_reports_and_inquiries/Piper%20Alpha%20Explosion.pdf"
    type: incident-report
    note: "Observed. A UK government source for the basic facts: “167 people died, 62 people survived”, and the leak traced to “pipe work connected to a condensate pump. A safety valve had been removed from this pipe work for overhaul and maintenance… When the pipe work from which the safety valve had been removed was pressurised at start-up, it is believed the leak occurred.”"
  - id: icheme-lpb261
    title: "Loss Prevention Bulletin 261"
    author: "Institution of Chemical Engineers"
    url: "https://www.icheme.org/media/1982/lpb261_pg03.pdf"
    type: article
    note: "The sequence in detail: pump A isolated for maintenance, its “pressure relief valve had also been removed for maintenance under a separate permit and a blind flange almost certainly fitted in its place”, the flange “not, however, leak-tested or pressure-tested”, pump B tripping “at about 21.45”, and the finding that “because of the way in which work permits were organised on Piper Alpha, the operators would not have known that the pressure relief valve for pump A was missing.” Also the handover itself: communications “between shifts, and between crews was personal, informal”."
  - id: btw-piper-alpha
    title: "Piper Alpha: permit to work, shift handover, accountability"
    url: "https://btw.media/en/articles/piper-alpha-permit-to-work-shift-handover-accountability"
    type: article
    note: "Secondary. Carried in the research for Lord Cullen's findings: no clear procedure for shift handovers, and a permit-to-work system that was inadequate and habitually departed from."
  - id: fsa-cullen
    title: "Lord Cullen on the Piper Alpha handover"
    author: "Flight Safety Australia"
    url: "https://www.flightsafetyaustralia.com/?p=207044"
    type: article
    note: "Secondary, quoting the Cullen report. Used here for the handover finding rather than for any aviation content."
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
- **Speculative.** **Use the same fields every time.** A structured handover can't leave out what a free-text note forgets.
- **Speculative.** **Have the receiver say it back.** Most handover design focuses on the person leaving, which is the easier problem. Checking whether the person arriving has actually built the picture is the harder, more valuable one.[cite:starmer-2014]
- **Speculative.** **Record who handed over to whom.** Who accepted the machine, and in what condition, is exactly the question asked afterwards, which is what [Provenance Log](/patterns/provenance-log) is for.

## In the field

**Illustrative · Industrial.** [Piper Alpha](#tale): a safety valve had been removed for maintenance, and the leak is believed to have occurred when that pipework was pressurised at start-up.[cite:jesip-piper-alpha] The permit for the pump and the permit for its safety valve were organised separately, so the operators who restarted the pump would not have known the valve was missing.[cite:icheme-lpb261]

**Observed · Surgical.** **Freeman Hospital, robotically assisted mitral valve repair, 2015.** A surgical and an anaesthetic proctor, both experienced in robotic heart surgery, were engaged to advise and assist throughout the operation. They departed before it concluded, unplanned and unexpected.[cite:newcastle-coroner-2019] **Speculative.** Responsibility passed by their absence rather than by any handover, and the operation continued with no one establishing who held the expertise the plan depended on.

**Observed · Clinical.** I-PASS, a structured handoff program used across nine hospitals, where medical errors fell 23% and preventable adverse events 30%.[cite:starmer-2014]

## Notes

For a machine, the equivalent of I-PASS isn't a summary screen. It's asking the incoming operator to state what they think they've just taken charge of, including what on it is switched off.
