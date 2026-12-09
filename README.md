<h1><img src="[/public/icons/logo-64.png](https://github.com/lesliejohnson-io/calibrate/blob/main/public/icons/icon-64.png)" alt="" height="32"> Calibrate</h1>

A design review standard for interfaces where a person supervises an autonomous system. Sixteen patterns, each traced to an investigated failure.

https://calibrate.lesliejohnson.io

## What this is

Pattern libraries describe what to build. This one starts from what went wrong. Every pattern opens with an incident that an official body investigated and published, names the anti-pattern that incident exposed, and states the design rule that answers it.

Calibrate is aimed at autonomous systems with physical consequences, such as machines that move, lift, cut, or fly, and the people accountable for them. It is not a component library. A pattern is a structural answer to a recurring trust problem, not an implementation, so the same pattern may be met differently in different settings.

The patterns are grouped by the question each one answers.

- **Agreement**
  Before the machine acts, does the human agree?
  Setting scope, confirming intent, and telling real consent from a dismissed dialog.
  - 04 Appropriate Friction
  - 06 Intent Preview
  - 07 Capability Disclosure
  - 11 Readiness Check

- **Visibility**
  While it runs, can the human see and predict it?
  Showing state, intent and confidence, so the next move is never a surprise.
  - 02 The Glass Box
  - 05 Shared Mental Model
  - 14 Alert Triage
  - 15 Stop Anywhere
  - 16 Mode Awareness

- **Handoff**
  When control changes hands, is the human ready?
  Giving warning, rebuilding context, and not returning control mid-crisis.
  - 01 The Handoff
  - 12 Return of Control
  - 13 Operator-to-Operator Handover

- **Fallback**
  When the machine can't do the job, what happens?
  Degrading on purpose, and failing in a way a human can take over from.
  - 03 Graceful Degradation
  - 10 Explainable Fault

- **Drift**
  What is this doing to the human over time?
  Keeping skills alive, and catching trust that has crept too high or too low.
  - 08 Provenance Log
  - 09 Learning Loop

## How claims are sourced

Every claim carries one of four labels showing how well it is sourced.

| Label | Means |
| --- | --- |
| Observed | Checked against a real system or official record. |
| Cited | An original source is named, but it has not yet been read against the claim. |
| Illustrative | Known only from news reports or other secondary accounts. |
| Speculative | The library's own reasoning. A Speculative rule has an argument behind it, not a citation. |

Labels attach to individual claims, not whole pages, so one page can contain all four. A claim becomes Observed once its source has been read and matched.

Design considerations are mostly the library's own reasoning, so each section states that once and marks only the exceptions.

Sources are listed in `content/sources.yml`. The build fails if a page cites a source that is not in the manifest, and warns when a claim carries a label its source cannot support.

## Status

Sourcing and status are independent. Sourcing describes individual claims. Status describes a pattern's design content only.

- **draft.** Considerations, demos, or structure that are not yet settled.
- **reviewed.** Design content is settled and internally consistent.
- **stable.** Unchanged across a material revision and used in a real design review.

A reviewed pattern can still contain a Cited claim.

Only drafts are marked. An unmarked pattern is reviewed or stable. This follows the marking convention in `SPEC.md`: when a value is true of most items, display it only on the items where it is false.

## Changelog

`content/changelog.yml`. Entries are material (added, retired, checks-changed, reframed) or non-material (status, verified, sourcing, editorial). Material entries carry a consequence stating what changes for someone who used the previous version. Revision numbers are derived from the count of material entries and never stored.

## Corrections

Factual corrections are the most useful contribution here. If a page misstates what an investigation found, open an issue naming the page and the source that contradicts it.

## Running locally

Next.js 15 and React 19.

```
npm install
npm run dev
```

`npm run build` runs the source manifest check and fails on an unmanifested source. `npm run typecheck` and `npm run lint` are separate.

## Structure

| Path | What it holds |
| --- | --- |
| `app/` | Routes and page rendering |
| `components/` | Shared UI, including the evidence label and status tag |
| `content/` | The patterns, `sources.yml` and `changelog.yml` |
| `lib/` | Schema and build-time validation |
| `public/` | Static assets |
| `CLAUDE.md` | Working conventions for this repo |
| `SPEC.md` | What a pattern page must contain, and the marking conventions |

## License

CC BY 4.0. The patterns and everything written here can be used and adapted, including commercially, as long as Calibrate is credited.
