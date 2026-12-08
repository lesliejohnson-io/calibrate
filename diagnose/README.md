# Calibrate diagnose — eval

Problem-based diagnosis over the 16 Calibrate patterns, plus the eval that says
whether it works.

A user describes a problem with their operator interface. The system returns up to
three patterns that address it, each with a reason naming *their* failure mode — or
returns nothing, when no pattern fits.

There is no retrieval step. The whole catalog is ~650 tokens, so it all goes in the
prompt and the model's job is diagnosis, not search. Embedding search would add
infrastructure and lose the reason text, which is the part worth having.

## Files

| File | What it is |
|---|---|
| `catalog.json` | The 16 patterns: slug, name, group, failure mode. Slugs match `content/patterns/`. |
| `diagnose.py` | The system under test. One API call. Caches by prompt hash. |
| `cases.jsonl` | The eval set — 36 labelled problems. **Needs your review.** |
| `eval.py` | Runner + scorers. Writes `results.csv`. |

## Run it

From this folder:

```powershell
cd diagnose
pip install anthropic
ant auth login   # or set $env:ANTHROPIC_API_KEY

python diagnose.py "our operators approve the drone's route without reading it"

python eval.py              # full run, with the explanation judge
python eval.py --no-judge   # metrics only, cheaper
python eval.py --only c23,c27,c36
python eval.py --fresh      # ignore the cache
```

Responses cache to `.cache.json`, so re-running after a scorer change costs nothing.
Delete it or pass `--fresh` after changing the prompt. `.cache.json` and `results.csv`
are gitignored.

## What gets measured

**In-scope cases** (28) — a pattern does apply:

- `hit@1` — the top result was a gold pattern
- `hit@3` — at least one gold pattern in the top three
- `recall@3` — share of gold patterns found. The one that matters for multi-pattern cases
- `MRR` — rank of the best-placed gold pattern
- `false abstention` — declined when something did apply

**Abstention cases** (8) — nothing applies, correct answer is silence. This is the
metric that decides whether the thing is a diagnostic or a horoscope. A tool that
always finds a pattern has told you nothing.

A reply that can't be parsed, or that stopped early (`max_tokens`, `refusal`), is
reported as an error and scored as a miss, never as a correct abstention.

**Explanation quality** — binary LLM judge on the reason text for correctly matched
patterns only: did it name the failure this team described, or restate the pattern's
own definition? Judge is `claude-opus-5`, deliberately not the model under test.

All of it deterministic except that last one.

## Your job: correct the labels

Every case here is drafted — my guesses at both the problems and the gold patterns.
Until you've been through them the eval measures agreement with me, which is worth
nothing. Each case carries a `notes` field saying why I labelled it that way, so you
can disagree with the reasoning rather than the verdict.

Work through it in this order:

1. **The `confusable` cases (c23–c28) first.** These are the near-misses — pairs I
   expect the system to conflate. c24 (return-of-control, not handoff), c27
   (intent-preview, explicitly not appropriate-friction) and c28 (stays-stopped half
   of stop-anywhere) are the ones to check hardest. If my distinction is wrong, the
   case is worse than useless.
2. **The `abstain` cases (c29–c36).** c36 — "our operators don't trust the system" —
   is the hardest call in the set. I labelled it decline-and-ask. If you think it
   should return something, change it, because that decision shapes the whole product.
3. **`multi` (c17–c22).** Is each case really two failures, or am I splitting one?
4. **`single` (c01–c16).** Mostly check the problems sound like something a
   practitioner would actually type. Mine read a bit tidy.

Then replace as many problem statements as you can with real ones — the radiation
therapy case, the Field Guide rural-site handoffs, ECSI's collections placement
decisions. Real phrasing is messier and the eval gets harder in the right way.

**Known gaps:** `readiness-check` and `graceful-degradation` appear in only one case
each. Add a second for both. No case yet tests a problem described over several
sentences with irrelevant detail mixed in, which is how people actually write.

## Calibrate the judge before you trust it

An unvalidated judge produces confident noise. Once you have a run:

1. Open `results.csv`, hide the `judge` column.
2. Label 20 reasons yourself: specific to this team's problem, or generic?
3. Unhide and compare. Below ~85% agreement, fix `JUDGE_SYSTEM` in `eval.py`
   rather than believing the score.

The judge's own reasoning is in `judge_notes`, which makes the disagreements quick
to read.

## Reading a run

Pass rates tell you whether something changed. The `FAILURES` block at the end of the
run tells you what to do, and it prints my labelling note next to each miss so you can
see at a glance whether the system was wrong or the label was.

Change one thing at a time. Prompt or dataset, never both — otherwise a moved number
means nothing.
