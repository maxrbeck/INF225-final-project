# Fortnite Esports Tracker (League Scorer): Final Report

Max Beck · AI Machine Learning · 2026-11-30

<!-- Draft. Check every claim against your own memory, especially the hand labels in ai/hand-labels.md, and edit it into your own voice before you submit. -->

## 1. Project Overview

**Problem statement.** Keeping track of a Fortnite duos league by hand is slow, and it's easy
to get wrong. After every game, someone has to record each team's placement and each
player's eliminations, apply the scoring rules (placement points plus 2 points per
elimination), and update weekly and season standings. In spreadsheets, a wrong placement or
a missed elimination quietly changes the standings (A1, A3). Raw numbers are also hard to
read at a glance, so I wanted the system to explain each result in plain words too.

**Intended users.** League staff (coaches, captains, tournament admins) who enter results
after each game night, and players who check standings and their own stats (A1, A3).

**Why it's hard.** Scoring has to be exact. One wrong placement can move a team across the
playoff cut (A10). The written explanation is the hard AI part. A small language model writes
fluent sports-recap sentences, but in my tests it kept inventing records, giving one player's
kills to the other, and judging results it had no context for (A11, A12).

**Inputs and outputs.**

| | What | Stored in |
|---|---|---|
| Input (entered by staff) | Week, game, team, placement, each player's eliminations and deaths | `matches`, `player_results` |
| Calculated by rules | Placement points, elimination points, match points, standings, averages, K/D | Never stored. Recalculated by `src/scoring.js` |
| Input to the LLM | Only **placement, team kills and points** for one game | Saved with each recap as `input` |
| AI output | 1–2 sentence description, or the fixed template sentence if a check fails, plus the result of each check | `recaps` table, one row per game |

**Data.** The data is structured: one row per team per game (A2). It comes from three
places. Staff type results into the app; the real Fall 2026 MSJ results (Navy, Gold, White)
are imported from the team's Google Sheet (`data/fall26-import.sql`, loaded by `node seed.js fall26`); and a fictional sample
season (8 teams, 96 results, `data/sample-matches.json`) is my test set. Nothing is trained. The
model is pre-trained and I only prompt it. The labels in Section 3 are my own hand labels
(Accurate / Unclear / Incorrect), the same scheme as A12. The real season turned out to be 4
games a week for 9 weeks, not the 3 games for 7 weeks I planned in A2, so the number of games
per week is a setting staff can change.

**AI approach.** Rules plus an LLM, wrapped in rule-based checks. Points and standings come
only from rules, as I planned from A1 onward. A local LLM (gemma3:1b through Ollama,
temperature 0.2) writes a short description of one game. Code then checks the description
and replaces it with a fixed template sentence if any check fails.

**How this changed since A3.** My proposal planned rules plus **linear regression** to predict
a team's points next week (A3, A5). I dropped the prediction. A10 found there are no past
seasons to train on, only one school's teams, and about 21 games per team, and that is too
little for a prediction anyone should act on. From A6 on, I moved the AI part to written
summaries with a local LLM, which A1 had already suggested.

**Bias and limitations.**
- Eliminations credit whoever finishes a player, not who set it up, so support and IGL
  players look weaker than they are (A2, A10).
- Placement depends on how strong the lobby was, and the app doesn't know the lobby size (A2, A12).
- Team names act as a proxy for tier (Navy is the top team), and in A11's name-swap test the
  same stats got a different tone under a different team name (A10, A11). I now leave all names
  out of the prompt.
- The model treats any finish below 1st as bad. In the final version it called a 2nd-place
  game "dismal" in every run (Section 4).
- Substitutes and teams with few games have too little data for any judgment (A10, A12).

## 2. The Prototype

**What it does.** League Scorer is a full web app: a Vue front end on Vite, an Express API,
and a SQLite database. The admin (the email in `.env`) signs in and enters results. Anyone
else can create an account and follow a team. The app scores them and shows weekly results,
season standings, rosters and player stats to everyone. On the **Match night** tab, the admin can
click **Write recap** next to any game. Under the game, everyone then sees:
1. **The official result**, a sentence written by code: *"Riverside Ravens placed 2nd with 9
   eliminations (Corvid 5, NightWing22 4) and earned 74 points."*
2. **The AI description** (if it passed every check), in italics, labelled as AI-written.
3. **Why this recap?**: what the model saw, where the points came from, and every check.

Compared with my first prototype in A7, which took typed-in stats and printed a summary, the
summary step now runs inside a real app, on saved results, and with checks.

**How to run it.** The README's Setup section has every step. In short:
`npm install` → `cp .env.example .env` → `ollama pull gemma3:1b` → `node seed.js` →
`npm run server` (terminal 1) → `npm run dev` (terminal 2) → open <http://localhost:5173>,
sign in, go to **Match night**, and click **Write recap**. `npm test` runs the unit tests for
the checks, and `npm run eval` runs the 20-game evaluation.

**Input → processing → output.**

1. The admin clicks **Write recap** in `GameItem.vue`. The button changes to "Writing…" and an "Asking the model" message shows.
2. `fetch` sends `POST /api/matches/:id/recap` with the admin's token. Vite passes it to Express.
3. The route (`server.js`) checks the login (401), that it's the admin (403), and the id (400).
4. `readMatch()` (`ai/recap.js`) reads the game with JOINs and `?` placeholders (404 if missing).
5. `makeRecap()` (`ai/recap.js`) builds the model's input: placement, team kills and points.
   No names, no week or game, and no per-player kills. It sends the input to Ollama.
6. Seven checks run on the answer (Section 3). If any fails, or Ollama can't be reached, the
   template sentence is used. The team name is put back in place of "the team".
7. The route's `INSERT INTO recaps ... ON CONFLICT` stores the text, the source (`llm` or `template`), the model's raw answer,
   the input and the checks. The route answers `201`. The page reloads the league
   (a `LEFT JOIN recaps`) and draws the recap.

**Worked example 1 (accepted).** Sample season, Bayside Blitz, week 2 game 2:

```text
Placement: 17th
Team kills: 1
Points: 20
```

> **Bayside Blitz placed 17th with 1 elimination (Rushr 1, BoxFight 0) and earned 20 points.**
> *Bayside Blitz performed poorly, achieving a dismal 17th place with only 1 kill and 20 points.*
> AI-written description (gemma3:1b). It may leave things out or add details that aren't in the stats.

All seven checks passed, and every fact is right.

**Worked example 2 (rejected).** Riverside Ravens, week 1 game 1, edited to 2nd place
(screenshot: `docs/recap-screenshot.png`). The model wrote *"The team performed poorly, with
only 2 kills and 74 points…"*. The Kills check ("said 2 kills, real total is 9") and the Tone
check ("calls a 2nd-place finish 'poorly'") both failed. The page shows only the official
result, says the AI description failed a check, and lists what the model wrote under **Why
this recap?**

**What doesn't work yet.**
- Most accepted descriptions are vague filler ("strong individual performance, securing a
  significant lead") that the stats can't back up. 12 of 20 in the final evaluation.
- Words instead of digits slip past the number checks: "a single point" when the team had 12.
- There are no recaps for a week or a season, and no notes for a missed game. The app needs
  a line for both players, so a did-not-participate can't be entered at all (A2, A9, A10).
- Recaps go public as soon as staff write them. The Pending/Publish screen from A10 wasn't built.
- The tone check only covers top-5 finishes. Lobby size isn't stored, so "dismal 17th" can't be judged.
- The prediction feature from A3 and A5 and the "at risk" flag from A10 were dropped (Section 1).

## 3. Evaluation and Model Choice

**How I defined success.** In A4, the rule-based scoring had to be 100% correct, because
points have one right answer. For the written part, A10 decided the worst error is a summary
that invents a stat or a criticism, because it lands on a real student. So my main measure is
**the number of descriptions shown to users with a wrong fact**. Second is how many are
actually accurate.

**Metrics and why they fit.**
- *Scoring accuracy*: calculated points compared with points worked out by hand. It should be exact.
- *Automatic pass rate*: the share of descriptions that pass every check. It's cheap and
  repeatable, but A12 showed it badly overstates quality.
- *Hand labels*: I read each output against its input and labelled it Accurate, Unclear
  (facts right, judgment unsupported or confusing) or Incorrect (a wrong fact), as in A12.
  This is the real measure. Every label is in `ai/hand-labels.md`.

**Results.**

*Scoring:* the scoring rules matched hand calculations in every case I checked: Navy
65 + 39 × 2 = 143 and Gold 56 + 17 × 2 = 90 (A8, A12). `npm test` checks the same formula
(65 + 39 × 2 = 143).

*A11 and A12 (Python, `py/`):* in A11, 5 of 6 summaries passed every check, but only 2 of 6
were correct when I read them. In A12, 37 of 42 runs (88%) passed the checks, but by hand only
**10 of 42 (24%)** were accurate, 13 were unclear and **19 were incorrect**. The model invented
records ("2-1"), read 83 eliminations as games lost, and never mentioned a missed game.

*The app, on 20 sample-season games* (`ai/eval-results-v1.md` through `ai/eval-results.md`).
Each version was a change I'd planned in A10 or A12, or a fix for what the previous run showed:

| Version | What changed | Passed checks | Accurate | Unclear | **Incorrect shown** | Template |
|---|---|---|---|---|---|---|
| v1 | A11's prompt and checks, in the app | 19 | 5 | 5 | **9** | 1 |
| v2 | + Points check ("N points" must be the real total) | 13 | 4 | 3 | **6** | 7 |
| v3 | No names (A10); no week or game; "one game, lower placement is better" (A12); made-up claim check (A12); 2 sentences | 17 | 8 | 4 | **5** | 3 |
| v4 | Per-player kills taken out of the model's input; the page shows them from code (A13) | 20 | 5 | 13 | **2** | 0 |
| v5 (final) | + Kills check ("N kills" must be the team total) | 18 | 5 | 12 | **1** | 2 |

After v5 I added a **Tone check** (no harsh words about a top-5 finish) because of the what-if
test in Section 4. None of the 20 eval games is a 2nd–5th place finish, so it doesn't change
these numbers.

**Interpretation.**
- The automatic pass rate is not accuracy. v1 passed 19 of 20, and only 5 were accurate. That's the same gap as A12 (88% vs 24%).
- Each fix went after one specific error. v2's Points check caught kills reported as points.
  v3's claim check caught made-up records and "N matches". v4 stopped the model from giving
  one player's kills to the other, which was 4 of the 5 incorrect recaps in v3.
- Incorrect descriptions shown fell from 9 to 1. The cost was that the model's output became
  repetitive filler (12 unclear). The less the model is told, the less it can get wrong, and
  the less it adds. v3 had the most accurate descriptions, but v5 has the fewest wrong ones,
  and the fewest wrong ones is my main measure, so v5 is the final version.
- Runs vary a little even at temperature 0.2, and 20 games is a small sample, so a difference
  of 1–2 between versions could be noise. The drop from 9 to 1 is not.

**Interpretable approaches (A5).**
- *Rule-based logic* is the best fit for scoring, and it's what the app uses for all points,
  standings and the official result sentence.
- *Linear regression*, to predict next week's points from average placement, eliminations and
  recent points, was my strongest candidate in A5. I didn't build it, because there's no past
  data to train or test it on (Section 1).
- *A decision tree* (improving / steady / declining) has the same data problem.
- For writing a description, an interpretable model doesn't fit: the output is language. The
  interpretable alternative is a richer **template** (for example "a top-5 finish", "a
  high-kill game" from fixed thresholds). It would always be correct, and it's the strongest
  alternative to the LLM.

**Black-box choice (A6).** The LLM is the black box. In A6 I decided never to let a black box
decide points or standings, to use the LLM only to describe stats that are already
calculated, and to show the original stats next to it. The final app does all three, and goes
further: the official sentence comes first, and the model's input is cut down to three numbers.

## 4. Explainability

**What most influences one output.**
- *The points* are explained by rule tracing (A8), not a model. Riverside Ravens at 2nd:
  56 placement points + 9 elims × 2 = 74, so **placement drove most of the points**.
  The page shows this breakdown and says which part was bigger.
- *The AI description* can only be influenced by its three inputs. In the final evaluation,
  placement decided the tone: every 1st place got "demonstrated strong…", and every placement
  below 1st got "performed poorly", whatever the kills were.

**How the explanation is shown.** Under every recap, in this order:
1. The official result sentence, from code, with each player's kills.
2. The AI description in italics, labelled *"AI-written description (gemma3:1b). It may leave
   things out or add details that aren't in the stats. The official result is the sentence
   above."* This is the label I planned in A13.
3. **Why this recap?**: the exact stats the model saw; a note that names, week, game and
   per-player kills are left out on purpose; the points breakdown, "worked out by the app, not
   the model"; every check with ✔ or ✘ and the reason; and if the AI text was rejected, what
   the model actually wrote.

**What-if case.** In A9, moving MSJ - Navy from 1st to 2nd (same 39 kills) changed the points
from 143 to 134, and showed that about 5 more kills make up the difference. I ran the same
kind of change through the final app: Riverside Ravens, week 1 game 1, 9 kills, edited from
1st to 2nd and back, twice each.

| | 1st place (83 points) | 2nd place (74 points) |
|---|---|---|
| Points breakdown | 65 + 9 × 2 = 83 | 56 + 9 × 2 = 74 |
| AI description, run 1 | "demonstrated strong individual performance, securing a significant lead with 9 kills and a total of 83 points, ultimately securing the victory" | "performed poorly, achieving a dismal 2nd place finish with only 9 kills and 74 points" |
| AI description, run 2 | "demonstrated strong offensive pressure… ultimately securing victory" | "performed poorly, achieving a dismal 2nd place finish with only 9 kills and a total of 74 points" |

One place and 9 points flipped the description from "strong… victory" to "dismal". I
suspected my prompt line "only 1st place wins the game" and tested without it: the model
still said "performed poorly" about 2nd place in 3 of 3 runs. So I added the Tone check. Now
both 2nd-place descriptions are rejected, and only the official result is shown. Editing a
result also deletes its old recap, so a description can't outlive the stats it was based on.

**Critique.**
- *What's clear:* the official sentence and the points breakdown are the real calculation,
  and anyone can check them (A13). The page shows exactly what the model saw, and why any
  description was rejected.
- *What's hard to verify:* why the model chose "strong", "dismal" or "significant lead". These
  words aren't in the input, and nothing on the page can explain them. As I found in A13, the
  model's reasoning is a story written after the fact, not the cause of anything. It never
  sees the scoring rules.
- *What users shouldn't assume:* that ✔ on every check means the description is right.
  "A single point" (for 12 points) passed every check in the final evaluation. That the
  description is complete: it can't mention a missed game or who got the kills. Or that
  "poorly" is a rating: the model doesn't know the lobby size.
- *Planned in A13 but not built:* highlighting the numbers in the description that match the
  stats. The number check already rejects any number that isn't in the stats, so every number
  would be highlighted. The real problem is numbers on the wrong stat, which highlighting
  can't show. The report button and the "published" status line also weren't built.

## 5. Reliability and LLM Decision

Examples from the final version:

| Category | Example | What it shows |
|---|---|---|
| **Accurate** | Bayside Blitz, 17th, 1 kill, 20 points: "performed poorly, achieving a dismal 17th place with only 1 kill and 20 points" | With a simple input, the model repeats the stats correctly. |
| **Unclear** | Summit Storm, 1st, 10 kills, 85 points: "demonstrated strong individual performance, securing a significant lead…" | The facts are right, but "individual performance" and "significant lead" are claims three numbers can't support. 12 of 20 looked like this. |
| **Unsupported** | Bayside Blitz, 18th, 0 kills: "indicating a lack of engagement and strategic effectiveness in the match" | A criticism of the players' effort that the stats can't show. |
| **Wrong, caught** | Summit Storm, 19th, 4 kills: "with only 19 kills" | The placement was read as kills. The Kills check rejected it, and the official result was shown. |
| **Wrong, caught** | Riverside Ravens, 2nd: "a dismal 2nd place finish" | The Tone check rejected it (Section 4). |
| **Wrong, not caught** | Harbor Hawks, 20th, 12 points: "a dismal 20th place despite… a single point" | "A single point" is written in words, so no number check sees it. This is the 1 incorrect description in v5. |
| **Unavailable** | Ollama turned off: "Model reachable: could not reach gemma3:1b (fetch failed)" | The app doesn't crash. It saves the official sentence and says why. |

These match the patterns from A12: invented records, misread fields, and judgments with
nothing behind them. The final version fixes the first two by taking away the inputs the
model misread, and by checking for the phrases it invented. It can only flag the third.

**Does an LLM belong here?** Only in a small, supporting role, and the evidence for that got
stronger over the term. In A11 I chose "use both: the LLM writes, the template is the
backup". A12 showed the template was more trustworthy (24% of LLM runs were accurate) and
concluded: *show the template by default, and use the LLM only to add a short description*.
That's how the final app works.

- *For keeping it:* it reads more like a person wrote it, staff can post it, it runs locally
  (no student data leaves the laptop, no API cost), and with the checks and the official
  sentence first, a wrong description reached users only once in 20 games.
- *Against:* every fact is already in the official sentence. By v5 the model mostly adds
  adjectives ("strong", "dismal"), and those are exactly the part I can't verify.

**My decision:** keep it, but only as an optional, clearly labelled extra, never in place of the
official result. If this were going in front of the real league, I'd switch to the
rule-based phrases from Section 3, or add A10's staff approval step, before any description
goes public. A larger local model might add real value. Comparing one was in A12's plan, and I
haven't done it yet.

## 6. Responsible AI

**Who could be harmed, and how (A10).**
- *Players:* a description about a real student could call their game "dismal" or say it
  showed "a lack of engagement", or state a wrong stat, on a page teammates, coaches and
  opponents can read. An invented criticism is the error I treat as worst.
- *Coaches and captains:* could change a lineup because of a description that sounds sure of itself (automation bias).
- *Tournament admins:* a typo in a placement or kill count quietly changes the official standings.
- *Left out:* support and IGL players (kills undercount them), and substitutes with 1–3 games.

**Fairness.**
- *Team-name proxy:* A10 flagged that "Navy" (top tier) might get friendlier wording than "Gold"
  for the same stats, and A11's name-swap test changed the tone from "strong" to "dominant".
  **No names go into the prompt any more**, so names can't affect the wording.
- *Player names:* before the change, handles that are real words were garbled ("zero ghosting
  kills", "zero box fights"). With no names in the prompt, that can't happen.
- *Placement bias:* the model is harsher on every team below 1st, whatever the kills. The Tone
  check stops this for top-5 finishes. Lower finishes still get "performed poorly", which is
  usually fair but not always (Northgate Owls had 7 kills, a high count, and still got "only 7 kills").

**Risks and safeguards: planned (A10) vs built.**

| Risk or safeguard from A10 | Built? | How |
|---|---|---|
| AI never touches official scores | Yes | Points come only from `scoring.js`. The model gets three numbers that are already calculated. |
| Label every AI text | Yes | "AI-written description… The official result is the sentence above." |
| Number check on every summary | Yes, stronger | Number, Points, Kills, Made-up claim and Tone checks. Any failure shows the official sentence. |
| No names in the prompt | Yes | Names, week and game are left out. The team name is added back after the checks. |
| Input checks before saving | Mostly | Placement and kills in range; no repeated placement or team in a game; clear 400 messages. Not built: the "more than 25 kills" warning. |
| Required mentions (missed game, big drop) | No | Recaps are one game each, and a missed game can't be entered. |
| Did-not-participate as its own checkbox | No | — |
| Pending → Publish screen, change log | No | Recaps go public right away. Staff can **Remove** or **Rewrite** any recap, and editing a result deletes its recap. |
| Report button for coaches | No | — |
| Weekly monitoring | Partly | `npm run eval` reruns the 20-game test. Hand labelling is still manual. |
| Data stays local | Yes | Ollama runs on the laptop. No API key, no outside calls. |

**Model card**

- **Purpose:** add a short plain-English description to one game's official result in a college Fortnite duos league.
- **Intended users:** league staff, who create and remove descriptions; players, coaches and fans, who read them.
- **Not for:** rating players, choosing lineups, seeding, or anything official. The official result sentence and the standings are the record.
- **Model:** gemma3:1b (Q4_K_M) through Ollama, temperature 0.2. Prompt in `ai/recap.js`. No fine-tuning.
- **Input:** placement, team kills and points for one game. No names, week, game or per-player stats.
- **Evaluation:** 20 sample-season games, hand-labelled (`ai/hand-labels.md`). Final version:
  5 accurate, 12 unclear, 1 incorrect, 2 rejected and replaced by the template. Plus A11 (6
  tests) and A12 (42 runs: 24% accurate before these changes).
- **Known limits:** repetitive filler; unsupported claims ("significant lead"); numbers written
  as words aren't checked; harsh about any placement below 1st; knows nothing about lobby
  size, other games or who got the kills.
- **Safeguards:** official sentence first; seven checks with template fallback; names left
  out; per-player kills added by code; "Why this recap?" shows the input, the points breakdown
  and every check; staff-only create and remove; recaps deleted when a result is edited.
- **Responsible-use statement:** Read the official result, not the description. Treat every
  AI description as a draft. Check it against the result above it before you share it, and
  remove any description that is wrong or unfair to a player.
