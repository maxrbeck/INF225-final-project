// Runs the app's recap step on the sample season (data/sample-matches.json) and
// writes ai/eval-results.md: how often the model's recap passed every check.
// Seeds a throwaway database in the temp folder, so league.db is not touched.
// Usage:  npm run eval            (20 matches)
//         npm run eval -- 40      (40 matches)

import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

process.env.DB_FILE = path.join(tmpdir(), "league-eval.db"); // set before seed.js opens it
await import("../seed.js");
const db = new DatabaseSync(process.env.DB_FILE);
const { readMatch, makeRecap, statsToText } = await import("./recap.js");

const count = Number(process.argv[2]) || 20;
const matches = db.prepare("SELECT id FROM matches ORDER BY week, game, placement").all();
// Spread the picks over the season instead of only week 1.
const step = Math.max(1, Math.floor(matches.length / count));
const picked = matches.filter((m, i) => i % step === 0).slice(0, count);

const rows = [];
const failures = {};
let passed = 0;

for (const m of picked) {
  const match = readMatch(db, m.id);
  const recap = await makeRecap(match);
  if (recap.source === "llm") {
    passed++;
  }
  recap.checks.filter((c) => !c.passed).forEach((c) => {
    failures[c.name] = (failures[c.name] || 0) + 1;
  });
  const failed = recap.checks.filter((c) => !c.passed).map((c) => c.name + " (" + c.detail + ")").join("; ");
  const oneLine = (text) => (text || "").replace(/\s+/g, " ").replace(/\|/g, "/");
  rows.push("| " + [match.team, "W" + match.week + " G" + match.game, oneLine(statsToText(recap.input)), recap.source,
    failed || "all passed", oneLine(recap.llmText), recap.source === "llm" ? oneLine(recap.text) : ""].join(" | ") + " |");
  console.log((recap.source === "llm" ? "PASS " : "FAIL ") + match.team + " W" + match.week + " G" + match.game);
}

const model = process.env.OLLAMA_MODEL || "gemma3:1b";
const lines = [
  "# Recap evaluation (" + model + ", " + picked.length + " sample-season matches)", "",
  "Generated " + new Date().toISOString().slice(0, 10) + " by `npm run eval`.", "",
  "- AI recap passed every check and was shown: **" + passed + "/" + picked.length + "**",
  "- Fell back to the standard summary: **" + (picked.length - passed) + "/" + picked.length + "**",
  ...Object.entries(failures).map(([name, n]) => "- Failed " + name + ": " + n), "",
  "| Team | Game | Model input | Shown | Checks | Model output | Shown to users (names added back) |",
  "| --- | --- | --- | --- | --- | --- | --- |",
  ...rows, ""
];
writeFileSync(path.join(import.meta.dirname, "eval-results.md"), lines.join("\n"));
console.log("\n" + passed + "/" + picked.length + " passed. Wrote ai/eval-results.md");
