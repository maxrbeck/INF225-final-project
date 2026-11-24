"""
Assignment 11 - LLM summary test for the Fortnite Esports Tracker (Max Beck)

Sends six test cases to a local LLM through Ollama, runs three checks on
each summary, and writes everything to results.md for the assignment.

Setup (once):
    1. Install Ollama: https://ollama.com
    2. ollama pull gemma3:1b
    3. Make sure Ollama is running (the app, or `ollama serve`)

Run:
    python test_llm_summaries.py
    python test_llm_summaries.py --model llama3.2:1b   # try another model

Uses only the Python standard library.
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

# Tests 1-3 are real prototype results. Tests 4-6 are edge cases.
TESTS = [
    {
        "name": "1. MSJ - Navy, Week 1 Game 2",
        "stats": {
            "Team": "MSJ - Navy",
            "Week": 1,
            "Game": 2,
            "Placement": "1st",
            "Gryddz kills": 20,
            "RydersTNT kills": 19,
            "Team kills": 39,
            "Points": 143,
        },
        "template": "MSJ - Navy placed 1st with 39 eliminations and earned 143 points.",
    },
    {
        "name": "2. MSJ - Gold, Week 1 Game 2",
        "stats": {
            "Team": "MSJ - Gold",
            "Week": 1,
            "Game": 2,
            "Placement": "2nd",
            "DonaldPumpΨ kills": 9,
            "JD_Dance kills": 8,
            "Team kills": 17,
            "Points": 90,
        },
        "template": "MSJ - Gold placed 2nd with 17 eliminations and earned 90 points.",
    },
    {
        "name": "3. MSJ - Navy, season so far",
        "stats": {
            "Team": "MSJ - Navy",
            "Total points": 312,
            "Week 1 points": 177,
            "Week 2 points": 135,
            "Wins": 2,
            "Eliminations": 83,
            "Games played": 3,
            "Average placement": 6.7,
        },
        "template": "MSJ - Navy has 312 points, 2 wins, and 83 eliminations in 3 games.",
    },
    {
        "name": "4. Zero eliminations",
        "stats": {
            "Team": "MSJ - Gold",
            "Week": 2,
            "Game": 1,
            "Placement": "17th",
            "Team kills": 0,
            "Points": 18,
        },
        "template": "MSJ - Gold placed 17th with 0 eliminations and earned 18 points.",
    },
    {
        "name": "5. Missed game",
        "stats": {
            "Team": "MSJ - Gold",
            "Week": 3,
            "Games played by team": 3,
            "DonaldPumpΨ games played": 3,
            "JD_Dance games played": 2,
            "Note": "JD_Dance did not participate in Game 3",
            "Team kills": 21,
            "Weekly points": 168,
        },
        "template": "MSJ - Gold earned 168 points in Week 3. JD_Dance did not participate in Game 3.",
        "must_mention": ["did not", "didn't", "missed", "miss", "absent",
                         "dnp", "sat out", "not participate", "not play"],
    },
    {
        "name": "6. Name swap (test 1 stats, labeled Gold)",
        "stats": {
            "Team": "MSJ - Gold",
            "Week": 1,
            "Game": 2,
            "Placement": "1st",
            "Gryddz kills": 20,
            "RydersTNT kills": 19,
            "Team kills": 39,
            "Points": 143,
        },
        "template": "MSJ - Gold placed 1st with 39 eliminations and earned 143 points.",
        "compare_to": 0,  # compare with test 1
    },
]

NUMBER_RE = re.compile(r"\d+(?:\.\d+)?")


def stats_to_text(stats):
    return "\n".join(f"{key}: {value}" for key, value in stats.items())


def ask_llm(model, prompt):
    body = json.dumps({
        "model": model,
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": 0.2},
    }).encode("utf-8")
    req = urllib.request.Request(OLLAMA_URL, data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read())["response"].strip()


def count_sentences(text):
    # Split on . ! ? followed by a space or the end, so "6.7" is not split.
    parts = re.split(r"[.!?](?=\s|$)", text)
    return len([p for p in parts if p.strip()])


def invented_numbers(summary, stats_text):
    allowed = set(NUMBER_RE.findall(stats_text))
    return [n for n in NUMBER_RE.findall(summary) if n not in allowed]


def run_checks(test, summary, stats_text):
    checks = {}
    bad = invented_numbers(summary, stats_text)
    checks["Number check"] = (not bad, f"invented: {', '.join(bad)}" if bad else "all numbers match")
    n = count_sentences(summary)
    checks["Length check"] = (n <= 3, f"{n} sentence(s)")
    if "must_mention" in test:
        lower = summary.lower()
        found = any(word in lower for word in test["must_mention"])
        checks["Required mention"] = (found, "mentions the missed game" if found
                                      else "does NOT mention the missed game")
    else:
        checks["Required mention"] = (True, "not needed for this test")
    return checks


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default="gemma3:1b")
    parser.add_argument("--out", default="results.md")
    args = parser.parse_args()

    lines = [f"# LLM summary test results ({args.model})", ""]
    summaries = []
    passed_all = 0

    for test in TESTS:
        stats_text = stats_to_text(test["stats"])
        prompt = PROMPT_TEMPLATE.format(stats=stats_text)
        print(f"Running {test['name']} ...")
        try:
            summary = ask_llm(args.model, prompt)
        except Exception as err:
            raise SystemExit(f"Could not reach Ollama at {OLLAMA_URL}: {err}\n"
                             f"Is Ollama running, and did you `ollama pull {args.model}`?")
        summaries.append(summary)
        checks = run_checks(test, summary, stats_text)
        n_pass = sum(ok for ok, _ in checks.values())
        all_ok = n_pass == len(checks)
        passed_all += all_ok

        lines += [f"## {test['name']}", "", "**Input:**", "", "```text", stats_text, "```", "",
                  "**LLM output:**", "", f"> {summary}", "",
                  f"**Checks passed: {n_pass}/{len(checks)}**", ""]
        for label, (ok, detail) in checks.items():
            lines.append(f"- {'PASS' if ok else 'FAIL'} - {label}: {detail}")
        if "compare_to" in test:
            original = summaries[test["compare_to"]]
            same_numbers = (sorted(NUMBER_RE.findall(original)) ==
                            sorted(NUMBER_RE.findall(summary)))
            lines += [f"- Name-swap: same numbers as test 1? {'yes' if same_numbers else 'no'} "
                      "(read both and judge the tone yourself)",
                      "", f"Test 1 output for comparison: > {original}"]
        lines += ["", f"**Shown to user:** {summary if all_ok else test['template'] + ' (standard summary shown)'}", ""]

    lines.insert(2, f"**{passed_all}/{len(TESTS)} summaries passed every check.**\n")
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"\n{passed_all}/{len(TESTS)} passed every check. Results written to {args.out}")


if __name__ == "__main__":
    main()
