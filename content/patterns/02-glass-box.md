---
number: 2
name: "The Glass Box"
intent: "The machine shows the reasons behind its decision, not just the decision, so the operator can check it, trust it or override it."
# The index card's line (redesign-handoff.md §2). Drafted on the redesign
# canvas, 2026-11-05 — not yet reviewed.
cardIntent: "The machine shows its reasoning, not just its output, so operators can trust or override it with context."

moment: during
trustJobs: [know, calibrate]
risk: elevated
reversibility: costly
autonomy: [2, 4]
domains: [defense]

status: reviewed
updated: "2026-12-09"

steps:
  - title: "Inputs"
    detail: "Sensors, history, thresholds"
  - title: "Inference"
    detail: "Model weighs the evidence"
  - title: "Recommend + why"
    detail: '"X, because of A, B and C"'
    note: "Surface the drivers: sensor confidence, historical match, and which threshold was breached."
    key: true
  - title: "Operator judges"
    detail: "Agree, question or override"
  - title: "Decision logged"
    detail: "With the reasons behind it"
    note: "Overrides feed back, so disagreement becomes signal instead of noise."

# The mechanism's real shape (lib/diagram.ts). It replaces the row of
# steps on the page, notes included; `steps` above is no longer shown here.
diagram:
  elements:
    - { type: event, id: "01", title: "Inputs", note: "Sensors, history, thresholds" }
    - { type: box, id: "02", title: "Inference" }
    - { type: box, id: "03", title: "Recommend + why", key: true, note: "Surface the drivers: sensor confidence, historical match, and which threshold was breached." }
    - { type: box, id: "04", title: "Operator judges" }
    - { type: box, id: "05", title: "Decision logged", note: "Overrides feed back, so disagreement becomes signal instead of noise." }

antiPattern: "Verdict Without Reasons"

interface:
  component: glass-box

# The demo is an autonomous truck in a warehouse bay, not a Patriot battery:
# invented readouts standing in for a real incident, so it says so. The
# cage's unanswered tag stands in for the Tornado's IFF.
demoNote: "Simplified illustration."

cautionaryTale:
  title: "Patriot missile battery"
  date: "March 22, 2003"
  place: "Kuwait"
  story: >-
    A British Tornado was flying back to base after a mission over Iraq when a
    US Patriot missile battery's computer classified it as an incoming
    anti-radiation missile, a weapon that homes in on radar. The aircraft's
    identification system wasn't working, and the criteria programmed into the
    Patriot for that kind of missile were broad enough to include it. The
    battery's crew, following their rules of engagement for self-defense,
    fired. Both crew on board the Tornado were killed.
  sourceId: [mod-zg710, hansard-zg710]

therefore: >-
  Show the few reasons behind each recommendation, in terms the operator can
  check against what they can see, and record what they override.

without:
  steps: ["Black-box model", "Verdict only", "Blind accept or ignore"]
  caption: |
    The Patriot's criteria for an anti-radiation missile were “very broad”,
    the Tornado's IFF gave no response, and the crew had about one minute to
    decide. They had been “trained to react quickly, engage early and to trust
    the Patriot system”.[cite:mod-zg710][cite:hansard-zg710] An answer without reasons leaves
    only two choices, trust it completely or ignore it, and under time
    pressure people trust it.

with:
  steps: ["Model + evidence", "“X, because…”", "Informed decision"]
  caption: "Operators check the reasoning against what they see, and override when the machine is missing something."

related:
  - slug: learning-loop
    type: complements
    note: "The reasons are what make an override meaningful. Recording which reason the operator disagreed with is what turns repeated disagreement into a signal the model is wrong."

openQuestions:
  - "How much reasoning fits into seconds? The Patriot crew had very little time; a glass box that needs reading may not help when the decision has to be instant."
  - "Can explanations make over-trust worse? A plausible-sounding reason can make people agree faster, not check harder. The research on this is mixed."

sources:
  - id: chen-2014
    title: "Situation Awareness–Based Agent Transparency"
    author: "Jessie Y. C. Chen et al."
    year: 2014
    url: "https://apps.dtic.mil/sti/pdfs/ADA600351.pdf"
    type: paper
    note: "The core framework: three levels of transparency. Level 1 is what it is doing and its plan, level 2 is why, level 3 is what it projects will happen and how uncertain it is."
  - id: boyce-2015
    title: "Agent Transparency for an Autonomous Squad Member"
    author: "Michael Boyce, Jessie Y. C. Chen, Anthony Selkowitz and Shan Lakhmani"
    year: 2015
    url: "https://apps.dtic.mil/sti/tr/pdf/ADA616862.pdf"
    type: paper
    note: "An applied study of transparency displays for an autonomous robot teammate, and their effect on trust and situation awareness."
  - id: lee-see-2004
    title: "Trust in Automation: Designing for Appropriate Reliance"
    author: "John D. Lee and Katrina A. See"
    year: 2004
    url: "https://journals.sagepub.com/doi/10.1518/hfes.46.1.50_30392"
    type: paper
    note: "Why showing reasoning matters: trust should be calibrated to capability. The purpose, process and performance dimensions map directly onto what a glass box exposes."
  - id: norman-1990
    title: "The “Problem” of Automation: Inappropriate Feedback and Interaction, Not “Over-Automation”"
    author: "Donald A. Norman"
    year: 1990
    url: "https://ntrs.nasa.gov/api/citations/19900004678/downloads/19900004678.pdf"
    type: paper
    note: "The problem is not automation itself but inadequate feedback to the operators supervising it."
  - id: mod-zg710
    title: "Military Aircraft Accident Summary: Royal Air Force Tornado GR Mk4A ZG710"
    author: "UK Ministry of Defence, Directorate of Air Staff"
    year: 2004
    url: "https://assets.publishing.service.gov.uk/media/5a78e39b40f0b62b22cbd9a5/maas03_02_tornado_zg710_22mar03.pdf"
    type: incident-report
    note: "Observed. The RAF Board of Inquiry summary. The source for the broad classification criteria — “based on the many different Anti-Radiation Missiles available worldwide, and were therefore very broad” — the absent IFF response, the self-defence Rules of Engagement, and the finding that the crew “had about one minute to decide whether to engage” and that “if the crew had delayed firing, ZG710 would probably have been reclassified as its flight path changed”."
  - id: hansard-zg710
    title: "Tornado GR4A ZG710 (Accident Summary) — written statement, 14 May 2004"
    author: "Ivor Caplin, Parliamentary Under-Secretary of State for Defence"
    year: 2004
    url: "https://api.parliament.uk/historic-hansard/written-statements/2004/may/14/tornado-gr4a-zg710-accident-summary"
    type: incident-report
    note: "The statement to the Commons presenting the Board's findings: the Patriot battery “in following its self-defence rules of engagement, misidentified Tornado ZG710 as a hostile anti-radiation missile and engaged it”, with contributory factors including the IFF failure and rules of engagement “not sufficiently robust to prevent a friendly aircraft without a functioning IFF system being classified as an anti-radiation missile”."
---

## Design considerations

- **Speculative.** **Give a few reasons, not the whole model.** Dumping everything into the interface produces the same rubber-stamping as showing nothing, so the reasons have to be few and specific to the decision in front of the operator.
- **Speculative.** **Make every reason checkable.** Each one should be something the operator can compare with what they can see or know. A blocked camera means something to a person standing in the aisle; a confidence score on its own does not.
- **Speculative.** **Show how sure the machine is about each reason.** **Cited.** A confident answer resting on one weak input should look different from one resting on several strong ones — the projection level of the transparency model is where that uncertainty belongs.[cite:chen-2014]
- **Speculative.** **Say what else the evidence fits.** **Observed.** "No identification reply" also fits a friendly aircraft with a broken transponder, which is what it was.[cite:mod-zg710] **Speculative.** Naming the alternative is often the most useful reason of all.
- **Speculative.** **Record what operators override.** Repeated disagreement in the same situation is the clearest sign the model is wrong, which is what [Learning Loop](/patterns/learning-loop) does with it.

## In the field

**Observed · Defense.** [The Patriot battery and Tornado ZG710](#tale): the classification criteria were "very broad", the aircraft's IFF did not reply, and the crew had about a minute to decide. The Board found that with a wider picture of the airspace they "would then have been more likely to identify ZG710 as a friendly track, albeit one without a working IFF" — the reasons existed, but not where the crew could reach them.[cite:mod-zg710]

## Notes

An explanation only helps if the operator can check it against something they can see for themselves.
