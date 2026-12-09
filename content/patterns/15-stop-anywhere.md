---
number: 15
name: "Stop Anywhere"
intent: "A stop works from any state, and stays stopped."
# The index card's line (redesign-handoff.md §2). Same sentence as `intent`
# above: the intent is already one short line, so the card and the page lede
# say the one thing rather than two near-identical versions of it.
cardIntent: "A stop works from any state, and stays stopped."

moment: during
trustJobs: [intervene]
risk: critical
reversibility: irreversible
autonomy: [1, 5]
domains: [driving, industrial]

status: reviewed
updated: "2026-12-09"

steps:
  - title: "Machine is running"
    detail: "In any mode, attended or not"
  - title: "Someone needs it stopped"
    detail: "Operator, bystander, remote support"
  - title: "One control, always live"
    detail: "Unmistakable, and mode-independent"
    key: true
  - title: "The stop latches"
    detail: "It holds without being held"
  - title: "An operator releases it"
    detail: "Deliberately, at the point it was triggered"

# The mechanism's real shape (lib/diagram.ts). It replaces the row of
# steps on the page, notes included; `steps` above is no longer shown here.
diagram:
  elements:
    - { type: event, id: "01", title: "Machine is running", note: "In any mode, attended or not" }
    - { type: box, id: "02", title: "Someone needs it stopped" }
    - { type: box, id: "03", title: "One control, always live", key: true }
    - { type: box, id: "04", title: "The stop latches" }
    - { type: box, id: "05", title: "An operator releases it" }

antiPattern: "No Brakes for Bystanders"

interface:
  component: stop-anywhere

cautionaryTale:
  title: "A Cruise robotaxi at Fifth and Market"
  date: "2 October 2023"
  place: "San Francisco, California"
  story: >-
    At about 9:30 at night, near Fifth and Market Streets, an unidentified car
    struck a pedestrian in a crosswalk, who fell into the path of a driverless
    Cruise car. The Cruise car braked hard and came to a complete stop, with
    the pedestrian underneath it. Then it moved again: it attempted a pullover
    maneuver, travelling about 20 feet and reaching 7 mph, dragging the
    pedestrian with it before coming to a final stop. The state suspended
    Cruise’s driverless testing permit three weeks later.
  sourceId: dmv-cruise-suspension

therefore: >-
  Anyone responsible for what’s around the machine (its operator, a remote
  team, or the person standing beside it) can stop it from any state, and the
  stop holds until someone deliberately releases it.

without:
  steps: ["Machine misbehaves", "Nobody present can halt it", "It keeps going"]
  caption: "The people best placed to stop a machine are often the ones standing next to it, and they’re the ones with no way to do it. The car took its stop as a pause, and a built-in plan decided what happened next. Nobody on the street could override that plan."

with:
  steps: ["Machine misbehaves", "Anyone present stops it", "It stays stopped"]
  caption: "The authority to halt the machine belongs to whoever is in a position to see that it should be halted, and the stop does not expire on its own."

related:
  - slug: return-of-control
    type: requires
    note: "A latched stop is only safe if resuming is a deliberate act. Both patterns lean on the same rule: the machine does not decide when the operator is finished."
  - slug: readiness-check
    type: tension-with
    note: "One assumes a supervisor who can act; this assumes nobody reliable is watching and gives the stop to whoever is there. Designing for both means deciding whose authority wins."

sources:
  - id: dmv-cruise-suspension
    title: "Order of Suspension — Autonomous Vehicle Testing Permit, Driverless Vehicles, Cruise LLC"
    author: "California Department of Motor Vehicles"
    year: 2023
    url: "https://s3.documentcloud.org/documents/24080715/gm-cruise-order-of-suspension-driverless-testing.pdf"
    type: incident-report
    note: >-
      Observed. Dated 24 October 2023, effective immediately, signed by Deputy
      Director Bernard C. Soriano. Under Facts: “On October 2, 2023, at
      approximately 9:30 p.m., an accident occurred on or around 5[th] and
      Market Streets in San Francisco. A pedestrian was struck, while in the
      crosswalk, by an unknown third-party vehicle and fell into the path of a
      Cruise Autonomous Vehicle (AV). The AV initiated a hard-braking maneuver
      and came to a complete stop.” It then “attempted to perform a pullover
      maneuver while the pedestrian was underneath the vehicle. The AV traveled
      approximately 20 feet and reached a speed of 7 mph before coming to a
      subsequent and final stop. The pedestrian remained under the vehicle.”
      The order also records that at a meeting the following day Cruise showed
      the department video that ended at the initial stop and did not disclose
      the further movement; the department learned of it from another agency,
      and received the fuller video on 13 October. The vehicle involved was
      operating under Cruise’s deployment permit — this order suspends the
      driverless testing permit, on the grounds that the behaviour raises the
      same concern about the test fleet.
  - id: ai-business-waymo
    title: "Waymo car filmed as it gets confused by cones, escapes its own support team"
    author: "AI Business"
    url: "https://aibusiness.com/verticals/waymo-car-filmed-as-it-gets-confused-by-cones-escapes-its-own-support-team"
    type: article
    note: "An illustration, not a finding. This is a news report with no investigation behind it: a vehicle confused by cones, incorrect guidance from the remote fleet response team, and a departure that neither the remote team nor the roadside assistant could prevent. Treat it as a description of the failure mode rather than as established fact."
  - id: idec-datasheet
    title: "IDEC emergency stop datasheet, describing ISO 13850 reset"
    author: "IDEC, hosted by Farnell"
    url: "https://www.farnell.com/datasheets/4129338.pdf"
    note: >-
      Secondary for the standard: read on pages 4 and 5 of an IDEC product
      brochure, a manufacturer's account of ISO 13850 rather than the standard
      itself. It quotes ISO 13850:2015 4.1.1.2 twice: “The emergency
      stop function must be available and operable at all times”, and “The
      emergency stop function shall be reset by intentional human action.
      Resetting of the emergency stop function shall be operated by
      disengagement of an emergency stop device.” The worked example adds the
      latching: “The NC contact does not move until the emergency stop switch
      latches (locks), allowing OFF operation and resetting only by the
      intended operation.”
  - id: schneider-iec-60204-faq
    title: "Schneider Electric FAQ on IEC 60204-1 actuator colours"
    author: "Schneider Electric"
    url: "https://www.se.com/ie/en/faqs/FA28043/"
    note: >-
      Secondary for the standard: a vendor FAQ quoting IEC 60204-1 (September 2021 version),
      10.2.1 and tables 2 and 3: “If a background exists immediately around the
      actuator, then this background shall be coloured YELLOW. The combination
      of a RED actuator with a YELLOW background shall only be used for
      emergency operation devices.” The standard’s own scope there is emergency
      operation devices, which covers emergency switching off as well as
      emergency stop.
  - id: incompliance-colours
    title: "Understanding Symbols: Emergency Stop"
    author: "Geoffrey Peckham, In Compliance Magazine"
    year: 2015
    url: "https://incompliancemag.com/understanding-symbols-emergency-stop/"
    type: article
    note: >-
      Secondary, and the sharpest wording of the reservation, quoting NFPA 79
      (2015) 10.7.3: “The RED/YELLOW color combination shall be reserved
      exclusively for emergency stop applications.” It also quotes EN/ISO 13850
      4.3.2 on where these controls go — “readily accessible and capable of
      non-hazardous actuation by the operator and others who could need to
      actuate them” — which is the standards’ own acknowledgement that the
      person who needs the stop is not always the operator.

openQuestions:
  - "How do autonomous mobile robot fleets handle a remote stop versus a stop on the robot itself, and who on the floor is allowed to trigger each? The industrial standards assume someone within reach of the machine, and a fleet managed from a control room doesn't guarantee that."
  - "Who gets the authority to stop a machine when no operator is present? A physical emergency control works because someone is standing at it. A driverless car on a public road is surrounded by people with no control at all, and it isn't clear what the equivalent is, or how to stop it being abused."
---

## Design considerations

- **Illustrative.** **Reserve the look of the stop control.** Red on yellow means emergency stop and nothing else, so someone who has never seen this machine still recognizes it.[cite:schneider-iec-60204-faq][cite:incompliance-colours]
- **Illustrative.** **Make the stop latch.** Once pressed, the machine stays stopped. Stopping shouldn't be something you have to keep doing.[cite:idec-datasheet]
- **Illustrative.** **Make the reset deliberate and local.** The machine can't decide on its own that the emergency is over; a person at the machine has to release it.[cite:idec-datasheet]
- **Speculative.** **Give the stop to the people who are there.** Industrial standards assume someone within reach of the machine. A fleet run from a control room, or a car with no driver, breaks that assumption, so the people nearby need a way to stop it too.

## In the field

**Observed · Driving.** The Cruise car at Fifth and Market stopped itself, then started again with a pedestrian underneath it, and nobody on the street had any way to intervene.[cite:dmv-cruise-suspension]

**Illustrative · Driving.** A Waymo car confused by traffic cones asked its remote assistance team for help and got the wrong guidance. It later pulled out, parked partly in the road, then drove off as a roadside assistant walked up to it. Neither the remote team nor the person standing next to it could stop it.[cite:ai-business-waymo]

*Based on a news report, not an investigation. It's here for the shape of the failure, not the detail: a machine that asked for help, got the wrong help, and then moved while the person responsible for it was close enough to touch it.*
