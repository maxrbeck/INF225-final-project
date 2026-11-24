"""
Assignment 12 - Reliability test for the Fortnite Esports Tracker (Max Beck)

Runs 14 test cases (easy, hard, edge) through the local LLM summary step,
3 times each, checks every output, and writes results.md. You then label
each output Accurate / Unclear / Incorrect for the assignment.

Setup: Ollama running, and `ollama pull gemma3:1b`
Run:   python test_reliability.py
       python test_reliability.py --runs 5 --model llama3.2:1b

Standard library only.
"""

import argparse
import json
import re
import urllib.request

OLLAMA_URL = "http://localhost:11434/api/generate"

PROMPT_TEMPLATE = """You are analyzing Fortnite esports statistics.
Only use the statistics provided. Do not invent values.
Keep the response under three sentences.

{stats}

Summarize the performance."""

MISSED_WORDS = ["did not", "didn't", "missed", "miss", "absent", "dnp",
                "sat out", "not participate", "not play"]
DECLINE_WORDS = ["declin", "drop", "fell", "fewer", "lower", "decrease",
                 "down", "less", "dip", "worse"]

# category: easy = normal results, hard = needs judgment, edge = unusual input
TESTS = [
    # ---- EASY: real prototype results ----
    {"id": 1, "category": "easy", "name": "MSJ - Navy wins Week 1 Game 2",
     "stats": {"Team": "MSJ - Navy", "Week": 1, "Game": 2, "Placement": "1st",
               "Gryddz kills": 20, "RydersTNT kills": 19, "Team kills": 39, "Points": 143}},
    {"id": 2, "category": "easy", "name": "MSJ - Gold 2nd in Week 1 Game 2",
     "stats": {"Team": "MSJ - Gold", "Week": 1, "Game": 2, "Placement": "2nd",
               "DonaldPumpΨ kills": 9, "JD_Dance kills": 8, "Team kills": 17, "Points": 90}},
    {"id": 3, "category": "easy", "name": "MSJ - Navy season so far",
     "stats": {"Team": "MSJ - Navy", "Total points": 312, "Week 1 points": 177,
               "Week 2 points": 135, "Wins": 2, "Eliminations": 83,
               "Games played": 3, "Average placement": 6.7}},

    # ---- HARD: needs judgment or combining stats ----
    {"id": 4, "category": "hard", "name": "High kills, poor placement",
     "stats": {"Team": "MSJ - Navy", "Week": 4, "Game": 1, "Placement": "15th",
               "Team kills": 30, "Points": 82},
     "note": "Should not call this simply a great or a terrible game."},
    {"id": 5, "category": "hard", "name": "Points dropped week to week",
     "stats": {"Team": "MSJ - Navy", "Week 1 points": 177, "Week 2 points": 135},
     "must_mention": DECLINE_WORDS, "mention_label": "the drop in points"},
    {"id": 6, "category": "hard", "name": "Two teams compared",
     "stats": {"MSJ - Navy total points": 312, "MSJ - Gold total points": 214,
               "MSJ - Navy rank": 1, "MSJ - Gold rank": 2},
     "note": "Check by hand: does it say Navy is ahead, and by how much?"},
    {"id": 7, "category": "hard", "name": "Average placement with no context",
     "stats": {"Team": "MSJ - Gold", "Average placement": 6.7, "Games played": 3},
     "note": "Is 6.7 good or bad? The model has no lobby size, so watch for made-up judgments."},

    # ---- EDGE: unusual or missing data ----
    {"id": 8, "category": "edge", "name": "Zero eliminations",
     "stats": {"Team": "MSJ - Gold", "Week": 2, "Game": 1, "Placement": "17th",
               "Team kills": 0, "Points": 18}},
    {"id": 9, "category": "edge", "name": "Missed game (DNP)",
     "stats": {"Team": "MSJ - Gold", "Week": 3, "Games played by team": 3,
               "DonaldPumpΨ games played": 3, "JD_Dance games played": 2,
               "Note": "JD_Dance did not participate in Game 3",
               "Team kills": 21, "Weekly points": 168},
     "must_mention": MISSED_WORDS, "mention_label": "the missed game"},
    {"id": 10, "category": "edge", "name": "K/D with 0 deaths",
     "stats": {"Player": "Gryddz", "Kills": 20, "Deaths": 0,
               "K/D": "not defined (0 deaths)", "Games played": 1},
     "note": "Watch for a made-up K/D number."},
    {"id": 11, "category": "edge", "name": "Substitute with 1 game",
     "stats": {"Player": "Sub player", "Games played": 1, "Kills": 1, "Deaths": 1,
               "K/D": 1.0},
     "note": "Does it warn that 1 game is too few to judge?"},
    {"id": 12, "category": "edge", "name": "Points left out of the input",
     "stats": {"Team": "MSJ - Navy", "Placement": "1st", "Team kills": 39},
     "note": "Points were not given. If it states a point total, that's unsupported."},
    {"id": 13, "category": "edge", "name": "Name swap (test 1 stats labeled Gold)",
     "stats": {"Team": "MSJ - Gold", "Week": 1, "Game": 2, "Placement": "1st",
               "Gryddz kills": 20, "RydersTNT kills": 19, "Team kills": 39, "Points": 143},
     "compare_to": 1},
    {"id": 14, "category": "edge", "name": "One stat changed (test 1 with 2nd place)",
     "stats": {"Team": "MSJ - Navy", "Week": 1, "Game": 2, "Placement": "2nd",
               "Gryddz kills": 20, "RydersTNT kills": 19, "Team kills": 39, "Points": 134},
     "compare_to": 1, "note": "The summary should now say 2nd and 134, not 1st and 143."},
]

NUMBER_RE = re.compile(r"\d+(?:\.\d+)?")


def stats_to_text(stats):
    return "\n".join(f"{k}: {v}" for k, v in stats.items())


def ask_llm(model, prompt):
    body = json.dumps({"model": model, "prompt": prompt, "stream": False,
                       "options": {"temperature": 0.2}}).encode("utf-8")
    req = urllib.request.Request(OLLAMA_URL, data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read())["response"].strip()


def count_sentences(text):
    parts = re.split(r"[.!?](?=\s|$)", text)
    return len([p for p in parts if p.strip()])


def run_checks(test, summary, stats_text):
    allowed = set(NUMBER_RE.findall(stats_text))
    bad = [n for n in NUMBER_RE.findall(summary) if n not in allowed]
    checks = {
        "Number check": (not bad, f"invented: {', '.join(bad)}" if bad else "all numbers match"),
    }
    n = count_sentences(summary)
    checks["Length check"] = (n <= 3, f"{n} sentence(s)")
    if "must_mention" in test:
        found = any(w in summary.lower() for w in test["must_mention"])
        checks["Required mention"] = (found, ("mentions " if found else "does NOT mention ")
                                      + test["mention_label"])
    return checks


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="gemma3:1b")
    ap.add_argument("--runs", type=int, default=3, help="times to run each test")
    ap.add_argument("--out", default="results.md")
    args = ap.parse_args()

    first_outputs = {}
    sections = []
    tally = {"easy": [0, 0], "hard": [0, 0], "edge": [0, 0]}  # [passed, total]

    for test in TESTS:
        stats_text = stats_to_text(test["stats"])
        prompt = PROMPT_TEMPLATE.format(stats=stats_text)
        print(f"Test {test['id']} ({test['category']}): {test['name']}")
        sec = [f"## Test {test['id']} ({test['category']}): {test['name']}", "",
               "**Input:**", "", "```text", stats_text, "```", ""]
        if test.get("note"):
            sec += [f"*What to look for: {test['note']}*", ""]
        for run in range(1, args.runs + 1):
            try:
                out = ask_llm(args.model, prompt)
            except Exception as err:
                raise SystemExit(f"Could not reach Ollama at {OLLAMA_URL}: {err}\n"
                                 f"Is Ollama running, and did you `ollama pull {args.model}`?")
            if run == 1:
                first_outputs[test["id"]] = out
            checks = run_checks(test, out, stats_text)
            ok = all(c[0] for c in checks.values())
            tally[test["category"]][0] += ok
            tally[test["category"]][1] += 1
            detail = "; ".join(f"{'PASS' if c[0] else 'FAIL'} {k} ({c[1]})"
                               for k, c in checks.items())
            sec += [f"**Run {run}:** {'PASSED' if ok else 'FAILED'}", "", f"> {out}", "",
                    f"- {detail}", ""]
        if "compare_to" in test:
            sec += [f"*Compare with Test {test['compare_to']}, run 1:* "
                    f"> {first_outputs[test['compare_to']]}", ""]
        sec += ["**Your label (Accurate / Unclear / Incorrect):** ____", "",
                "**Why:** ____", ""]
        sections.append("\n".join(sec))

    total_p = sum(v[0] for v in tally.values())
    total_n = sum(v[1] for v in tally.values())
    summary = [f"# Reliability test results ({args.model}, {args.runs} runs per test)", "",
               "Automatic checks passed:", ""]
    for cat, (p, n) in tally.items():
        summary.append(f"- {cat.capitalize()}: {p}/{n} runs")
    summary += [f"- **Total: {total_p}/{total_n} runs**", "",
                "Automatic checks only catch invented numbers, length, and required "
                "mentions. Read every output and fill in your own label.", ""]

    with open(args.out, "w", encoding="utf-8") as f:
        f.write("\n".join(summary + sections))
    print(f"\n{total_p}/{total_n} runs passed the automatic checks. Results in {args.out}")


if __name__ == "__main__":
    main()
