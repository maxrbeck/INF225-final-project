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

I also setup the final project from my past midterm project (https://github.com/maxrbeck/midterm-project)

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

**Which tools:** Claude Code (Anthropic's coding assistant, in VS Code).

**What I used them for:**

- Building the final AI features from my own AI-course work: porting my Python LLM test
  (`py/test_reliability.py`) into `ai/recap.js`, adding the `recaps` table and the
  `/api/matches/:id/recap` route, and the "Why this recap?" panel on the page.
- Writing `ai/eval.js`, which runs the recap on 20 sample games, and `REPORT.md`.
- CSS and formatting: styling the page (layout, the recap box, the team filter on Match
  night) and formatting this README and the report.


**How I checked and changed what it gave me:**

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

