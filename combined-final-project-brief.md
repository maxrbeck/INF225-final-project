# Combined Final Project Brief — Web App + AI/ML

As of 2026-11-30

## Overview

Build one full-stack web app (Vite front end, Express API, SQLite database) with your AI system built into its main workflow. That one project can count for both courses:

- **Client/Server Side Scripting** is graded on the app itself: the repo, the README, the database, and a 5–8 minute video. Worth 22 points, plus up to 3 extra credit.
- **AI Machine Learning** is graded on a six-section report and a running prototype. Worth 20 points. The in-class presentation (Assignment 15) is graded separately.

The app is the AI prototype. The user does something in the interface, the request goes to your Express route, the route runs the AI step (ML model, LLM, rules, or a mix) and reads or writes SQLite, and the result shows up on the page. That one path is what the web course calls "the main workflow" and what the AI course calls "input → processing → output."

**Before you rely on this plan, check two things:**

1. Ask both instructors whether one project can count for both classes.
2. The web course needs an approved proposal for a real-world app. Make sure the approved goal matches the AI problem from your AI Assignments 1–3. Get it approved if it hasn't been.

## Key dates

You present in class on 2026-12-01 or 2026-12-03. The app has to run live for that, so the working workflow comes first.

| What | When | Course |
| --- | --- | --- |
| In-class presentation with live demo | 2026-12-01 or 2026-12-03 | AI |
| Assignment 15: Presentation Reflection | After presentations | AI |
| Final report + running prototype | Not stated, check the course page | AI |
| GitHub repo, README, schema/seed, video link | Not stated, check the course page | Web |

Neither handout lists the final submission due dates.

## What to build

One system that meets both courses' technical requirements. Your AI course says this is revision work: reuse what you built in AI Assignments 1–14 and put it inside the web stack.

**Front end (Web)**

- Built with Vite, using plain JavaScript or Vue.
- Every form input has a label.
- Every action gives visible feedback: loading, success, or an error.
- Nothing is broken or overlapping at a normal laptop width. Visual design is not graded.
- Shows the AI result *and* its explanation, meaning which inputs or sources drove the output (AI Section 4).

**Express server (Web + AI)**

- The front end gets all of its data through your own API routes.
- The API covers every action the app needs: retrieve, create, edit, delete.
- The AI step (model, LLM call, or rules) runs inside a route, so input → processing → output goes through the server.
- Empty or invalid input gets rejected by the server with a clear message. It must not crash or save bad data.
- Secrets, like an LLM API key, live in `.env`. Commit only a `.env.example`.

**SQLite database (Web)**

- The server reads from and writes to it. Data survives a page reload and a server restart.
- A schema file and a seed script, both committed and working.
- Every query uses `?` placeholders. Never paste values into SQL strings.
- The seed data can double as your AI worked example and test cases.

**AI component (AI)**

- Your approach: machine learning, an LLM, rules, or a combination, matching Section 1 of your report.
- It must run and do what your report says it does. Polish is not required.

**Extra credit (Web, +1 each)**

- *Second related table*: a foreign key plus a JOIN whose results show on the page. A natural fit is a `predictions` or `results` table linked to the main records.
- *User registration*: register and log in, hashed passwords, and at least one route that checks login.
- *Public API*: data from a third-party API, used in a meaningful way, with the key kept out of the repo. Ask whether an LLM API counts.

## Deliverables

Seven things to hand in. The running app is the only one that counts for both courses.

| Deliverable | Web | AI | Notes |
| --- | --- | --- | --- |
| Running app / prototype | Yes | Yes | Same system for both |
| Public GitHub repo, 10+ commits | Yes | No | Commits spread across the term with descriptive messages. Don't commit `node_modules`, `.env`, or the `.db` file |
| README.md | Yes | No | About, Setup, AI Disclosure Statement |
| Schema + seed script in the repo | Yes | No | Must work from a fresh clone |
| Demo video, 5–8 min (unlisted YouTube is fine) | Yes | No | Check the link opens while signed out |
| Report with six sections | No | Yes | Exact headings, in order |
| In-class presentation + reflection | No | Yes (Assignment 15) | Graded separately from the report |

## AI report: six sections

Use these exact headings, in this order. Each section should describe the system you actually built, not your Week 2 plan. Admitting a limitation earns more credit than claiming something your demo doesn't show.

| Section (pts) | Revised from | Must include | Web work you can reuse |
| --- | --- | --- | --- |
| 1 — Project Overview (3) | A1, A2, A3 | User, problem, why it's hard. Problem statement, intended users, inputs and outputs. Data: sources, features, labels or outputs. Bias and limitations. AI approach | README "About"; your approved web proposal; the SQLite schema (which columns are features and which are outputs) |
| 2 — The Prototype (5) | A7 | What it does and how to run it. The input → processing → output flow, end to end. At least one worked example with real input and output. What doesn't work yet | README setup steps; your video's stack trace (form → fetch → route → AI step + SQL → response); a screenshot of a real result |
| 3 — Evaluation and Model Choice (3) | A4, A5, A6 | How you defined success. Your metrics and why they fit. Real test results. Interpretable approaches that fit and didn't. Black-box options and your accuracy–interpretability decision | Seed data used as a test set |
| 4 — Explainability (4) | A8, A9, A13 | What most influences one output. How the explanation is shown to the user. At least one what-if case. Critique: what's clear, what's hard to verify, what users shouldn't assume | The part of the page that shows the explanation; editing an input in the app to show the what-if |
| 5 — Reliability and LLM Decision (2) | A11, A12 | Examples where the system is accurate, unclear, unsupported, and wrong. What they show. Whether an LLM belongs here, and how you used it or why not | Server validation messages; the inputs you tested in the app |
| 6 — Responsible AI (3) | A10, A14 | Who could be harmed and how. Fairness concerns. Risk assessment and safeguards. Responsible-use statement or model card: purpose, users, data, limits, risks, safeguards | Safeguards built into the app, like validation, login, or warnings next to results |

To get full credit on Section 2, the prototype must run end to end and do what Section 1 says. Section 5 needs at least one documented failure. Showing only successes caps it at 1 point.

## README, video, and presentation

You can reuse a lot of work across these, but keep one thing separate. The README's **AI Disclosure Statement** is about the AI tools *you* used while building, like ChatGPT or Copilot. Your report covers the AI *inside* your app. Don't let one stand in for the other.

**README.md (Web, 5 pts)**

1. *About the project*: what the app does and who it's for, in a few sentences. Reuse the problem statement from report Section 1.
2. *Setup instructions*: every step from a fresh clone to a running app. That means `npm install`, creating and seeding the database, copying `.env.example` to `.env`, and starting both the server and the Vite front end. Test it by cloning into an empty folder and following the steps exactly.
3. *AI Disclosure Statement*: which tools you used, what you used them for, and how you checked, tested, or changed the output. Include at least one specific time you re-prompted or edited what the AI gave you.

**Video (Web, 5 pts, 5–8 min)**

- Demo the main workflow, including the AI result.
- Trace one action through the whole stack: the click or form, the `fetch` call, the Express route, the SQL, and the response that updates the page. If you skip a step, the most you can get is 2.5 points.
- Evaluate the finished project against your proposal: what worked, what was harder than expected, and what you added or dropped.

**In-class presentation (AI, Assignment 15)**

Cover: problem and user, data, approach, a live demo, how the system explains itself, evaluation results, risks and responsible use, and what changed since your first idea. A clear presentation of a limited system scores better than a polished pitch that hides what doesn't work.

The video's "evaluate against your proposal" part and the presentation's "what changed since your first idea" are the same story. Write it once and use it in both.

## Points at a glance

The web project is worth 22 points plus 3 extra credit. The AI report is worth 20. In the AI report, "partial" means the next level down (Proficient).

| Course | Criterion | Pts | What drops you to partial |
| --- | --- | --- | --- |
| Web | Architecture & Data | 4 | Missing an API action, broken schema or seed, SQL built by pasting strings, or a committed secret |
| Web | Video Reflection | 5 | The stack trace skips a step, or the proposal evaluation is only a sentence or two |
| Web | Real-World Service | 3 | Differs from the proposal, or bad input crashes the app, saves, or fails without a clear message |
| Web | README & AI Disclosure | 5 | A missing section, incomplete setup steps, or a vague disclosure |
| Web | Usable Front End | 2 | Unlabeled inputs, no feedback, or a broken or overlapping layout |
| Web | Git & GitHub | 3 | Fewer than 10 commits, vague messages, commits dumped at the end, or committed `node_modules`, `.env`, or `.db` |
| Web | Extra credit | +3 | Second related table, user registration, public API (+1 each) |
| AI | 1 — Project Overview | 3 | Not fully updated from the original assignments |
| AI | 2 — The Prototype | 5 | Thin example or thin run instructions |
| AI | 3 — Evaluation and Model Choice | 3 | Results reported but barely interpreted |
| AI | 4 — Explainability | 4 | A thin or generic critique |
| AI | 5 — Reliability and LLM Decision | 2 | Thin testing, or the LLM decision is stated but not argued |
| AI | 6 — Responsible AI | 3 | Risks or safeguards described only in general terms |

## Before you submit

**The app (both courses)**

- [ ] One action runs all the way through: form → fetch → Express route → AI step + SQL → response → page update
- [ ] Create, read, update, and delete all work through the API
- [ ] Empty or invalid input gets a clear error from the server, and nothing bad gets saved
- [ ] Data is still there after a reload and after a server restart
- [ ] Inputs have labels and every action shows loading, success, or an error
- [ ] The AI result and its explanation both show on the page

**Repo (Web)**

- [ ] Repo is public, with 10+ descriptive commits spread over time
- [ ] `.gitignore` covers `node_modules`, `.env`, and the `.db` file
- [ ] Schema and seed script are committed, plus `.env.example` if you use env vars
- [ ] All SQL uses `?` placeholders
- [ ] README has About, Setup, and an AI Disclosure with a specific example of changing AI output
- [ ] A fresh clone into an empty folder runs by following the README alone
- [ ] Video is 5–8 min, traces every layer, evaluates against the proposal, and the link opens while signed out

**Report (AI)**

- [ ] All six headings are there, in order, and match the final system
- [ ] Section 2 explains how to run the app and includes a real worked example
- [ ] Section 3 reports actual results
- [ ] Section 4 has a what-if case and a critique
- [ ] Section 5 includes at least one failure
- [ ] Section 6 has a model card or responsible-use statement
- [ ] Limitations are stated honestly

**Presentation (AI)**

- [ ] Live demo tested on the laptop you'll present from
- [ ] Assignment 15 reflection submitted after presentations
