# League Scorer

## About the project

League Scorer runs a college Fortnite duos league. The league admin enters each team's
placement and each player's eliminations after every game. The app scores the game and keeps
weekly and season standings and player stats for everyone to see. It can also add an AI recap
of any game: a local language model (gemma3:1b through Ollama) writes a short description under
the official result, the server checks it before saving, and **Why this recap?** shows where it
came from. It's for league staff who don't want to keep standings by hand, and for the players
and fans who follow the league. Fans can create an account to follow their team.

Built with Vue and Vite (front end), Express (API) and SQLite (database).

## Setup

You need Node.js 22.13 or newer and [Ollama](https://ollama.com/download). Without Ollama, the
app still runs, and recaps only show the official result.

1. Clone the repo: `git clone <this repo's URL>`, then `cd` into the folder
2. Run `npm install`
3. Copy `.env.example` to `.env` (`cp .env.example .env`) and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8+ characters). That account is the league admin
4. Download the AI model once, with Ollama running: `ollama pull gemma3:1b`
5. Create and seed the database: `node seed.js` (8 sample teams), or `node seed.js fall26` (the real Fall 26 MSJ season)
6. Start the server in one terminal: `npm run server`
7. Start the app in a second terminal: `npm run dev`
8. Open the address Vite shows, like <http://localhost:5173>, and click **Sign in** with the admin login from `.env`

To try the AI, go to **Match night** and click **Write recap** next to a game. Anyone else can
click **Sign in**, then **Create one**, to make a regular account and follow a team on **Rosters**.

## AI Disclosure Statement

<!-- Max: check every line below and add anything I don't know about (see the [fill in] parts). -->

**Which tools:** Claude Code (Anthropic's coding assistant, in VS Code). [fill in: any
other tools you used during the term, for example for the midterm version of this app or
the Python test scripts in `py/`.]

**What I used them for:**

- Building the final AI features from my own AI-course work: porting my Python LLM test
  (`py/test_reliability.py`) into `ai/recap.js`, adding the `recaps` table and the
  `/api/matches/:id/recap` route, and the "Why this recap?" panel on the page.
- Rebuilding the app in the style of the INF-255 lectures: a Vue front end (`src/App.vue` and
  `src/components/`) on Vite with a proxy to Express, a `server.js` with the SQL in each route,
  and `schema.sql` + `seed.js`.
- Accounts: sign up and sign in with hashed passwords, where only the `.env` email is the admin.
- Writing `ai/eval.js`, which runs the recap on 20 sample games, and drafting this README
  and `REPORT.md`.
- CSS and formatting: styling the page (layout, the recap box, the team filter on Match
  night) and formatting this README and the report.

**Mostly written by AI:** `ai/recap.js`, `ai/eval.js`, `ai/recap.test.js`, `seed.js`,
`schema.sql`, `server.js`, `vite.config.js`, and the Vue components in `src/`, which were
rebuilt from my midterm version's plain-JavaScript page. The prompt and the first checks are the ones I wrote and tested in AI
Assignments 11 and 12, and the later changes come from my plans in Assignments 10, 12 and 13.
The hand labels in `ai/hand-labels.md` were drafted by Claude, and I checked them. [fill in: which parts of the midterm version were yours or AI's.]

**How I checked and changed what it gave me:**

- Claude first set the npm scripts up its own way (`npm run dev` started the server,
  `npm run client` started Vite) and planned the README around them. I re-prompted it to
  read the INF-255 lecture slides first. It switched to the class conventions from
  Lectures 20 and 24 (`npm run server` plus `npm run dev`, a seed script, and this
  README's three sections).
- Claude's first version only copied my A11/A12 prompt and checks into the app. I
  re-prompted it to read my AI Assignments 1–13 and build the changes I'd already planned
  there: no names in the prompt (A10), clearer input and a check for made-up records (A12),
  and the official sentence first with a labelled AI line (A12, A13).
- The first evaluation said 19 of 20 AI recaps passed the automatic checks, but when they
  were read against the real stats, only 5 were accurate. Over five rounds we changed one
  thing at a time and re-ran the same 20 games. Incorrect descriptions shown to users went
  from 9 to 1 (`ai/eval-results-v1.md` through `ai/eval-results.md`, labels in
  `ai/hand-labels.md`).
- A what-if test showed the model calling a 2nd-place finish "dismal" every time. Claude
  guessed a prompt line was the cause. We tested that, it wasn't, so we added a Tone check instead.
- I tested the app myself: bad ids, an edit that changes a game's placement (the old recap
  is deleted), Ollama turned off (the standard summary is saved instead), and a server
  restart (recaps are still there). `npm test` runs the unit tests for the checks.
- Even after reading the slides, Claude kept my plain-JavaScript page and a separate database
  file. I re-prompted it to redo the app so it matches the lectures, with a Vue `src/` and
  `src/components/` folder on Vite, and it rebuilt the front end and the server that way.
- Claude's first sign-up needed an invite code. I changed that: the `.env` email is the only
  admin, and everyone else who signs up is a regular user who can follow a team.
- I asked for the README to be cut down to only the three sections the course requires.
- [fill in: something you changed or rejected yourself, in your own words.]
