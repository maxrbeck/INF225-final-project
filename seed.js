// seed.js
// Builds league.db from scratch: runs schema.sql, adds the rules, then the data.
// Run it with:
//   node seed.js          8 sample teams and 96 results (data/sample-matches.json)
//   node seed.js fall26   the real Fall 26 MSJ results (data/fall26-import.sql)
// Either one erases everything in league.db.

import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(process.env.DB_FILE || "league.db");
const schema = readFileSync("schema.sql", "utf8");
db.exec(schema);

// The default rules (ECAC Duos).
db.prepare("INSERT INTO settings (id, season_name, weeks, matches_per_week, points_per_elim) VALUES (1, ?, ?, ?, ?)")
  .run("Fall 2026 Duos", 7, 4, 2);

const placementPoints = [65, 56, 52, 48, 44, 40, 38, 36, 34, 32, 30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2];
const insertPlace = db.prepare("INSERT INTO placement_points (place, points) VALUES (?, ?)");
placementPoints.forEach((points, index) => {
  insertPlace.run(index + 1, points);
});

if (process.argv[2] === "fall26") {
  // The real season: 3 MSJ teams, typed in from the team's Google Sheet.
  db.exec(readFileSync("data/fall26-import.sql", "utf8"));
  const games = db.prepare("SELECT COUNT(*) AS count FROM matches").get().count;
  console.log("Seeded league.db with the Fall 26 MSJ season (" + games + " match results).");
  process.exit(0);
}

// 8 fictional teams with 2 players each.
const teams = [
  { name: "Northgate Owls", school: "Northgate College", players: ["Zyphr", "OwlEyes"] },
  { name: "Riverside Ravens", school: "Riverside University", players: ["Corvid", "NightWing22"] },
  { name: "Summit Storm", school: "Summit State", players: ["Thundr", "StormChaser"] },
  { name: "Lakeview Lynx", school: "Lakeview College", players: ["PawsUp", "LynxLock"] },
  { name: "Harbor Hawks", school: "Harbor Tech", players: ["Talonz", "SkyDive"] },
  { name: "Pinecrest Phantoms", school: "Pinecrest University", players: ["Ghosted", "Specter"] },
  { name: "Oakridge Outlaws", school: "Oakridge College", players: ["Bandit", "QuickDraw"] },
  { name: "Bayside Blitz", school: "Bayside State", players: ["Rushr", "BoxFight"] },
];

const insertTeam = db.prepare("INSERT INTO teams (name, school) VALUES (?, ?)");
const insertPlayer = db.prepare("INSERT INTO players (team_id, slot, epic_name) VALUES (?, ?, ?)");
teams.forEach((team) => {
  const teamId = insertTeam.run(team.name, team.school).lastInsertRowid;
  team.players.forEach((name, index) => {
    insertPlayer.run(teamId, index + 1, name);
  });
});

// The sample season. Each result names its team and players, so look up their ids.
const sample = JSON.parse(readFileSync("data/sample-matches.json", "utf8"));
const findTeam = db.prepare("SELECT id FROM teams WHERE name = ?");
const findPlayer = db.prepare("SELECT id FROM players WHERE team_id = ? AND epic_name = ?");
const insertMatch = db.prepare("INSERT INTO matches (week, game, team_id, placement) VALUES (?, ?, ?, ?)");
const insertResult = db.prepare("INSERT INTO player_results (match_id, player_id, elims, deaths) VALUES (?, ?, ?, ?)");

sample.forEach((match) => {
  const teamId = findTeam.get(match.team).id;
  const matchId = insertMatch.run(match.week, match.game, teamId, match.placement).lastInsertRowid;
  match.players.forEach((player) => {
    const playerId = findPlayer.get(teamId, player.name).id;
    insertResult.run(matchId, playerId, player.elims, player.deaths);
  });
});

console.log("Seeded league.db with " + teams.length + " teams and " + sample.length + " match results.");
