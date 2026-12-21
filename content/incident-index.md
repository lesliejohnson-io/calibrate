# Incident index

The opening incident each pattern is anchored to. One row per incident, one
incident per pattern.

The build reads one column, **Slug**, and checks it against the patterns
(`lib/incidents.ts`), the way `sources.yml` is checked:

- A pattern whose `anchorIncident.slug` is not a row here fails the build, and
  so do two patterns naming the same slug.
- A row here that no pattern names is a warning.
- A pattern whose anchor differs from the incident its opening story cites
  (the `incident:` tag in `content/sources.yml`) is a warning, and so is a
  card label whose year is not the slug's year.

Slugs are the ones `content/sources.yml` already uses. Do not invent new ones
here: add the `incident:` tag to the source first.

| Slug | # | Pattern | Question | Opening story | Date |
|---|---|---|---|---|---|
| santiago-2013 | 01 | The Handoff | Handoff | Alvia train at Santiago de Compostela | July 24, 2013 |
| patriot-2003 | 02 | The Glass Box | Visibility | Patriot missile battery | March 22, 2003 |
| royal-majesty-1995 | 03 | Graceful Degradation | Fallback | Royal Majesty cruise ship | June 10, 1995 |
| therac-1986 | 04 | Appropriate Friction | Agreement | Therac-25 radiation therapy machine | March 21, 1986 |
| asiana-2013 | 05 | Shared Mental Model | Visibility | Asiana Airlines Flight 214 at San Francisco | July 6, 2013 |
| cali-1995 | 06 | Intent Preview | Agreement | American Airlines Flight 965 at Cali | 20 December 1995 |
| williston-2016 | 07 | Capability Disclosure | Agreement | Autopilot runs on a road it wasn't built for | May 7, 2016 |
| tempe-2018 | 08 | Provenance Log | Drift | A test car's log records what it saw, second by second | March 18, 2018 |
| zeebrugge-1987 | 09 | Learning Loop | Drift | Herald of Free Enterprise | March 6, 1987 |
| nogales-2006 | 10 | Explainable Fault | Fallback | CBP Predator B drone | April 25, 2006 |
| freeman-2015 | 11 | Readiness Check | Agreement | Robotic heart surgery at the Freeman Hospital | February 23, 2015 |
| forklift-2015 | 12 | Return of Control | Handoff | Driverless forklift at a bottling plant | December 9, 2015 |
| piper-alpha-1988 | 13 | Operator-to-Operator Handover | Handoff | Piper Alpha oil platform | July 6, 1988 |
| tmi-1979 | 14 | Alert Triage | Visibility | Three Mile Island Unit 2 | March 28, 1979 |
| cruise-2023 | 15 | Stop Anywhere | Visibility | A Cruise robotaxi at Fifth and Market | 2 October 2023 |
| mont-sainte-odile-1992 | 16 | Mode Awareness | Visibility | Air Inter Flight 148 at Mont Sainte-Odile | January 20, 1992 |
