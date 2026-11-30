// server.js
// The league's API. Run it with:  npm run server   (node --watch, reading .env)
// Anyone can read the league. Signed-in users can follow a team.
// Only the admin (ADMIN_EMAIL in .env) can change results, teams and rules.

import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { ordinal } from "./src/scoring.js";
import { readMatch, makeRecap } from "./ai/recap.js";

const app = express();
const port = process.env.PORT || 3000;
const db = new DatabaseSync(process.env.DB_FILE || "league.db");
db.exec("PRAGMA foreign_keys = ON"); // makes ON DELETE CASCADE work

app.use(express.json());

// new DatabaseSync() makes an empty file if league.db is missing, so check for the tables.
if (!db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'teams'").get()) {
  console.log("league.db has no tables yet. Run  node seed.js  first, then start the server again.");
  process.exit(1);
}

// ---------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------

// Stored as "salt:hash". scrypt is slow on purpose, so a stolen
// database can't be used to guess passwords quickly.
function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}

function passwordMatches(password, stored) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}

const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

function isAdmin(email) {
  return adminEmail !== "" && email.toLowerCase() === adminEmail;
}

// What the browser gets to know about a user.
function userJson(user) {
  return { email: user.email, isAdmin: isAdmin(user.email), teamId: user.team_id };
}

// The admin account comes from .env, every time the server starts:
// created if it's new, and its password set to match .env.
if (adminEmail !== "" && process.env.ADMIN_PASSWORD) {
  if (process.env.ADMIN_PASSWORD.length < 8) {
    console.log("ADMIN_PASSWORD in .env must be at least 8 characters.");
    process.exit(1);
  }
  db.prepare(`
    INSERT INTO users (email, password_hash) VALUES (?, ?)
    ON CONFLICT (email) DO UPDATE SET password_hash = excluded.password_hash
  `).run(adminEmail, hashPassword(process.env.ADMIN_PASSWORD));
  console.log("Admin account: " + adminEmail);
} else {
  console.log("No ADMIN_EMAIL and ADMIN_PASSWORD in .env, so nobody can change the league. See .env.example.");
}

// Makes a random token for a signed-in user and saves it.
function startSession(userId) {
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, userId);
  db.prepare("DELETE FROM sessions WHERE created_at < datetime('now', '-7 days')").run();
  return token;
}

// Put this in front of a route that needs a signed-in user.
// The browser sends   Authorization: Bearer <token>
function requireLogin(req, res, next) {
  const token = (req.get("Authorization") || "").replace("Bearer ", "");
  const user = db.prepare(`
    SELECT users.id, users.email, users.team_id
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token = ? AND sessions.created_at > datetime('now', '-7 days')
  `).get(token);
  if (!user) {
    res.status(401).json({ error: "Please sign in first." });
    return;
  }
  req.user = user;
  next();
}

// Put this in front of a route that changes the league.
function requireAdmin(req, res, next) {
  requireLogin(req, res, () => {
    if (!isAdmin(req.user.email)) {
      res.status(403).json({ error: "Only the league admin can do that." });
      return;
    }
    next();
  });
}

function checkAccount(email, password) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) {
    return "Enter a valid email address";
  }
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  return "";
}

app.post("/api/register", (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = req.body.password;
  const problem = checkAccount(email, password);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }
  if (isAdmin(email)) {
    res.status(400).json({ error: "That email belongs to the league admin. Sign in instead." });
    return;
  }
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) {
    res.status(400).json({ error: "There's already an account for " + email + ". Sign in instead." });
    return;
  }

  const userId = db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
    .run(email, hashPassword(password)).lastInsertRowid;
  res.status(201).json({ token: startSession(userId), user: { email, isAdmin: false, teamId: null } });
});

app.post("/api/login", (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !passwordMatches(password, user.password_hash)) {
    res.status(401).json({ error: "Wrong email or password." });
    return;
  }
  res.json({ token: startSession(user.id), user: userJson(user) });
});

app.post("/api/logout", requireLogin, (req, res) => {
  const token = req.get("Authorization").replace("Bearer ", "");
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  res.status(204).end();
});

app.get("/api/me", requireLogin, (req, res) => {
  res.json(userJson(req.user));
});

// Follow a team: { teamId: 3 }, or { teamId: null } to unfollow.
app.patch("/api/me", requireLogin, (req, res) => {
  const teamId = req.body.teamId;
  if (teamId !== null && !(Number.isInteger(teamId) && db.prepare("SELECT id FROM teams WHERE id = ?").get(teamId))) {
    res.status(400).json({ error: "That team doesn't exist" });
    return;
  }
  db.prepare("UPDATE users SET team_id = ? WHERE id = ?").run(teamId, req.user.id);
  res.json(userJson({ ...req.user, team_id: teamId }));
});

// ---------------------------------------------------------------
// Checks shared by the routes. Each returns "" when everything is fine,
// or a message saying what's wrong (sent back with a 400).
// ---------------------------------------------------------------

// Every :id in a URL must be a whole number.
app.param("id", (req, res, next, value) => {
  if (!/^\d+$/.test(value)) {
    res.status(400).json({ error: '"' + value + "\" isn't a valid id" });
    return;
  }
  next();
});

function isWholeNumber(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function isBlank(text) {
  return typeof text !== "string" || text.trim() === "";
}

function getRules() {
  const settings = db.prepare("SELECT * FROM settings WHERE id = 1").get();
  const places = db.prepare("SELECT points FROM placement_points ORDER BY place").all();
  return {
    seasonName: settings.season_name,
    weeks: settings.weeks,
    matchesPerWeek: settings.matches_per_week,
    pointsPerElim: settings.points_per_elim,
    placementPoints: places.map((row) => row.points),
  };
}

function checkRules(rules) {
  if (isBlank(rules.seasonName) || rules.seasonName.trim().length > 40) {
    return "Season name is required (40 characters or fewer)";
  }
  if (!isWholeNumber(rules.weeks, 1, 20)) {
    return "Weeks must be a whole number from 1 to 20";
  }
  if (!isWholeNumber(rules.matchesPerWeek, 1, 10)) {
    return "Games per week must be a whole number from 1 to 10";
  }
  if (!isWholeNumber(rules.pointsPerElim, 0, 20)) {
    return "Points per elimination must be a whole number from 0 to 20";
  }
  if (!Array.isArray(rules.placementPoints) || rules.placementPoints.length < 1 || rules.placementPoints.length > 100) {
    return "Placement points need between 1 and 100 places";
  }
  const badPlace = rules.placementPoints.findIndex((points) => !isWholeNumber(points, 0, 500));
  if (badPlace !== -1) {
    return ordinal(badPlace + 1) + " place points must be a whole number from 0 to 500";
  }
  return "";
}

// teamId is the team being edited (0 for a new team), so it doesn't clash with itself.
function checkTeam(team, teamId) {
  if (isBlank(team.name) || team.name.trim().length > 40) {
    return "Team name is required (40 characters or fewer)";
  }
  if (typeof team.school !== "string" || team.school.trim().length > 60) {
    return "School must be text, 60 characters or fewer";
  }
  if (!Array.isArray(team.players) || team.players.length !== 2) {
    return "A team needs exactly 2 players";
  }
  if (team.players.some((name) => isBlank(name) || name.trim().length > 30)) {
    return "Both players need a name (30 characters or fewer)";
  }
  if (team.players[0].trim().toLowerCase() === team.players[1].trim().toLowerCase()) {
    return "The two players need different names";
  }

  // name is COLLATE NOCASE in schema.sql, so this ignores capital letters.
  const sameName = db.prepare("SELECT name FROM teams WHERE name = ? AND id != ?").get(team.name.trim(), teamId);
  if (sameName) {
    return "There's already a team called " + sameName.name;
  }

  // A player can only be on one team.
  for (const name of team.players) {
    const elsewhere = db.prepare(`
      SELECT teams.name FROM players
      JOIN teams ON teams.id = players.team_id
      WHERE players.epic_name = ? COLLATE NOCASE AND players.team_id != ?
    `).get(name.trim(), teamId);
    if (elsewhere) {
      return name.trim() + " is already on " + elsewhere.name;
    }
  }
  return "";
}

// matchId is the match being edited (0 for a new one).
function checkMatch(match, matchId) {
  const rules = getRules();
  if (!isWholeNumber(match.week, 1, rules.weeks)) {
    return "Week must be a whole number from 1 to " + rules.weeks;
  }
  if (!isWholeNumber(match.game, 1, rules.matchesPerWeek)) {
    return "Game must be a whole number from 1 to " + rules.matchesPerWeek;
  }
  if (!isWholeNumber(match.placement, 1, 100)) {
    return "Placement must be a whole number from 1 to 100";
  }

  const team = Number.isInteger(match.teamId)
    ? db.prepare("SELECT id, name FROM teams WHERE id = ?").get(match.teamId)
    : undefined;
  if (!team) {
    return "Choose a team";
  }
  if (db.prepare("SELECT 1 FROM byes WHERE team_id = ? AND week = ?").get(team.id, match.week)) {
    return team.name + " has a bye in week " + match.week + ". Turn the bye off first";
  }

  const sameTeam = db.prepare("SELECT id FROM matches WHERE week = ? AND game = ? AND team_id = ? AND id != ?")
    .get(match.week, match.game, team.id, matchId);
  if (sameTeam) {
    return team.name + " already has a result for week " + match.week + ", game " + match.game + ". Edit that one instead";
  }

  const samePlace = db.prepare(`
    SELECT teams.name FROM matches
    JOIN teams ON teams.id = matches.team_id
    WHERE matches.week = ? AND matches.game = ? AND matches.placement = ? AND matches.id != ?
  `).get(match.week, match.game, match.placement, matchId);
  if (samePlace) {
    return ordinal(match.placement) + " place in game " + match.game + " is already taken by " + samePlace.name;
  }

  // Every player on the team needs an elims/deaths line.
  if (!Array.isArray(match.players)) {
    return "Enter each player's elims and deaths";
  }
  const roster = db.prepare("SELECT id, epic_name FROM players WHERE team_id = ? ORDER BY slot").all(team.id);
  for (const player of roster) {
    const line = match.players.find((line) => line && line.playerId === player.id);
    if (!line) {
      return "Enter elims and deaths for " + player.epic_name;
    }
    if (!isWholeNumber(line.elims, 0, 99) || !isWholeNumber(line.deaths, 0, 99)) {
      return player.epic_name + "'s elims and deaths must be whole numbers from 0 to 99";
    }
  }
  return "";
}

// Replaces a match's player lines with the ones sent (only for players on that team).
function saveLines(matchId, teamId, lines) {
  db.prepare("DELETE FROM player_results WHERE match_id = ?").run(matchId);
  const roster = db.prepare("SELECT id FROM players WHERE team_id = ?").all(teamId);
  const insert = db.prepare("INSERT INTO player_results (match_id, player_id, elims, deaths) VALUES (?, ?, ?, ?)");
  roster.forEach((player) => {
    const line = lines.find((line) => line.playerId === player.id);
    insert.run(matchId, player.id, line.elims, line.deaths);
  });
}

// ---------------------------------------------------------------
// Rules
// ---------------------------------------------------------------
app.get("/api/rules", (req, res) => {
  res.json(getRules());
});

app.patch("/api/rules", requireAdmin, (req, res) => {
  const rules = getRules();
  for (const field of ["seasonName", "weeks", "matchesPerWeek", "pointsPerElim", "placementPoints"]) {
    if (req.body[field] !== undefined) {
      rules[field] = req.body[field];
    }
  }
  const problem = checkRules(rules);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }

  db.prepare("UPDATE settings SET season_name = ?, weeks = ?, matches_per_week = ?, points_per_elim = ? WHERE id = 1")
    .run(rules.seasonName.trim(), rules.weeks, rules.matchesPerWeek, rules.pointsPerElim);
  db.prepare("DELETE FROM placement_points").run();
  const insert = db.prepare("INSERT INTO placement_points (place, points) VALUES (?, ?)");
  rules.placementPoints.forEach((points, index) => {
    insert.run(index + 1, points);
  });
  res.json({ message: "Rules saved. Every score has been recalculated." });
});

// ---------------------------------------------------------------
// Teams
// ---------------------------------------------------------------
app.get("/api/teams", (req, res) => {
  const teams = db.prepare("SELECT id, name, school FROM teams ORDER BY id").all();
  const players = db.prepare("SELECT id, team_id, epic_name FROM players ORDER BY slot").all();
  res.json(teams.map((team) => ({
    ...team,
    players: players
      .filter((player) => player.team_id === team.id)
      .map((player) => ({ id: player.id, name: player.epic_name })),
  })));
});

app.post("/api/teams", requireAdmin, (req, res) => {
  const team = { name: req.body.name, school: req.body.school || "", players: req.body.players };
  const problem = checkTeam(team, 0);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }

  const teamId = db.prepare("INSERT INTO teams (name, school) VALUES (?, ?)")
    .run(team.name.trim(), team.school.trim()).lastInsertRowid;
  const insertPlayer = db.prepare("INSERT INTO players (team_id, slot, epic_name) VALUES (?, ?, ?)");
  team.players.forEach((name, index) => {
    insertPlayer.run(teamId, index + 1, name.trim());
  });
  res.status(201).json({ message: team.name.trim() + " was added." });
});

// Renaming a player keeps their id, so their past results stay with them.
app.patch("/api/teams/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const saved = db.prepare("SELECT * FROM teams WHERE id = ?").get(id);
  if (!saved) {
    res.status(404).json({ error: "Team not found" });
    return;
  }
  const team = {
    name: saved.name,
    school: saved.school,
    players: db.prepare("SELECT epic_name FROM players WHERE team_id = ? ORDER BY slot").all(id).map((row) => row.epic_name),
  };
  for (const field of ["name", "school", "players"]) {
    if (req.body[field] !== undefined) {
      team[field] = req.body[field];
    }
  }
  const problem = checkTeam(team, id);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }

  db.prepare("UPDATE teams SET name = ?, school = ? WHERE id = ?").run(team.name.trim(), team.school.trim(), id);
  const updatePlayer = db.prepare("UPDATE players SET epic_name = ? WHERE team_id = ? AND slot = ?");
  team.players.forEach((name, index) => {
    updatePlayer.run(name.trim(), id, index + 1);
  });
  res.json({ message: team.name.trim() + " was updated." });
});

// CASCADE also deletes the team's players, results, byes and recaps.
app.delete("/api/teams/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM teams WHERE id = ?").run(Number(req.params.id));
  if (result.changes === 0) {
    res.status(404).json({ error: "Team not found" });
    return;
  }
  res.status(204).end();
});

// ---------------------------------------------------------------
// Match results
// ---------------------------------------------------------------

// Every result, with each player's line JOINed to their name,
// and the AI recap LEFT JOINed on (null when there isn't one).
app.get("/api/matches", (req, res) => {
  const matches = db.prepare(`
    SELECT matches.id, matches.week, matches.game, matches.team_id, matches.placement,
           recaps.text AS recap_text, recaps.source, recaps.model, recaps.llm_text, recaps.input, recaps.checks
    FROM matches
    LEFT JOIN recaps ON recaps.match_id = matches.id
    ORDER BY matches.week, matches.game, matches.placement
  `).all();
  const lines = db.prepare(`
    SELECT player_results.match_id, player_results.player_id, players.epic_name,
           player_results.elims, player_results.deaths
    FROM player_results
    JOIN players ON players.id = player_results.player_id
    ORDER BY players.slot
  `).all();

  res.json(matches.map((match) => ({
    id: match.id,
    week: match.week,
    game: match.game,
    teamId: match.team_id,
    placement: match.placement,
    players: lines
      .filter((line) => line.match_id === match.id)
      .map((line) => ({ playerId: line.player_id, name: line.epic_name, elims: line.elims, deaths: line.deaths })),
    recap: match.recap_text === null ? null : {
      text: match.recap_text,
      source: match.source,
      model: match.model,
      llmText: match.llm_text,
      input: JSON.parse(match.input),
      checks: JSON.parse(match.checks),
    },
  })));
});

app.post("/api/matches", requireAdmin, (req, res) => {
  const match = req.body;
  const problem = checkMatch(match, 0);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }

  const matchId = db.prepare("INSERT INTO matches (week, game, team_id, placement) VALUES (?, ?, ?, ?)")
    .run(match.week, match.game, match.teamId, match.placement).lastInsertRowid;
  saveLines(matchId, match.teamId, match.players);
  res.status(201).json({ message: "Saved game " + match.game + "." });
});

app.patch("/api/matches/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const saved = db.prepare("SELECT * FROM matches WHERE id = ?").get(id);
  if (!saved) {
    res.status(404).json({ error: "That result doesn't exist anymore" });
    return;
  }
  const match = {
    week: saved.week,
    game: saved.game,
    teamId: saved.team_id,
    placement: saved.placement,
    players: db.prepare("SELECT player_id AS playerId, elims, deaths FROM player_results WHERE match_id = ?").all(id),
  };
  for (const field of ["week", "game", "teamId", "placement", "players"]) {
    if (req.body[field] !== undefined) {
      match[field] = req.body[field];
    }
  }
  const problem = checkMatch(match, id);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }

  db.prepare("UPDATE matches SET week = ?, game = ?, team_id = ?, placement = ? WHERE id = ?")
    .run(match.week, match.game, match.teamId, match.placement, id);
  saveLines(id, match.teamId, match.players);
  // The stats changed, so the old recap is wrong now.
  db.prepare("DELETE FROM recaps WHERE match_id = ?").run(id);
  res.json({ message: "Saved game " + match.game + "." });
});

app.delete("/api/matches/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM matches WHERE id = ?").run(Number(req.params.id));
  if (result.changes === 0) {
    res.status(404).json({ error: "That result doesn't exist anymore" });
    return;
  }
  res.status(204).end();
});

// Clears every result and bye week. Teams are kept.
app.delete("/api/matches", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM byes").run();
  const result = db.prepare("DELETE FROM matches").run();
  res.json({ message: "Deleted " + result.changes + " results." });
});

// ---------------------------------------------------------------
// Bye weeks: a team that sits out a whole week
// ---------------------------------------------------------------
app.get("/api/byes", (req, res) => {
  const byes = db.prepare("SELECT team_id, week FROM byes ORDER BY week, team_id").all();
  res.json(byes.map((bye) => ({ teamId: bye.team_id, week: bye.week })));
});

app.post("/api/byes", requireAdmin, (req, res) => {
  const { teamId, week } = req.body;
  const team = Number.isInteger(teamId) ? db.prepare("SELECT id, name FROM teams WHERE id = ?").get(teamId) : undefined;
  if (!team) {
    res.status(400).json({ error: "Choose a team" });
    return;
  }
  if (!isWholeNumber(week, 1, getRules().weeks)) {
    res.status(400).json({ error: "Week must be a whole number from 1 to " + getRules().weeks });
    return;
  }
  // A bye means no games, so don't hide results that were already entered.
  if (db.prepare("SELECT 1 FROM matches WHERE team_id = ? AND week = ?").get(teamId, week)) {
    res.status(400).json({ error: team.name + " already has games in week " + week + ". Delete them before marking a bye" });
    return;
  }
  db.prepare("INSERT OR IGNORE INTO byes (team_id, week) VALUES (?, ?)").run(teamId, week);
  res.status(201).json({ message: team.name + " has a bye in week " + week + "." });
});

app.delete("/api/byes/:id/:week", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM byes WHERE team_id = ? AND week = ?")
    .run(Number(req.params.id), Number(req.params.week));
  if (result.changes === 0) {
    res.status(404).json({ error: "That bye doesn't exist" });
    return;
  }
  res.status(204).end();
});

// ---------------------------------------------------------------
// AI recap: read the match, ask the model, check its answer, save it.
// ---------------------------------------------------------------
app.post("/api/matches/:id/recap", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const match = readMatch(db, id);
  if (!match) {
    res.status(404).json({ error: "That result doesn't exist anymore" });
    return;
  }

  const recap = await makeRecap(match);
  db.prepare(`
    INSERT INTO recaps (match_id, text, source, model, llm_text, input, checks) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (match_id) DO UPDATE SET
      text = excluded.text, source = excluded.source, model = excluded.model, llm_text = excluded.llm_text,
      input = excluded.input, checks = excluded.checks, created_at = datetime('now')
  `).run(id, recap.text, recap.source, recap.model, recap.llmText, JSON.stringify(recap.input), JSON.stringify(recap.checks));
  res.status(201).json(recap);
});

app.delete("/api/matches/:id/recap", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM recaps WHERE match_id = ?").run(Number(req.params.id));
  if (result.changes === 0) {
    res.status(404).json({ error: "That result has no recap" });
    return;
  }
  res.status(204).end();
});

// ---------------------------------------------------------------
// Anything else
// ---------------------------------------------------------------
app.use("/api", (req, res) => {
  res.status(404).json({ error: "No such API route: " + req.method + " " + req.originalUrl });
});

// A bug in a route lands here instead of crashing the server.
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Something went wrong on the server." });
});

app.listen(port, () => {
  console.log("League API running at http://localhost:" + port);
});
