"""
Calibrate diagnose: given a problem an operator-interface team is having,
return the Calibrate patterns that address it, with a reason naming THEIR
failure mode -- or nothing at all if no pattern genuinely fits.

The catalog is 16 patterns, so there is no retrieval step. The whole catalog
goes in the prompt and the model's job is diagnosis, not search.
"""

import hashlib
import json
import pathlib

import anthropic

HERE = pathlib.Path(__file__).parent
CACHE_PATH = HERE / ".cache.json"
DIAGNOSE_MODEL = "claude-sonnet-5-5"
MAX_RESULTS = 3


def load_catalog(path=HERE / "catalog.json"):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def catalog_block(catalog):
    lines = []
    for g_slug, question in catalog["groups"].items():
        lines.append(f"\n## {g_slug.title()} — {question}")
        for p in catalog["patterns"]:
            if p["group"] == g_slug:
                lines.append(f"- {p['slug']} | {p['name']}: {p['failure_mode']}")
    return "\n".join(lines)


SYSTEM = """You diagnose human-machine trust failures using the Calibrate design standard.

You are given the complete Calibrate catalog and a problem a team is having with an \
operator interface for an autonomous or semi-autonomous system.

Identify which patterns address THIS problem. Rules:

1. Rank by how directly the pattern addresses the problem described. Return at most {max_results}.
2. Return ONLY patterns that genuinely fit. Two strong matches beat three padded ones.
3. If no pattern in the catalog addresses the problem, return an empty list. Do this \
whenever the problem is outside the scope of human-machine trust in operator interfaces \
(hiring, pricing, model accuracy, pure visual design, backend architecture), or is too \
vague to diagnose. Declining is a correct answer and is expected on some inputs.
4. Each reason must name the specific failure described in the problem and connect it to \
what the pattern changes. Do not restate the pattern's own description. One or two sentences.

Return only JSON, no prose around it:
{{"patterns": [{{"slug": "...", "reason": "..."}}], "declined_reason": "..."}}

"declined_reason" is a short explanation, present only when "patterns" is empty."""


def build_messages(problem, catalog):
    return [{
        "role": "user",
        "content": (
            f"# Calibrate catalog\n{catalog_block(catalog)}\n\n"
            f"# The team's problem\n{problem.strip()}\n\n"
            "Diagnose it. JSON only."
        ),
    }]


def _cache():
    if CACHE_PATH.exists():
        return json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    return {}


def _cache_key(model, messages):
    blob = json.dumps({"m": model, "msg": messages}, sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()[:20]


def diagnose(problem, catalog=None, client=None, model=DIAGNOSE_MODEL, use_cache=True):
    """Returns {"patterns": [{"slug","reason"}, ...], "declined_reason": str|None}"""
    catalog = catalog or load_catalog()
    messages = build_messages(problem, catalog)
    key = _cache_key(model, messages)

    cache = _cache() if use_cache else {}
    if key in cache:
        return cache[key]

    if client is None:
        # Zero-arg client: reads ANTHROPIC_API_KEY, or an `ant auth login` profile.
        client = anthropic.Anthropic()
    resp = client.messages.create(
        model=model,
        # Thinking is on by default on this model and counts against
        # max_tokens; 1024 could end the reply before the JSON.
        max_tokens=16000,
        system=SYSTEM.format(max_results=MAX_RESULTS),
        messages=messages,
    )
    result = _parse(response_text(resp))
    if resp.stop_reason in ("refusal", "max_tokens"):
        # Not a decline: the model never finished. Kept out of the cache so a
        # re-run tries again, and flagged so eval.py can report it.
        result["parse_error"] = f"stop_reason={resp.stop_reason}"
        return result

    if use_cache:
        cache = _cache()
        cache[key] = result
        CACHE_PATH.write_text(json.dumps(cache, indent=1), encoding="utf-8")
    return result


def response_text(resp):
    """The reply's text. With thinking on, content[0] is a thinking block, not text."""
    return "".join(b.text for b in resp.content if b.type == "text").strip()


def _parse(raw):
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        raw = raw[4:] if raw.startswith("json") else raw
    try:
        data = json.loads(raw.strip())
    except json.JSONDecodeError:
        return {"patterns": [], "declined_reason": None, "parse_error": raw[:400]}
    pats = [
        {"slug": p.get("slug", ""), "reason": p.get("reason", "")}
        for p in (data.get("patterns") or [])
    ][:MAX_RESULTS]
    return {"patterns": pats, "declined_reason": data.get("declined_reason")}


if __name__ == "__main__":
    import sys
    problem = " ".join(sys.argv[1:]) or "Our operators approve the drone's recommended flight path without reading it."
    out = diagnose(problem)
    if not out["patterns"]:
        print(f"No pattern fits. {out.get('declined_reason') or ''}")
    for i, p in enumerate(out["patterns"], 1):
        print(f"{i}. {p['slug']}\n   {p['reason']}")
