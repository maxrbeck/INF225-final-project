# Video and presentation notes

## Before recording or presenting

- Run `node seed.js` (or `node seed.js fall26` for the real MSJ season), then `npm run server` and `npm run dev`. Open Ollama.
- Sign in with the admin email and password from `.env`.
- Click **Write recap** once before you start. The first request loads the model into memory and is slow.
- Open DevTools → Network, and `league.db` in SQLite Viewer, **before** you click.
- Test the live demo on the laptop you'll present from.

## Video: trace "Write recap" (it creates a row, so it counts as changing data)

| Stop | Show the code | Show the proof |
|---|---|---|
| 1. Click | `src/components/GameItem.vue:89` `@click="writeRecap"` | Click **Write recap**: the button says "Writing…" |
| 2. fetch | `writeRecap()` at `GameItem.vue:38`, `fetch` at `:42` | Network tab: `POST /api/matches/<id>/recap`, `Authorization` header |
| 3. Route | `server.js:579` `app.post("/api/matches/:id/recap", requireAdmin, ...)` | Terminal 1 (add a `console.log` for the video if you want) |
| 4a. SQL read | `readMatch()` at `ai/recap.js:31` (JOINs, `?` placeholders), called at `server.js:581` | |
| 4b. AI step | `makeRecap()` at `ai/recap.js:175`, `askLlm()` at `:161`, `checkRecap()` at `:116` | Network → Response: `input` (3 stats) and `checks` (7) |
| 4c. SQL write | `server.js:589` `INSERT INTO recaps ... ON CONFLICT` | SQLite Viewer: a new row in `recaps` |
| 5. Response | `server.js:594` `res.status(201).json(recap)` | Network: status 201, the JSON |
| 6. Page | `emit("changed")` → `loadLeague()` in `src/App.vue:64` → `GET /api/matches` (`LEFT JOIN recaps`, `server.js:444`) → `RecapBlock.vue` | Recap appears; open **Why this recap?**; reload the page and it's still there |

Then show the safeguards on a 1st-place game. Write a recap (the description usually passes).
Click **Edit**, change it to 2nd, and save: the recap disappears. Write a new one, and the Tone
check rejects "dismal 2nd place", so only the official result shows. That's the what-if in
report Section 4.

## Evaluation against the proposal / "what changed since my first idea"

Write this once and use it in both the video and the presentation. [Check it against your
approved web proposal.]

- **First idea (A1–A3):** a Fortnite stats tracker with exact rule-based scoring, plus
  **linear regression** to predict a team's points next week (A3, A5).
- **What changed:** the prediction was dropped. There are no past seasons to train on, and
  only about 21 games per team (A10). The AI part became short written summaries from a local
  LLM (A6, A7), which A1 had already suggested.
- **Worked:** the league app (results, standings, rosters, staff login) and exact scoring.
  The AI step runs inside the same Express + SQLite stack, and every result shows where its
  points came from.
- **Harder than expected:** making the AI description *accurate*. A12: 88% passed my checks
  but only 24% were accurate. In the app, the first version had 9 of 20 descriptions with a
  wrong fact. After five rounds of changes from my own A10/A12/A13 plans, it was 1 of 20.
  The cost is that the model now mostly adds vague filler.
- **Added:** no names in the prompt, the official sentence first, seven checks (including
  the Tone check from the what-if test), the "Why this recap?" panel, and the `recaps` table.
- **Dropped or not done:** prediction (A3), the "at risk" flag (A10), season summaries and
  missed-game notes (A11, A12), the Pending/Publish screen and report button (A10, A13).

## In-class presentation outline (Assignment 15)

1. Problem and user: league staff and players; exact scoring plus readable recaps (Report §1)
2. Data: staff-entered results, the real Fall 26 MSJ import, sample season as the test set
3. Approach: rules for every number; local LLM for one description; seven checks; template fallback
4. Live demo: write a recap, open "Why this recap?", edit 1st → 2nd (what-if, Tone check)
5. How it explains itself: official sentence, points breakdown, model input, checks (Report §4)
6. Evaluation: A12's 88% vs 24%, then the v1 → v5 table (Report §3)
7. Risks and responsible use: criticism of real students, the name proxy, planned vs built safeguards, model card (Report §6)
8. What changed since the first idea (above)
