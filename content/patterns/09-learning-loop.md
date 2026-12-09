---
number: 9
name: "Learning Loop"
intent: "What operators notice in the field (oddities, near-misses, workarounds) is easy to report, reaches the people who can change the machine, and visibly leads to changes. This is how After feeds back into Before."
# The index card's line (redesign-handoff.md §2). Drafted on the redesign
# canvas, 2026-11-05 — not yet reviewed.
cardIntent: "What operators notice in the field reaches the people who can change the machine, and visibly does."

moment: after
trustJobs: [recover]
risk: critical
reversibility: irreversible
autonomy: [1, 4]
domains: [maritime, aviation]

status: reviewed
updated: "2026-12-09"

steps:
  - title: "Operator notices"
    detail: "An oddity, a near-miss, a workaround"
  - title: "Reporting is easy"
    detail: "Low effort, and no blame attached"
  - title: "It reaches who can change it"
    detail: "Engineering and training, not just the file"
    key: true
  - title: "Something changes"
    detail: "The machine, the procedure or the training"
  - title: "The loop closes visibly"
    detail: "Reporters can see what their report changed"

# The mechanism's real shape (lib/diagram.ts). It replaces the row of
# steps on the page, notes included; `steps` above is no longer shown here.
diagram:
  elements:
    - { type: event, id: "01", title: "Operator notices", note: "An oddity, a near-miss, a workaround" }
    - { type: box, id: "02", title: "Reporting is easy" }
    - { type: box, id: "03", title: "It reaches who can change it", key: true }
    - { type: box, id: "04", title: "Something changes" }
    - { type: box, id: "05", title: "The loop closes visibly" }

antiPattern: "Reported and Forgotten"

interface:
  component: learning-loop

# The demo invents its bridge: the sailing counter, the status track and the
# three-sailing count are written for this page.
demoNote: "Simplified illustration."

cautionaryTale:
  title: "Herald of Free Enterprise"
  date: "March 6, 1987"
  place: "Zeebrugge, Belgium"
  story: >-
    On 6 March 1987 the ferry Herald of Free Enterprise left Zeebrugge with
    her bow doors open and capsized four minutes past the outer mole. At
    least 188 people died.

    The doors were open because the assistant bosun was asleep in his cabin
    and nobody checked. It was not the first time. The court found that
    before this sailing there had been no fewer than five occasions when one
    of the company's ships had put to sea with bow or stern doors open. Some
    were known to management, who had not drawn them to the attention of the
    other masters. The master of the Herald told the court that had he been
    told, he would have required a report that the doors were closed.

    The fix had already been asked for. In June 1985 a master of the Pride of
    Free Enterprise wrote to the company's Chief Marine Superintendent
    proposing indicator lights on the bridge, since there was no indication
    there of whether the most important watertight doors were closed. The
    Chief Marine Superintendent circulated the memo among managers for
    comment. The court set out the four replies verbatim (paragraph 18.5):
    “Do they need an indicator to tell them whether the deck storekeeper is
    awake and sober? My goodness!!” “Nice but don’t we already pay
    someone!” “Assume the guy who shuts the doors tells the bridge if there
    is a problem.” “Nice!”

    Two more masters asked again in 1986. The answer that October was that
    the project was unnecessary, that if the doors were left open the person
    responsible should be disciplined, and that bridge indication was a no
    go.

    Indicator lights were fitted to the rest of the fleet within days of the
    capsize. The court found that if the 1985 suggestion had been taken
    seriously, the lights might have been fitted in early 1986, and this
    disaster might well have been prevented.
  sourceId: sheen-report

# Evidence labels for the opening story, the anti-pattern and the demo,
# which have no lead-in of their own to carry one.
evidence:
  tale: observed
  antiPattern: speculative
  demo: cited

therefore: >-
  Make reporting cheaper than staying silent, route every report to someone
  who can change the machine, the procedure or the training, and show the
  reporter what changed.

without:
  steps: ["Crew learns something", "It goes in a log", "Next crew starts blind"]
  caption: "The problem is known, named, and raised by the people closest to it. It is answered, and the answer is no. The cost of acting is weighed against the cost of nothing happening, and nothing happening wins, because it appears in no budget. The next report meets the same answer, and the people making it learn what reporting is worth."

with:
  steps: ["Crew reports", "It reaches the engineers", "The machine or procedure changes"]
  caption: "The loop closes where the reporter can see it."

related:
  - slug: provenance-log
    type: complements
    note: "The log is the record of what the machine did; the loop is what carries what the operator noticed. Neither substitutes for the other, and an investigation usually needs both."
  - slug: glass-box
    type: complements
    note: "Logged overrides are the richest input this loop has: repeated disagreement in the same situation is the clearest sign the machine is wrong."

sources:
  - id: ntsb-a-07-70
    title: "Safety Recommendation A-07-70 through -86 (to U.S. Customs and Border Protection)"
    author: "National Transportation Safety Board"
    year: 2007
    url: "https://www.ntsb.gov/safety/safety-recs/RecLetters/A07_70_86.pdf"
    type: incident-report
    note: "Observed. Letter dated 24 October 2007, from the NTSB's investigation of the 25 April 2006 Predator B accident near Nogales; read in full. The crash site within 100 yards of a house (p. 2). The two nearly identical consoles, and the condition lever that locks the camera iris on PPO-2 and closes the fuel valve once PPO-2 has control (pp. 2–3). The lockup checklist, the transfer without it, and the fuel shutoff commanded on transfer (p. 4). The blank heads-up display, the unprioritised warnings on the heads-down display, the single tone for all fault conditions, the restart that a quick diagnosis should have allowed, and the system's failure to diagnose a lockup (pp. 4–5). The lost-link profile ending in a crash along the route (pp. 5–6). Battery power, the shed satellite link and transponder, and the descent below the TFR (pp. 6–7). Nine lockups in three months, two that day, power cycling, no traced source, and no logged corrective action (p. 9). Recommendations A-07-71 and -72 (p. 13). The accident brief, CHI06MA121, is a separate document and has not been read."
  - id: sheen-report
    title: "mv Herald of Free Enterprise: Report of Court No. 8074, Formal Investigation"
    author: "Department of Transport; the Hon. Mr Justice Sheen, Wreck Commissioner"
    year: 1987
    url: "https://assets.publishing.service.gov.uk/media/54c1704ce5274a15b6000025/FormalInvestigation_HeraldofFreeEnterprise-MSA1894.pdf"
    type: incident-report
    note: "Observed. Dated 24 July 1987, with an addendum of September 1987 (to 19.6). The formal investigation, the investigating body. Read in part: 1.1, sections 10 to 21 and the Questions and Answers. 1.1: left Zeebrugge, passed the outer mole at 18.24, capsized about four minutes later. Questions and Answers, Q1 and Q2(b): put to sea with the bow doors open; at least 188 lives lost. 10: the assistant bosun asleep in his cabin. 12.3: the master did not ask whether the ship was secure and received no report. 12.4: no fewer than five earlier occasions with bow or stern doors open, some known to management and not passed to other masters; the master would have required a report. 16.1: Mr Develin Chief Marine Superintendent until he became a director in 1986. 18.4: the June 1985 memorandum from the Pride of Free Enterprise proposing indicator lights, there being no indication on the bridge. 18.5: the memorandum circulated for comment, the four replies, and the finding that lights might have been fitted in early 1986 and the disaster might well have been prevented. 18.6 and 18.7: the 1986 requests and the 21 October 1986 reply. 18.8: lights fitted to the remaining ships within days of the disaster. The four replies are quoted verbatim from 18.5, reused under the Open Government Licence with attribution; the managers who wrote them are not named. 18.4 names the memo's writer only as Captain Blowers of the Pride; the report describes him as Senior Master of the Pride elsewhere (17.3, 19.4), both for memos of 1982. The gov.uk copy linked here is byte-identical to the MAIB-hosted copy that was read."
  - id: bea-af447
    title: "BEA Final Report — Air France Flight AF447, Rio de Janeiro to Paris"
    year: 2012
    url: "https://www.faa.gov/sites/faa.gov/files/f-cp090601.en_.pdf"
    type: incident-report
    note: "Observed. Section 1.17.1.5.3.1 records nine incidents in the Air France A330/A340 fleet's air safety reports associated with unreliable indicated airspeeds between May 2008 and March 2009, all in cruise between FL310 and FL380, seven of which mentioned stall-warning activation. A note adds that after the accident Air France analysed recorded flight parameters and identified six further incidents that had never been raised in a report at all, whose maintenance write-ups described the characteristic symptoms only partially or not at all. Section 2.4 concludes that feedback from in-service events made it impossible to analyse the repeated failure to apply the unreliable-airspeed procedure in advance, and the causal factors name the feedback mechanisms that made it impossible to identify that repeated non-application and remedy it."
  - id: asrs-briefing
    title: "ASRS Program Briefing"
    author: "NASA Aviation Safety Reporting System"
    url: "https://asrs.arc.nasa.gov/docs/ASRS_ProgramBriefing.pdf"
    type: talk
    note: "Observed. NASA and the FAA established the ASRS in 1975 and report intake began in 1976: voluntary, confidential and non-punitive, held by NASA rather than the authority that enforces. Intake runs at about 2,329 reports a week on data through December 2025. Reports come back out as safety alerts and CALLBACK, published monthly since 1979 — the visible far end of the loop, and the reason pilots keep filing."
  - id: amershi-2019
    title: "Guidelines for Human-AI Interaction"
    author: "Saleema Amershi et al."
    year: 2019
    url: "https://www.microsoft.com/research/blog/guidelines-for-human-ai-interaction-design/"
    type: paper
    note: "CHI 2019. Guideline 15 is to encourage granular feedback during regular interaction — the intake half of this pattern, stated for software."

openQuestions:
  - "The research files this as After → Before, which is the whole point of it, but a pattern carries exactly one moment in this library. It sits under After and over time, and the Before half shows up only in the prose."
  - "What closing the loop visibly actually takes. The ASRS publishes back to the whole profession rather than to the individual reporter, which may be why it works — but it is not obvious that per-reporter feedback would scale, or that it is what reporters want."
---

## Design considerations

- **Cited.** **Make reporting cost less than silence.** One step, from where the work happens, with no blame.[cite:asrs-briefing]
- **Speculative.** **Route to someone who can change it.** A report that only reaches a file is a record, not a loop.
- **Speculative.** **Count repeats, not just reports.** Group similar reports so a pattern shows up as one.
- **Cited.** **Close the loop visibly.** Show reporters what changed, or why nothing did. People stop reporting when reports vanish.[cite:asrs-briefing]
- **Speculative.** **A closed loop counts the refusals.** A report that reaches the right desk and is declined has been handled, not heard. **Observed.** On the Herald the request for bridge indicators was raised by three masters across sixteen months; it was circulated for comment and dismissed in 1985, and refused in October 1986.[cite:sheen-report] **Speculative.** Track declines alongside reports: a channel that answers no every time teaches what a channel that never answers teaches.
- **Speculative.** **Treat workarounds as reports.** A workaround means the design failed quietly.

## In the field

**Cited · Maritime.** [Herald of Free Enterprise](#tale) (1987). Requests for bridge door indicators were dismissed before the capsizing.[cite:sheen-report]

**Observed · Aviation.** Air France 447. Repeated unreliable-airspeed events were reported, but the feedback never reached training.[cite:bea-af447] It is the opening story on [Graceful Degradation](/patterns/graceful-degradation).

**Observed · Aviation.** NASA ASRS. Confidential, non-punitive reporting, analyzed and published back to pilots through CALLBACK.[cite:asrs-briefing]

**Observed · Aviation.** **CBP Predator B, Nogales, 2006.** The ground control station had locked up nine times in the three months before the crash, twice on the morning of the flight. Each was cleared by cycling the power. Nobody traced the source, and the maintenance log recorded no corrective action for the lockup six days earlier.[cite:ntsb-a-07-70] **Speculative.** A fault accepted as routine stops being reported as a fault.

## Notes

The hard part is not intake, it is the two ends. At the front, reporting has to cost less than silence, which is why the ASRS is confidential, non-punitive and sits with NASA rather than with the authority that could act on what it reads.[cite:asrs-briefing] At the back, something has to visibly change, and the people filing reports have to be able to see that it did. A loop whose far end is invisible is indistinguishable from a suggestion box, and it gets used like one.

Air France's A330/A340 fleet filed nine unreliable-airspeed reports between May 2008 and March 2009, and after AF447 the airline went back through recorded flight parameters and found six more incidents that had never been reported at all.[cite:bea-af447] The BEA's causal factors name the feedback mechanisms directly: they made it impossible to identify that crews were repeatedly not applying the procedure, and to remedy it.[cite:bea-af447]

An indicator light was never the hard part. The hard part was getting the request to someone who could install one, and showing the masters it had happened.
