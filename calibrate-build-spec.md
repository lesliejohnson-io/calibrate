# Calibrate — build spec

Implementation spec for reformatting calibrate.lesliejohnson.io to the design agreed on
21 December 2026. The site deploys from Vercel to that custom domain; the vercel.app address
is the same deployment.

**This supersedes `redesign-handoff.md`.** That file describes a fifteen-pattern site
grouped by moment (before, during, transition, failure, after), with a thumbnail system
and a right-hand table of contents. None of that is the live standard and none of it is
the target. Archive or delete it; do not reconcile against it.

**Repo rule:** make the changes, do not commit and do not push. Leslie commits.

**Reference implementations.** Three static HTML files accompany this spec. They are the
source of truth for layout, spacing and interaction. Read them before writing code, and
port from them rather than re-deriving from this prose.

| File | What it shows |
|---|---|
| `reference-home.html` | Home: hero, problem pills, filter row, pattern grid, evidence calibration |
| `reference-pattern-page.html` | Pattern page: dark opening, margin notes, mechanism diagram, two-column endnotes |

---

## 1. What changes

### Removed
- The sixteen black geometric thumbnails, and the square/circle/diamond grammar on cards.
- Reticle corner brackets on panels.
- The right-hand "On this page" rail on pattern pages. Its column now carries citations.
- Grouping headers on the home grid. The five questions became filters.
- The word "Therefore" as a label above the pattern statement.
- The Coverage view entirely. It was a maintainer's report, not part of the site.
- Inter Tight.

### Added
- Archivo as the display face, with a display kern map.
- A full-bleed dark opening block on pattern pages.
- Tufte-style margin notes carrying standard clause numbers.
- An SVG mechanism diagram with a real branch and merge.
- Two-column endnotes in a closing band.
- Problem pills on the home page that filter the grid.
- A calibration-of-evidence element on each pattern card.

---

## 2. Tokens

```css
--ground:#FAF9F4;        /* page */
--surface:#FFFFFF;       /* cards, panels */
--instrument:#0A0A0A;    /* header, footer, hero, phosphor demos */
--band:#F0EEE7;          /* closing band behind endnotes */
--ink:#141414;
--text-2:#2E2E2B;
--text-3:#45453F;
--muted:#5E5E5A;
--line:#DEDED9;
--border:#E3E3DE;
--border-strong:#D4D4CE;
--fault:#C2410C;         /* risk and irreversibility only, always paired with a shape */
/* phosphor -- the repo's own values; only the glass changed */
--p-green:#5BFF85;   /* main ink */
--p-mid:#2FC45C;     /* mid ink */
--p-dim:#23A84E;     /* dim labels */
--p-amber:#FFC24D;   /* alarm */
```

There is **one dark**. The header, footer, hero and the phosphor demo panels all use
`--instrument`. The demo glass moves from a green-black `#070907` to `--instrument`; the
phosphor inks themselves do not change. Earlier drafts of this spec carried eyeballed ink
values that cost the dim labels a quarter of their contrast (6.45 to 4.67). The values above
are the repo's. An earlier version used navy `#002147` for the header; it clashed with the
demo panels because navy is a blue-black and the demo is neutral. Do not reintroduce a
second dark.

Colour encodes one dimension: risk and irreversibility, via `--fault`, always paired with a
shape. It does not encode which question a pattern belongs to. This follows the standard's
own rule in Alert Triage consideration 2.

Radius is **0** on cards, panels and the closing band. Pills keep `border-radius:999px`;
the contrast between round controls and square containers is intentional.

---

## 3. Type

Load via `next/font/google`: Archivo (600, 700), Inter (400, 500, 600), JetBrains Mono (400, 500).

| Role | Face | Notes |
|---|---|---|
| Display | Archivo | Pattern names, hero headline, section heads, card names |
| Body | Inter | All prose |
| Apparatus | JetBrains Mono | Labels, numbers, eyebrows, filters, facts readout, citations, demos, diagram |

### Pattern name sizing

Names range from 13 to 29 characters and cannot share one size. Set a class from the
name length:

```css
.phero h1.len-s{--h1:clamp(50px,9.2vw,124px)}  /* <=14 chars */
.phero h1.len-m{--h1:clamp(44px,7vw,92px)}     /* 15-22 chars */
.phero h1.len-l{--h1:clamp(38px,5.2vw,68px); line-height:1.0}  /* 23+ */
```

Unhandled, "Operator-to-Operator Handover" renders three lines at 332px against Alert
Triage's 111px.

### Display kerning

Archivo sets `r` followed by `t` tighter than neighbouring pairs at display size. This is
in the face's own kerning, not a side effect of tracking: it persists at zero tracking.
Measured at 118px, weight 700, −0.035em tracking, `rt` has 0px of ink gap where `ri` has 4px.

```js
const KERN={'rt':'0.016em'};
```

Applied by wrapping the first glyph of the pair in a span carrying that letter-spacing.
See `reference-pattern-page.html`.

`Tr` measures equally tight but is deliberately **not** corrected. The T's crossbar already
creates optical space the pixels do not see, and opening it numerically reads as "T riage".
Equal measured gaps are not equal optical gaps. Extend `KERN` by eye, not by measurement.

### Copy

"human-machine" takes a **hyphen**, not an en dash. This follows the convention of the
field (human-computer interaction, human-robot interaction).

---

## 4. Home page

Full-width sections, inner container `max-width:1300px; padding:0 40px`.

1. **Header** on `--instrument`, sticky. Logo mark in white, nav in `#9E9E98`.
2. **Hero** on `--instrument`, centred, 66px top padding.
   - H1 Archivo 700, `clamp(40px,6.6vw,86px)`, line-height .98, tracking −.035em, max 15ch.
   - Lede 18px, `--onDark` at 86% opacity, max 62ch.
   - Meta: `Updated YYYY-MM-DD` in mono. **No pattern count** — the lede already says sixteen.
   - Mono label `START FROM WHAT IS GOING WRONG`, then the problem pills.
3. **Controls bar**, sticky below the header, hairline bottom. Filter pills only.
4. **Grid**: `repeat(4,1fr)`, gap 16px. Falls to 3 at 1120px, 2 at 860px, 1 at 560px.

Sixteen patterns at four across is four even rows. **Do not group the grid by question** —
the counts are 4/5/3/2/2 and grouping produces ragged half-rows. The filters carry the
grouping instead.

### Problem pills

Pre-written problems, not topics. Clicking one filters the grid and writes a result line
above it: `3 patterns answer "Operators ignore our alarms"` with a clear control. The
result line is **empty when nothing is filtered**.

The mapping below is hand-written and needs Leslie's review before it ships.

| Problem | Patterns |
|---|---|
| Operators ignore our alarms | 14, 10, 16 |
| Nobody can tell who is in control | 16, 01, 12, 05 |
| We can't stop it cleanly | 15, 12, 03 |
| It fails without saying so | 10, 03, 02 |
| Operators trust it more than they should | 07, 02, 06, 04 |
| The operator is not ready when it hands over | 11, 01, 13 |
| We cannot reconstruct what happened | 08, 09 |

Seven pills, wrapping 4 + 3 with the container at `max-width:1040px`. All sixteen patterns are
reachable from at least one pill; an earlier six-pill set left 04, 05 and 15 unreachable, with
Stop Anywhere the worst omission since "we can't stop it cleanly" is among the commonest real
complaints about autonomous equipment.

### Card

```
04                                    mono 11.5, muted
Appropriate Friction                  Archivo 650, 18px
Before a high-stakes action...        14px, --text-3
[calibration of evidence]             see §5
2 observed · 1 cited · 1 speculative  mono 10
Three Mile Island, 1979               mono 10, muted (only where an incident exists)
AGREEMENT · 6 CHECKS                  mono 10, uppercase
```

Whole card is the link. `min-height:186px`, flex column, evidence block pinned with
`margin-top:auto`.

---

## 5. Calibration of evidence

The graphic on each card, and the reason the element exists: a standard about calibrated
trust, calibrating its own claims.

**It measures claims, not sources.** Evidence labels attach to the entries in "In the
field" (Observed, Cited, Speculative). A source can back several claims. The pattern page
already separates these: the facts strip reads `3 observed · 1 cited` next to `Sources 7`.

```
[████ obs ][██ cit ][█ ill ][        empty        ]   track, 8px
├────┬────┬────┬────┤                                 graduated scale
```

- **The filled length is the score.** Each segment is as wide as its own weighted
  contribution, so the bar's right edge lands exactly where the reading is. Speculative
  contributes nothing and therefore has no width. The empty remainder of the track is the
  deficit.
- There is no separate marker. An earlier version had a composition bar that always filled the
  track plus a pointer on a scale below it, and horizontal position meant two different things
  at once: proportion of the mix in the bar, weighted score on the scale. The eye read the
  bar's extent as a value, so a pattern with two illustrative claims showed a full-width bar
  beside a pointer at 30 per cent. That violated this library's own rule in Alert Triage
  consideration 2, one coding technique carrying one dimension. **Do not reintroduce the
  pointer.**
- Segments run strongest first: observed `--ink`, cited `#8E8E88`, illustrative `#C2C2BA`.
  Value descends left to right, so the bar grows from its firmest evidence outward.
- Under 3 claims the fill drops to 45 per cent opacity: a reading that is full but should not
  be leaned on. The claim count leads the caption.
- Element width 148px. Full markup in `reference-home.html`.

**The weights follow from the README's own definitions**, which list the labels strongest
first: Observed is checked against a record, Cited names a source not yet read against,
Illustrative is secondary accounts only, Speculative is the library's own reasoning. 1.0 /
0.6 / 0.3 / 0 preserves that ordering with even spacing. They are not derived from anything
stronger than that, so they remain adjustable.

**Scope: the calculation reads In the field, and nothing else.** Settled 21 December 2026
after an audit of all sixteen pattern files.

The reason is not that other labels are unavailable. Design considerations are labelled
per-item in the markdown — 52 of 84 items open with Speculative — and the page is what
collapses them into one printed statement. Opening story, anti-pattern and demo each take a
label from frontmatter. All of those could be counted.

They are not counted because **the scale measures empirical claims, not normative rules.**
"The depth alarm was found set to zero metres" is a claim about the world, and Observed,
Cited, Illustrative and Speculative are meaningful grades of how well it is sourced. "Define
levels by what the operator must do" is a design rule. It is Speculative because that is the
correct category for a rule, not because sourcing it failed. A rule cannot be observed.
Counting rules on a sourcing scale would penalise a pattern for being a pattern.

In the field is the one section where every label sits on a single empirical claim. Frontmatter
labels describe whole sections rather than claims, so they are out for the same reason.

Patterns with no In the field section have nothing to calibrate, and the element is hidden
rather than shown at zero. That is a content gap, and it belongs in the worklist.

**Expected spread.** The sample mixes in the reference file are invented and uniform, so they
cluster. Real data may or may not spread. If it does not, that is a true reading rather than a
broken graphic: the element's job is to surface outliers, not to look varied. If every pattern
genuinely lands in the same place, drop the scale and keep the segments.

---

## 6. Pattern page

Three zones: a content column, a margin column for notes, and full-width figures.

```css
--col:680px; --margin-col:236px; --gap:52px;
```

1. **Dark opening block**, full-bleed `--instrument`, merging with the header.
   Breadcrumb, mono eyebrow `Pattern 14 · Visibility`, the name at display size, then the
   rule statement at `clamp(18px,2vw,23px)` in Inter, max 52ch. The facts readout runs along
   the bottom above a `#2A2A26` hairline, fields separated by vertical rules.

   **The rule statement is the page's thesis and comes before everything else.** It is not
   labelled. Earlier versions set it in a narrow right column halfway down the page, below
   the anti-pattern, which made the thing being argued against outrank the thing being
   argued for.

2. **The incident** — 2px ink left rule, name plus evidence tag, mono date and place.
3. **Anti-pattern** — white panel, mono `--fault` label.
4. **Demo** — full-width phosphor panel on `--instrument`. No corner brackets.
5. **Mechanism** — SVG diagram, white panel. Not a row of boxes: it has a branch and a merge.
   Diamond for the incoming signal, squares for machine steps, circle for the operator, solid
   triangle arrowheads. Step 02 inverted as the key moment.
6. **Design considerations** — numbered, hairline between, rule in Archivo on its own line,
   the why beneath. Every standard clause number goes to the margin, never inline.
7. **In the field** — evidence tag above each entry at the left margin so the labels stack
   into a scannable column.
8. **Related patterns**, then the closing band.

### Margin notes

```css
.hasnotes{position:relative}
.notes{position:absolute; top:4px; left:calc(var(--col) + var(--gap)); width:var(--margin-col)}
```

Positioned per block, **not floated**. Floats make notes from one item stack up beside the
previous one. Below 1060px they become static blocks with a 2px left rule.

Margin notes carry clause pointers (`NUREG-0700 §4.2.6.1-2`). The endnotes carry the works.
Nothing appears in both.

### Figures

```css
figure.wide{width:calc(var(--col) + var(--gap) + var(--margin-col)); max-width:none}
```

`max-width` does not work here — the parent article is 680px and a child cannot exceed it.
This is why the demo and mechanism were silently narrow in earlier builds.

### Closing band

Sources and Open questions sit together on `--band`, spanning the full three-zone width.

Endnotes are **two columns**, `column-gap:48px`, `break-inside:avoid`, hanging numbers, and
**no rules between entries** — whitespace alone separates them. A centred mono `SOURCES`
label over a hairline, no large heading. The kind label (Standard, Incident, Talk) opens the
meta line rather than sitting right-aligned, which does not survive a half-width column.

---

## 7. Data schema

Added to the per-pattern object:

```ts
interface PatternEvidence {
  observed: number;      // checked against a real system or official record
  cited: number;         // original source named, not yet read against the claim
  illustrative: number;  // known only from news or other secondary accounts
  speculative: number;   // the library's own reasoning
}

interface Pattern {
  evidence: PatternEvidence;
  anchorIncident?: string;   // "Three Mile Island, 1979"
  checksCount?: number;      // from the review rubric
  // existing fields unchanged
}
```

Plus a problem map for the pills:

```ts
const PROBLEMS: { question: string; patterns: string[] }[]
```

### Data that exists

| Pattern | Evidence | Incident | Checks |
|---|---|---|---|
| 14 Alert Triage | 3 observed, 1 cited, 0 illustrative, 1 speculative | Three Mile Island, 1979 | 6 |
| 01 The Handoff | — | Santiago de Compostela, 2013 | 6 |
| 11 Readiness Check | — | Freeman, 2015 | 6 |
| 12 Return of Control | — | Forklift incident, 2015 | 6 |

The other twelve carry sample values in the reference files. **Do not ship sample evidence
data.** Either wire real counts or hide the element for patterns that lack them.

---

## 8. Open

- Evidence counts for twelve patterns.
- Whether Speculative enters the calculation (§5).
- Review the problem-to-pattern mapping (§4).
- Incident slugs are still not real keys in `incident-index.md`.
- `calibrate-review-rubric.md` resolves moments before patterns, using the retired
  before/during/transition/failure/after vocabulary. The machinery is sound, the names are
  stale. Rename to the five questions before packaging the reviewer.
