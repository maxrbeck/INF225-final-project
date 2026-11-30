// Run with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildStats, checkRecap, templateRecap, addNames } from "./recap.js";

const match = {
  team: "MSJ Navy", week: 1, game: 2, placement: 1,
  players: [{ name: "Gryddz", elims: 20 }, { name: "RydersTNT", elims: 19 }],
  placementPoints: 65, pointsPerElim: 2
};
const failed = (checks) => checks.filter((c) => !c.passed).map((c) => c.name);

test("buildStats adds up kills and points, and leaves out names, week, game and per-player kills", function () {
  assert.deepEqual(buildStats(match), { Placement: "1st", "Team kills": 39, Points: 143 });
});

test("checkRecap passes a faithful recap", function () {
  const checks = checkRecap("The team won the game with 39 kills for 143 points.", buildStats(match));
  assert.deepEqual(failed(checks), []);
});

test("checkRecap catches an invented number and a long recap", function () {
  const checks = checkRecap("They had 50 kills. A. B.", buildStats(match));
  assert.deepEqual(failed(checks), ["Number check", "Kills check", "Length check"]);
});

test("checkRecap catches a real number used as the wrong stat", function () {
  const checks = checkRecap("The team secured 39 points with 39 kills.", buildStats(match));
  assert.deepEqual(failed(checks), ["Points check"]);
});

test("checkRecap catches made-up records, wins and other games (Assignment 12)", function () {
  const stats = buildStats(match);
  // No week or game numbers in the stats any more, so the number check also catches "2".
  assert.deepEqual(failed(checkRecap("A 2-1 record for the team.", stats)), ["Number check", "Made-up claim check"]);
  assert.deepEqual(failed(checkRecap("The team took first place in two matches.", stats)), ["Made-up claim check"]);
  assert.deepEqual(failed(checkRecap("Better than last week.", stats)), ["Made-up claim check"]);
  // Only 1st place can "win".
  const second = buildStats({ ...match, placement: 2, placementPoints: 56 });
  assert.deepEqual(failed(checkRecap("The team won with 39 kills.", second)), ["Made-up claim check"]);
});

test("checkRecap catches the placement read as kills", function () {
  const stats = buildStats({ ...match, placement: 19, placementPoints: 14 });
  assert.deepEqual(failed(checkRecap("The team finished with only 19 kills.", stats)), ["Kills check"]);
});

test("checkRecap rejects harsh words about a top-5 finish, but not about 20th", function () {
  const second = buildStats({ ...match, placement: 2, placementPoints: 56 });
  assert.deepEqual(failed(checkRecap("The team performed poorly, a dismal 2nd place finish.", second)), ["Tone check"]);
  const twentieth = buildStats({ ...match, placement: 20, placementPoints: 12 });
  assert.deepEqual(failed(checkRecap("The team performed poorly in 20th place.", twentieth)), []);
});

test("checkRecap fails empty output", function () {
  assert.equal(checkRecap("  ", buildStats(match))[0].passed, false);
});

test("addNames puts the team name back once", function () {
  assert.equal(addNames("The team won. Later the team kept going.", match), "MSJ Navy won. Later the team kept going.");
});

test("templateRecap only uses the stats", function () {
  const stats = buildStats(match);
  assert.equal(templateRecap(stats, match.team), "MSJ Navy placed 1st with 39 eliminations and earned 143 points.");
  assert.deepEqual(failed(checkRecap(templateRecap(stats, "The team"), stats)), []);
});
