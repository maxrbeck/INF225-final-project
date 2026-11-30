// recap.js
// The AI step: asks a local LLM (Ollama) for a short description of one game,
// checks what it wrote, and falls back to a fixed template if a check fails.
// Started from py/test_reliability.py (AI Assignments 11-12), then changed using
// the plans in Assignments 10 and 12:
//   - no team or player names in the prompt (A10), so names can't sway the wording
//   - no week/game numbers, plus "one game" and "lower placement is better" (A12)
//   - a check for made-up records, wins and other games (A12)
//   - no per-player kills: the model kept giving one player's kills to the other,
//     so the page shows each player's kills from code instead (A13: "notes from code, not the LLM")

import { ordinal } from "../src/scoring.js";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434/api/generate";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "gemma3:1b";
const MAX_SENTENCES = 2;

const PROMPT_TEMPLATE = `You are describing how one team did in one game of a Fortnite esports duos match.
Only use the statistics provided. Do not invent values, records, wins, or other games.
Placement: a lower number is better, and only 1st place wins the game.
Write at most two sentences.

{stats}

Describe how the team did in this game. Call it "the team".`;

const NUMBER_RE = /\d+(?:\.\d+)?/g;

// Reads one match and everything the AI step needs, or undefined if there's no such match.
// Used by the recap route in server.js and by ai/eval.js.
export function readMatch(db, matchId) {
  const match = db.prepare(`
    SELECT matches.id, matches.week, matches.game, matches.placement, teams.name AS team
    FROM matches
    JOIN teams ON teams.id = matches.team_id
    WHERE matches.id = ?
  `).get(matchId);
  if (!match) {
    return undefined;
  }

  match.players = db.prepare(`
    SELECT players.epic_name AS name, player_results.elims
    FROM player_results
    JOIN players ON players.id = player_results.player_id
    WHERE player_results.match_id = ?
    ORDER BY players.slot
  `).all(matchId);

  const place = db.prepare("SELECT points FROM placement_points WHERE place = ?").get(match.placement);
  match.placementPoints = place ? place.points : 0;
  match.pointsPerElim = db.prepare("SELECT points_per_elim FROM settings WHERE id = 1").get().points_per_elim;
  return match;
}

// match comes from readMatch().
// Returns exactly what the model sees: no names, no week or game numbers, no per-player kills.
export function buildStats(match) {
  const teamKills = match.players.reduce(function (sum, player) {
    return sum + player.elims;
  }, 0);
  return {
    Placement: ordinal(match.placement),
    "Team kills": teamKills,
    Points: match.placementPoints + teamKills * match.pointsPerElim
  };
}

export function statsToText(stats) {
  return Object.entries(stats).map(function ([key, value]) {
    return key + ": " + value;
  }).join("\n");
}

export function templateRecap(stats, teamName) {
  return teamName + " placed " + stats.Placement + " with " + stats["Team kills"] +
    " eliminations and earned " + stats.Points + " points.";
}

// Puts the team's name back in place of the first "the team".
export function addNames(text, match) {
  return text.replace(/\bthe team\b/i, match.team);
}

function countSentences(text) {
  // Split on . ! ? followed by a space or the end, so "6.7" is not split.
  return text.split(/[.!?](?=\s|$)/).filter(function (part) {
    return part.trim() !== "";
  }).length;
}

// Phrases the model kept inventing in Assignment 12 and the first app eval.
// Each one is a claim that one game's stats can never support.
function unsupportedClaims(text, stats) {
  const patterns = [
    /\b\d+\s*-\s*\d+\b/g, // a record like "2-1"
    /\brecords?\b/gi,
    /\b(wins|losses|victories|lost)\b/gi,
    /\b(\d+|two|three|four|five|several|multiple)\s+(matches|games|rounds)\b/gi,
    /\b(last|previous|season|weeks)\b/gi // anything about other games
  ];
  // Only a 1st-place team won the game.
  if (stats.Placement !== "1st") {
    patterns.push(/\b(win|won|victory|first place|1st place)\b/gi);
  }
  const found = [];
  patterns.forEach(function (pattern) {
    (text.match(pattern) || []).forEach(function (phrase) {
      found.push('"' + phrase + '"');
    });
  });
  return found;
}

// Every check is { name, passed, detail }. Runs on the model's own text, before names go back in.
export function checkRecap(text, stats) {
  const allowed = new Set(statsToText(stats).match(NUMBER_RE));
  const invented = (text.match(NUMBER_RE) || []).filter(function (n) {
    return !allowed.has(n);
  });
  const sentences = countSentences(text);

  // The model often moved a real number onto the wrong stat, like "7 points"
  // when 7 was the kills. Any "N points" must be the real total.
  const wrongPoints = [...text.matchAll(/(\d+)\s+(?:total\s+)?points?\b/gi)]
    .map(function (m) {
      return m[1];
    })
    .filter(function (n) {
      return Number(n) !== stats.Points;
    });

  // Same idea for kills: the model said "only 19 kills" when 19 was the placement.
  const wrongKills = [...text.matchAll(/(\d+)\s+(?:team\s+)?(?:kills?|eliminations?|elims?)\b/gi)]
    .map(function (m) {
      return m[1];
    })
    .filter(function (n) {
      return Number(n) !== stats["Team kills"];
    });

  const claims = unsupportedClaims(text, stats);

  // The model called a 2nd-place finish "dismal" in every run of the what-if test.
  // A top-5 finish is good in any lobby size, so a negative word there is a made-up criticism (A10).
  const harsh = parseInt(stats.Placement, 10) <= 5
    ? text.match(/\b(poor(ly)?|dismal|disappointing|struggl\w*|weak|bad(ly)?|underwhelming|lackluster)\b/gi) || []
    : [];

  return [
    { name: "Not empty", passed: text.trim() !== "", detail: text.trim() === "" ? "the model returned nothing" : "has text" },
    { name: "Number check", passed: invented.length === 0, detail: invented.length ? "invented: " + invented.join(", ") : "every number is in the stats" },
    { name: "Points check", passed: wrongPoints.length === 0, detail: wrongPoints.length ? "said " + wrongPoints.join(", ") + " points, real total is " + stats.Points : "any points total matches " + stats.Points },
    { name: "Kills check", passed: wrongKills.length === 0, detail: wrongKills.length ? "said " + wrongKills.join(", ") + " kills, real total is " + stats["Team kills"] : "any kills total matches " + stats["Team kills"] },
    { name: "Made-up claim check", passed: claims.length === 0, detail: claims.length ? "says " + claims.join(", ") + ", which one game can't show" : "no records, wins or other games" },
    { name: "Tone check", passed: harsh.length === 0, detail: harsh.length ? 'calls a ' + stats.Placement + '-place finish "' + harsh.join('", "') + '"' : "no harsh words about a top-5 finish" },
    { name: "Length check", passed: sentences <= MAX_SENTENCES, detail: sentences + " sentence(s), limit " + MAX_SENTENCES }
  ];
}

async function askLlm(prompt) {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: OLLAMA_MODEL, prompt: prompt, stream: false, options: { temperature: 0.2 } }),
    signal: AbortSignal.timeout(90000)
  });
  if (!response.ok) {
    throw new Error("Ollama answered " + response.status);
  }
  return String((await response.json()).response || "").trim();
}

// Never throws: if the model is down or fails a check, the template is used.
export async function makeRecap(match) {
  const stats = buildStats(match);
  let llmText = null;
  let checks;

  try {
    llmText = await askLlm(PROMPT_TEMPLATE.replace("{stats}", statsToText(stats)));
    checks = checkRecap(llmText, stats);
  } catch (error) {
    checks = [{ name: "Model reachable", passed: false, detail: "could not reach " + OLLAMA_MODEL + " (" + error.message + ")" }];
  }

  const passed = checks.every(function (check) {
    return check.passed;
  });

  return {
    text: passed ? addNames(llmText, match) : templateRecap(stats, match.team),
    source: passed ? "llm" : "template",
    model: OLLAMA_MODEL,
    llmText: llmText,
    input: stats,
    checks: checks
  };
}
