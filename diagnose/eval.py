"""
Eval harness for Calibrate diagnose.

  python eval.py                 # run everything, with the explanation judge
  python eval.py --no-judge      # metrics only, no judge calls
  python eval.py --only c23,c27  # run specific cases
  python eval.py --fresh         # ignore the cache

Writes results.csv. Prints a summary and every failure.
"""

import argparse
import csv
import json
import pathlib

import anthropic

from diagnose import DIAGNOSE_MODEL, diagnose, load_catalog, response_text

HERE = pathlib.Path(__file__).parent
JUDGE_MODEL = "claude-opus-5"   # deliberately not the model under test

JUDGE_SYSTEM = """You are grading one sentence of diagnostic reasoning.

A team described a problem with their operator interface. A system matched it to a design \
pattern and gave a reason. Judge ONLY the reason.

PASS if the reason points at the specific failure this team described and says what the \
pattern changes about it.
FAIL if the reason restates the pattern's general definition, could have been written \
without reading this team's problem, or is vague enough to fit any problem.

Grade the reason's specificity, not whether the pattern choice was correct, and not \
writing quality.

Reply with JSON only: {"label": "PASS" | "FAIL", "why": "one short sentence"}"""


def metrics_for(case, returned, error=None):
    gold = case["gold"]
    slugs = [p["slug"] for p in returned]
    row = {
        # An unparseable or cut-off reply is not a decline. Counting it as one
        # would score every broken response as a correct abstention.
        "abstained": not slugs and not error,
        "returned": "|".join(slugs),
        "hit1": None, "hit3": None, "recall3": None, "mrr": None, "correct": None,
        "error": error or "",
    }
    if not gold:                                  # abstention case
        row["correct"] = not slugs and not error
        return row
    found = [s for s in gold if s in slugs]
    row["hit1"] = bool(slugs) and slugs[0] in gold
    row["hit3"] = bool(found)
    row["recall3"] = len(found) / len(gold)
    ranks = [slugs.index(s) + 1 for s in gold if s in slugs]
    row["mrr"] = 1 / min(ranks) if ranks else 0.0
    row["correct"] = row["recall3"] == 1.0
    return row


def judge(problem, pattern_name, reason, client):
    resp = client.messages.create(
        # Thinking is on by default on this model and counts against max_tokens.
        model=JUDGE_MODEL, max_tokens=8000, system=JUDGE_SYSTEM,
        messages=[{"role": "user", "content":
                   f"PROBLEM\n{problem}\n\nPATTERN MATCHED\n{pattern_name}\n\nREASON GIVEN\n{reason}"}],
    )
    raw = response_text(resp)
    if raw.startswith("```"):
        raw = raw.split("```")[1].removeprefix("json")
    try:
        d = json.loads(raw.strip())
        return d.get("label", "?"), d.get("why", "")
    except json.JSONDecodeError:
        return "?", raw[:120]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--no-judge", action="store_true")
    ap.add_argument("--fresh", action="store_true")
    ap.add_argument("--only", default="")
    ap.add_argument("--model", default=DIAGNOSE_MODEL)
    args = ap.parse_args()

    catalog = load_catalog()
    names = {p["slug"]: p["name"] for p in catalog["patterns"]}
    cases = [json.loads(l) for l in open(HERE / "cases.jsonl", encoding="utf-8")]
    if args.only:
        keep = {s.strip() for s in args.only.split(",")}
        cases = [c for c in cases if c["id"] in keep]

    if not cases:
        raise SystemExit("No cases to run. Check --only against the ids in cases.jsonl.")

    # Zero-arg client: reads ANTHROPIC_API_KEY, or an `ant auth login` profile.
    client = anthropic.Anthropic()
    rows = []

    for c in cases:
        out = diagnose(c["problem"], catalog=catalog, client=client,
                       model=args.model, use_cache=not args.fresh)
        returned = out["patterns"]
        m = metrics_for(c, returned, out.get("parse_error"))

        verdicts = []
        if not args.no_judge:
            for p in returned:
                if p["slug"] in c["gold"]:        # only judge reasons for correct matches
                    label, why = judge(c["problem"], names.get(p["slug"], p["slug"]),
                                       p["reason"], client)
                    verdicts.append(f"{p['slug']}:{label}")
                    if label == "FAIL":
                        m.setdefault("judge_notes", []).append(f"{p['slug']}: {why}")

        rows.append({
            "id": c["id"], "kind": c["kind"], "problem": c["problem"],
            "gold": "|".join(c["gold"]) or "(none)", **m,
            "judge": "|".join(verdicts),
            "judge_notes": " / ".join(m.pop("judge_notes", [])),
            "declined_reason": out.get("declined_reason") or "",
            "reasons": " || ".join(f"{p['slug']}: {p['reason']}" for p in returned),
            "label_notes": c["notes"],
        })
        shown = m["returned"] or (f"(error: {m['error'][:40]})" if m["error"] else "(declined)")
        print(f"  {c['id']} {'ok ' if m['correct'] else 'MISS'}  {shown}")

    with open(HERE / "results.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader(); w.writerows(rows)

    # ---- summary ----
    scope = [r for r in rows if r["gold"] != "(none)"]
    absts = [r for r in rows if r["gold"] == "(none)"]
    avg = lambda xs: sum(xs) / len(xs) if xs else 0.0

    print(f"\n{'='*58}\nCALIBRATE DIAGNOSE — {args.model}\n{'='*58}")
    if scope:
        print(f"In-scope cases ({len(scope)})")
        print(f"  hit@1            {avg([r['hit1'] for r in scope]):.0%}   top result was a gold pattern")
        print(f"  hit@3            {avg([r['hit3'] for r in scope]):.0%}   at least one gold in top 3")
        print(f"  recall@3         {avg([r['recall3'] for r in scope]):.0%}   share of gold patterns found")
        print(f"  MRR              {avg([r['mrr'] for r in scope]):.2f}")
        fa = [r for r in scope if r["abstained"]]
        print(f"  false abstention {len(fa)}/{len(scope)}   declined when a pattern did apply")
    if absts:
        print(f"\nAbstention cases ({len(absts)})")
        print(f"  accuracy         {avg([r['correct'] for r in absts]):.0%}   correctly returned nothing")
    errs = [r for r in rows if r["error"]]
    if errs:
        print(f"\nErrors ({len(errs)}): unparseable or cut-off replies, scored as misses")
        print("  " + ", ".join(f"{r['id']} ({r['error'][:30]})" for r in errs))
    judged = [v for r in rows for v in r["judge"].split("|") if v]
    if judged:
        p = sum(1 for v in judged if v.endswith("PASS"))
        print(f"\nExplanation quality ({len(judged)} reasons judged)")
        print(f"  specific         {p/len(judged):.0%}   named this team's failure, not the pattern's definition")

    for kind in ("single", "multi", "confusable", "abstain"):
        sub = [r for r in rows if r["kind"] == kind]
        if sub:
            print(f"  {kind:<11} {avg([r['correct'] for r in sub]):.0%} ({sum(r['correct'] for r in sub)}/{len(sub)})")

    fails = [r for r in rows if not r["correct"]]
    if fails:
        print(f"\n{'-'*58}\n{len(fails)} FAILURES — read these, not the percentages\n{'-'*58}")
        for r in fails:
            print(f"\n[{r['id']}] {r['problem'][:88]}")
            print(f"  expected: {r['gold']}")
            print(f"  got:      {r['returned'] or '(declined) ' + r['declined_reason'][:60]}")
            print(f"  why I labelled it that way: {r['label_notes']}")
    print(f"\nresults.csv written — {len(rows)} rows")


if __name__ == "__main__":
    main()
