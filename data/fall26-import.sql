-- fall26-import.sql
-- Fall 26 "Builds" results from the Google Sheet (Navy, Gold, White tabs).
-- Run by: node seed.js fall26  (after schema.sql has made empty tables)
-- Byes and unplayed weeks have no rows. Gold W3 G3 (placement 0, 0 pts) is skipped.
-- Sheet tracks kills only, so deaths are 0. Players use the sheet's first names.

PRAGMA foreign_keys = ON;
BEGIN;

UPDATE settings SET weeks = 9 WHERE id = 1;

INSERT OR IGNORE INTO teams (name, school) VALUES
  ('MSJ Navy', 'MSJ'), ('MSJ Gold', 'MSJ'), ('MSJ White', 'MSJ');
INSERT OR IGNORE INTO players (team_id, slot, epic_name)
  SELECT t.id, p.slot, p.name FROM (
    SELECT 'MSJ Navy' AS team, 1 AS slot, 'Max' AS name UNION ALL SELECT 'MSJ Navy', 2, 'Cam'
    UNION ALL SELECT 'MSJ Gold', 1, 'Riley' UNION ALL SELECT 'MSJ Gold', 2, 'Harrison'
    UNION ALL SELECT 'MSJ White', 1, 'Ryder' UNION ALL SELECT 'MSJ White', 2, 'Ryan'
  ) p JOIN teams t ON t.name = p.team;

DELETE FROM matches WHERE team_id IN (SELECT id FROM teams WHERE name IN ('MSJ Navy', 'MSJ Gold', 'MSJ White'));

-- elims1 = slot 1 player (Max / Riley / Ryder), elims2 = slot 2 (Cam / Harrison / Ryan)
CREATE TEMP TABLE sheet (team TEXT, week INT, game INT, placement INT, elims1 INT, elims2 INT);
INSERT INTO sheet VALUES
  ('MSJ Navy',1,1,29,3,1), ('MSJ Navy',1,2,9,0,4),  ('MSJ Navy',1,3,20,0,0), ('MSJ Navy',1,4,6,4,5),
  ('MSJ Navy',2,1,5,1,6),  ('MSJ Navy',2,2,13,2,4), ('MSJ Navy',2,3,20,1,2), ('MSJ Navy',2,4,6,1,3),
  ('MSJ Navy',4,1,13,4,0), ('MSJ Navy',4,2,23,0,1), ('MSJ Navy',4,3,38,0,0), ('MSJ Navy',4,4,24,0,1),
  ('MSJ Navy',5,1,17,0,2), ('MSJ Navy',5,2,35,0,0), ('MSJ Navy',5,3,2,2,3),  ('MSJ Navy',5,4,5,1,5),
  ('MSJ Navy',7,1,9,1,4),  ('MSJ Navy',7,2,26,0,0), ('MSJ Navy',7,3,40,0,0), ('MSJ Navy',7,4,40,0,2),
  ('MSJ Navy',8,1,24,0,2), ('MSJ Navy',8,2,23,0,0), ('MSJ Navy',8,3,6,2,3),  ('MSJ Navy',8,4,12,0,0),

  ('MSJ Gold',1,1,14,1,0), ('MSJ Gold',1,2,29,0,0), ('MSJ Gold',1,3,29,0,3), ('MSJ Gold',1,4,7,0,0),
  ('MSJ Gold',3,1,40,2,0), ('MSJ Gold',3,2,16,0,0),                          ('MSJ Gold',3,4,24,0,0),
  ('MSJ Gold',4,1,23,0,0), ('MSJ Gold',4,2,30,0,0), ('MSJ Gold',4,3,30,0,0), ('MSJ Gold',4,4,20,0,0),
  ('MSJ Gold',6,1,28,0,0), ('MSJ Gold',6,2,11,0,0), ('MSJ Gold',6,3,26,1,1), ('MSJ Gold',6,4,21,0,0),
  ('MSJ Gold',7,1,10,0,0), ('MSJ Gold',7,2,7,0,1),  ('MSJ Gold',7,3,1,2,1),  ('MSJ Gold',7,4,22,0,0),
  ('MSJ Gold',9,1,17,2,0), ('MSJ Gold',9,2,8,0,0),  ('MSJ Gold',9,3,8,1,1),  ('MSJ Gold',9,4,11,2,0),

  ('MSJ White',1,1,18,1,0), ('MSJ White',1,2,21,0,0), ('MSJ White',1,3,11,2,0), ('MSJ White',1,4,31,0,0),
  ('MSJ White',3,1,17,0,0), ('MSJ White',3,2,24,0,0), ('MSJ White',3,3,19,1,0), ('MSJ White',3,4,11,2,0),
  ('MSJ White',4,1,6,1,0),  ('MSJ White',4,2,37,0,0), ('MSJ White',4,3,2,1,0),  ('MSJ White',4,4,6,3,0),
  ('MSJ White',6,1,21,0,0), ('MSJ White',6,2,7,1,1),  ('MSJ White',6,3,13,1,0), ('MSJ White',6,4,13,1,0),
  ('MSJ White',7,1,15,0,0), ('MSJ White',7,2,29,0,0), ('MSJ White',7,3,11,2,2), ('MSJ White',7,4,27,1,0),
  ('MSJ White',9,1,18,0,0), ('MSJ White',9,2,11,1,0), ('MSJ White',9,3,19,2,0), ('MSJ White',9,4,13,0,0);

INSERT INTO matches (week, game, team_id, placement)
  SELECT s.week, s.game, t.id, s.placement FROM sheet s JOIN teams t ON t.name = s.team;

INSERT INTO player_results (match_id, player_id, elims)
  SELECT m.id, p.id, CASE p.slot WHEN 1 THEN s.elims1 ELSE s.elims2 END
  FROM sheet s
  JOIN teams t   ON t.name = s.team
  JOIN matches m ON m.week = s.week AND m.game = s.game AND m.team_id = t.id
  JOIN players p ON p.team_id = t.id;

-- Weeks the sheet marks BYE. (Gold and White weeks 5 and 8 are blank in the sheet, not marked.)
DELETE FROM byes WHERE team_id IN (SELECT id FROM teams WHERE name IN ('MSJ Navy', 'MSJ Gold', 'MSJ White'));
INSERT INTO byes (team_id, week)
  SELECT t.id, b.week FROM (
    SELECT 'MSJ Navy' AS team, 3 AS week UNION ALL SELECT 'MSJ Navy', 6 UNION ALL SELECT 'MSJ Navy', 9
    UNION ALL SELECT 'MSJ Gold', 2 UNION ALL SELECT 'MSJ White', 2
  ) b JOIN teams t ON t.name = b.team;

COMMIT;
