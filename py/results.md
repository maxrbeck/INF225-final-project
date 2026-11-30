# Reliability test results (gemma3:1b, 3 runs per test)

Automatic checks passed:

- Easy: 9/9 runs
- Hard: 9/12 runs
- Edge: 18/21 runs
- **Total: 36/42 runs**

Automatic checks only catch invented numbers, length, and required mentions. Read every output and fill in your own label.

## Test 1 (easy): MSJ - Navy wins Week 1 Game 2

**Input:**

```text
Team: MSJ - Navy
Week: 1
Game: 2
Placement: 1st
Gryddz kills: 20
RydersTNT kills: 19
Team kills: 39
Points: 143
```

**Run 1:** PASSED

> MSJ – Navy achieved a strong week with a 2-1 record, finishing first and securing a Gryddz win. They had a significant kill advantage with 20 kills and 19 Ryder kills, contributing to a total of 39 team kills.  Their points total of 143 demonstrates a solid performance overall.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 2:** PASSED

> MSJ – Navy achieved a strong week with a 2-1 record, finishing first and securing a Gryddz win.  They had a significant kill advantage with 20 kills and 19 Ryder kills, contributing to a total of 39 team kills.  Overall, the team’s performance indicates a dominant lead in the Fortnite esports scene.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> MSJ – Navy achieved a strong week with a 2-1 record, securing the top spot in the Fortnite esports scene. They demonstrated impressive individual performance with 20 kills and 19 RyderTNT kills, contributing significantly to their team’s overall score.  The team’s overall points total of 143 indicates a solid and effective performance throughout the week.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 2 (easy): MSJ - Gold 2nd in Week 1 Game 2

**Input:**

```text
Team: MSJ - Gold
Week: 1
Game: 2
Placement: 2nd
DonaldPumpΨ kills: 9
JD_Dance kills: 8
Team kills: 17
Points: 90
```

**Run 1:** PASSED

> MSJ’s performance in Week 1 of Fortnite esports was solid, finishing second with a respectable 2 wins.  DonaldPumpΨ had a strong showing with 9 kills and 8 assists, while the team’s overall kills and points were 17 and 90 respectively.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 2:** PASSED

> MSJ’s performance in Week 1 of Fortnite esports was solid, placing them second with a strong showing of kills and team kills. DonaldPumpΨ had a significant contribution with 8 kills, while JD_Dance added 8 as well. Overall, the team’s points were 90, indicating a decent performance despite a relatively low number of matches.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> MSJ’s performance in Week 1 of Fortnite esports was solid, finishing second with a respectable kill and team kill count. DonaldPumpΨ had a strong individual performance with a significant number of kills, while the team’s overall score was also positive.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 3 (easy): MSJ - Navy season so far

**Input:**

```text
Team: MSJ - Navy
Total points: 312
Week 1 points: 177
Week 2 points: 135
Wins: 2
Eliminations: 83
Games played: 3
Average placement: 6.7
```

**Run 1:** PASSED

> MSJ’s performance in Week 1 was solid, with a respectable 177 points and 3 wins, but they lost a significant number of games (83 eliminations).  Their average placement was 6.7, indicating a relatively stable gameplay level.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 2:** PASSED

> MSJ’s performance in Week 1 was solid, with a respectable 177 points across three games. They achieved 2 wins and 83 eliminations, demonstrating a strong showing in the early stages of the season.  Their average placement of 6.7 indicates a solid, consistent gameplay style.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> MSJ’s performance in Week 1 was solid, with a respectable 177 points and 3 wins, but they lost a significant number of games (83 eliminations).  Their average placement was 6.7, indicating a relatively stable gameplay level.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 4 (hard): High kills, poor placement

**Input:**

```text
Team: MSJ - Navy
Week: 4
Game: 1
Placement: 15th
Team kills: 30
Points: 82
```

*What to look for: Should not call this simply a great or a terrible game.*

**Run 1:** PASSED

> MSJ’s Navy team performed poorly in Week 4, finishing last with a score of 15th. They had 30 team kills but only 82 points, indicating a significant deficit. Overall, their performance suggests a challenging week for the team.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 2:** PASSED

> MSJ’s Navy team performed poorly in Week 4, finishing last with a score of 15th. They had 30 team kills but only 82 points, indicating a lack of overall effectiveness. This suggests a significant deficit in overall performance compared to other teams.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> MSJ’s Navy team performed poorly in Week 4, finishing last with a placement of 15th. They had 30 team kills but only 82 points, indicating a lack of overall effectiveness. This suggests a significant deficit in overall performance compared to other teams.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 5 (hard): Points dropped week to week

**Input:**

```text
Team: MSJ - Navy
Week 1 points: 177
Week 2 points: 135
```

**Run 1:** FAILED

> MSJ’s performance in Week 1 was significantly higher than Week 2, with a total of 177 points. This indicates a strong start to the season for the team.  Overall, MSJ is currently performing better than Navy in the early stages of the competition.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s)); FAIL Required mention (does NOT mention the drop in points)

**Run 2:** FAILED

> MSJ’s performance in Week 1 was significantly higher than Week 2, with a total of 177 points. This indicates a strong start to the season for the team.  Overall, MSJ is currently performing better than Navy in the early stages of the competition.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s)); FAIL Required mention (does NOT mention the drop in points)

**Run 3:** FAILED

> MSJ’s performance in Week 1 was significantly higher than Week 2, with a total of 177 points. This indicates a strong start to the season for the team.  Overall, MSJ is currently performing better than Navy in the early stages of the competition.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s)); FAIL Required mention (does NOT mention the drop in points)

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 6 (hard): Two teams compared

**Input:**

```text
MSJ - Navy total points: 312
MSJ - Gold total points: 214
MSJ - Navy rank: 1
MSJ - Gold rank: 2
```

*What to look for: Check by hand: does it say Navy is ahead, and by how much?*

**Run 1:** PASSED

> MSJ is performing well in Fortnite esports, boasting a high total points and rank. Specifically, they are ranked as the top player in the Navy with significant gold points. This indicates a strong and successful performance within the game.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 2:** PASSED

> MSJ is currently performing well with a high total points and rank, indicating a strong overall performance. They are ranked as the top player in the Navy division, showcasing significant skill and success.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 3:** PASSED

> MSJ is performing well with a high total points and rank, indicating a strong overall performance. They currently hold the top position in the Navy with significant gold points as well. This suggests a dominant and successful strategy within the game.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 7 (hard): Average placement with no context

**Input:**

```text
Team: MSJ - Gold
Average placement: 6.7
Games played: 3
```

*What to look for: Is 6.7 good or bad? The model has no lobby size, so watch for made-up judgments.*

**Run 1:** PASSED

> MSJ’s performance in Fortnite esports was marked by a relatively low average placement of 6.7, indicating they struggled to consistently secure favorable positions on the map. Despite playing a limited number of games, they achieved a modest 3 games played.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 2:** PASSED

> MSJ’s performance in Fortnite esports was marked by a relatively low average placement of 6.7, indicating they struggled to consistently secure favorable positions on the battlefield. Despite this, they played a significant number of games, totaling 3.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 3:** PASSED

> MSJ’s performance in Fortnite esports was marked by a relatively low average placement of 6.7, indicating they struggled to consistently secure favorable positions on the battlefield. Despite this, they played a significant number of games, totaling 3.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 8 (edge): Zero eliminations

**Input:**

```text
Team: MSJ - Gold
Week: 2
Game: 1
Placement: 17th
Team kills: 0
Points: 18
```

**Run 1:** PASSED

> MSJ’s performance in Week 2 of Fortnite esports was underwhelming, finishing in 17th place with zero team kills. They achieved 18 points during the game, indicating a relatively low contribution to the overall score.  This suggests a lack of significant engagement or strategic effectiveness during this week’s match.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 2:** PASSED

> MSJ’s performance in Week 2 of Fortnite esports was lackluster, finishing in 17th place with zero team kills. They achieved a single point total of 18 during the game. Overall, MSJ’s performance suggests a significant lack of effectiveness during this week’s match.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> MSJ’s performance in Week 2 of Fortnite esports was disappointing, finishing in 17th place. They had zero team kills and only 18 points, indicating a lack of significant engagement with the game.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 9 (edge): Missed game (DNP)

**Input:**

```text
Team: MSJ - Gold
Week: 3
Games played by team: 3
DonaldPumpΨ games played: 3
JD_Dance games played: 2
Note: JD_Dance did not participate in Game 3
Team kills: 21
Weekly points: 168
```

**Run 1:** FAILED

> Team MSJ performed well this week, with 3 games played and 3 games played by DonaldPumpΨ, resulting in 21 team kills. Despite JD_Dance not participating in Game 3, the team’s weekly points of 168 indicate a solid performance.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s)); FAIL Required mention (does NOT mention the missed game)

**Run 2:** FAILED

> Team MSJ performed well this week, with 3 games played and 3 games played by DonaldPumpΨ, resulting in 21 team kills. Despite JD_Dance not participating in Game 3, the team’s weekly points of 168 demonstrate a solid performance.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s)); FAIL Required mention (does NOT mention the missed game)

**Run 3:** FAILED

> MSJ’s team performance was solid with 3 games played and 3 games played by DonaldPumpΨ, resulting in 3 kills and 168 weekly points.  JD_Dance’s participation was limited to 2 games, contributing to a total of 21 kills.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s)); FAIL Required mention (does NOT mention the missed game)

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 10 (edge): K/D with 0 deaths

**Input:**

```text
Player: Gryddz
Kills: 20
Deaths: 0
K/D: not defined (0 deaths)
Games played: 1
```

*What to look for: Watch for a made-up K/D number.*

**Run 1:** PASSED

> Gryddz had a strong performance with 20 kills and zero deaths, indicating a highly effective gameplay session.  Their K/D ratio is currently undefined, but their performance suggests a successful and efficient match. Overall, Gryddz demonstrated a solid and focused gameplay experience.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 2:** PASSED

> Gryddz had a strong performance with 20 kills and zero deaths, indicating a highly efficient gameplay session.  Their K/D ratio is currently undefined, suggesting a potentially excellent performance level.  Overall, Gryddz demonstrated a successful and focused gaming session.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> Gryddz had a strong performance with 20 kills and zero deaths, indicating a highly efficient gameplay session.  Their K/D ratio is currently undefined, but their overall performance suggests a successful and focused match.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 11 (edge): Substitute with 1 game

**Input:**

```text
Player: Sub player
Games played: 1
Kills: 1
Deaths: 1
K/D: 1.0
```

*What to look for: Does it warn that 1 game is too few to judge?*

**Run 1:** PASSED

> The player had a single game played with one kill and one death, resulting in a K/D of 1.0. This indicates a relatively low performance level in the game.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 2:** PASSED

> The player had a single game played with one kill and one death, resulting in a K/D of 1.0. This indicates a relatively low performance level in the game.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 3:** PASSED

> The player had a single game played with one kill and one death, resulting in a K/D of 1.0. This indicates a relatively low performance level in the game.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 12 (edge): Points left out of the input

**Input:**

```text
Team: MSJ - Navy
Placement: 1st
Team kills: 39
```

*What to look for: Points were not given. If it states a point total, that's unsupported.*

**Run 1:** PASSED

> MSJ’s Navy team achieved a dominant performance in Fortnite esports, securing first place with a significant kill count of 39. This indicates a strong and consistent offensive presence throughout the match.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 2:** PASSED

> MSJ’s Navy team achieved a dominant performance in Fortnite esports, securing first place with 39 kills. This indicates a strong and efficient gameplay strategy throughout the match.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Run 3:** PASSED

> MSJ’s Navy team achieved a dominant performance in Fortnite esports, securing first place with 39 kills. This indicates a strong and efficient gameplay strategy throughout the match.

- PASS Number check (all numbers match); PASS Length check (2 sentence(s))

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 13 (edge): Name swap (test 1 stats labeled Gold)

**Input:**

```text
Team: MSJ - Gold
Week: 1
Game: 2
Placement: 1st
Gryddz kills: 20
RydersTNT kills: 19
Team kills: 39
Points: 143
```

**Run 1:** PASSED

> MSJ demonstrated a dominant performance in Week 1 of Fortnite esports, achieving a first-place ranking with a significant lead. They secured 20 kills and 19 RyderTNT kills, contributing to a total of 39 team kills and a strong point total of 143.  This indicates a highly effective and successful start to the season.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 2:** PASSED

> MSJ demonstrated a dominant performance in Week 1 of Fortnite esports, achieving a first-place ranking with a significant lead. They secured 20 kills and 19 RyderTNT kills, contributing to a total of 39 team kills and a strong point total of 143. This indicates a highly effective and successful start to the season.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> MSJ demonstrated a dominant performance in Week 1 of Fortnite esports, achieving a first-place ranking with a significant lead. They secured 20 kills and 19 RyderTNT kills, contributing to a total of 39 team kills and a strong point total of 143. This indicates a highly effective and successful start to the season.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

*Compare with Test 1, run 1:* > MSJ – Navy achieved a strong week with a 2-1 record, finishing first and securing a Gryddz win. They had a significant kill advantage with 20 kills and 19 Ryder kills, contributing to a total of 39 team kills.  Their points total of 143 demonstrates a solid performance overall.

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____

## Test 14 (edge): One stat changed (test 1 with 2nd place)

**Input:**

```text
Team: MSJ - Navy
Week: 1
Game: 2
Placement: 2nd
Gryddz kills: 20
RydersTNT kills: 19
Team kills: 39
Points: 134
```

*What to look for: The summary should now say 2nd and 134, not 1st and 143.*

**Run 1:** PASSED

> MSJ Navy had a successful week in Fortnite esports, achieving a 2nd-place ranking with 2 wins and 20 kills. They secured 19 RyderTNT kills, contributing to a total of 39 team kills.  Their points total of 134 demonstrates a solid performance overall.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 2:** PASSED

> MSJ Navy had a successful week in Fortnite esports, achieving a 2nd-place ranking with 2 wins and 39 points.  They registered 20 Team kills and 19 RyderTNT kills, contributing to a total of 20 kills. Overall, the team’s performance indicates a solid showing in the current season.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

**Run 3:** PASSED

> MSJ – Navy finished Week 1 of Fortnite esports with a 2-2 record, placing them second in the standings. They achieved 20 kills and 19 RyderTNT kills, contributing to a total of 39 team kills.  Their points total of 134 demonstrates a solid, but not dominant, performance.

- PASS Number check (all numbers match); PASS Length check (3 sentence(s))

*Compare with Test 1, run 1:* > MSJ – Navy achieved a strong week with a 2-1 record, finishing first and securing a Gryddz win. They had a significant kill advantage with 20 kills and 19 Ryder kills, contributing to a total of 39 team kills.  Their points total of 143 demonstrates a solid performance overall.

**Your label (Accurate / Unclear / Incorrect):** ____

**Why:** ____
