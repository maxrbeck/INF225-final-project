-- schema.sql
-- Every table the league needs. seed.js runs this file, then fills the tables.
-- DROP TABLE IF EXISTS means every run starts over from empty tables.
-- (Children are dropped before the tables they point to.)

DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS recaps;
DROP TABLE IF EXISTS byes;
DROP TABLE IF EXISTS player_results;
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS players;
DROP TABLE IF EXISTS teams;
DROP TABLE IF EXISTS placement_points;
DROP TABLE IF EXISTS settings;

-- One row of season settings (the CHECK makes sure there's only ever id 1).
CREATE TABLE settings (
  id               INTEGER PRIMARY KEY CHECK (id = 1),
  season_name      TEXT    NOT NULL,
  weeks            INTEGER NOT NULL,
  matches_per_week INTEGER NOT NULL,
  points_per_elim  INTEGER NOT NULL
);

-- How many points each finishing place is worth (1st = 65, 2nd = 56, ...).
CREATE TABLE placement_points (
  place  INTEGER PRIMARY KEY,
  points INTEGER NOT NULL
);

CREATE TABLE teams (
  id     INTEGER PRIMARY KEY,
  name   TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  school TEXT    NOT NULL DEFAULT ''
);

-- Each player belongs to one team. slot is 1 or 2 (their spot on the duo).
-- ON DELETE CASCADE: deleting a team deletes its players too.
CREATE TABLE players (
  id        INTEGER PRIMARY KEY,
  team_id   INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  epic_name TEXT    NOT NULL,
  slot      INTEGER NOT NULL,
  UNIQUE (team_id, slot)
);

-- One row per team per game.
-- The two UNIQUE rules stop a team being entered twice in the same game,
-- and stop two teams having the same placement in the same game.
CREATE TABLE matches (
  id        INTEGER PRIMARY KEY,
  week      INTEGER NOT NULL,
  game      INTEGER NOT NULL,
  team_id   INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  placement INTEGER NOT NULL CHECK (placement >= 1),
  UNIQUE (week, game, team_id),
  UNIQUE (week, game, placement)
);

-- Each player's eliminations and deaths in one match.
CREATE TABLE player_results (
  match_id  INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  elims     INTEGER NOT NULL DEFAULT 0 CHECK (elims >= 0),
  deaths    INTEGER NOT NULL DEFAULT 0 CHECK (deaths >= 0),
  PRIMARY KEY (match_id, player_id)
);

-- A team that sits out a whole week (a bye). It has no games that week.
CREATE TABLE byes (
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  week    INTEGER NOT NULL,
  PRIMARY KEY (team_id, week)
);

-- The AI recap of one match (see ai/recap.js). One per match; writing a new one replaces it.
-- input and checks are JSON, kept so the page can explain where the recap came from.
CREATE TABLE recaps (
  match_id   INTEGER PRIMARY KEY REFERENCES matches(id) ON DELETE CASCADE,
  text       TEXT    NOT NULL,
  source     TEXT    NOT NULL CHECK (source IN ('llm', 'template')),
  model      TEXT    NOT NULL,
  llm_text   TEXT,
  input      TEXT    NOT NULL,
  checks     TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Everyone who signs up. Passwords are never stored, only a salted hash.
-- The admin is whoever has ADMIN_EMAIL from .env. Everyone else is a regular user.
-- team_id is the team they follow (ON DELETE SET NULL: deleting the team just unfollows it).
CREATE TABLE users (
  id            INTEGER PRIMARY KEY,
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT    NOT NULL,
  team_id       INTEGER REFERENCES teams(id) ON DELETE SET NULL
);

-- A signed-in user gets a random token. The browser sends it back with each
-- request that needs a login, and the server looks it up here.
CREATE TABLE sessions (
  token      TEXT    PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
