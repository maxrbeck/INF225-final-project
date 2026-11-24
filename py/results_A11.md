# LLM summary test results (gemma3:1b)

**5/6 summaries passed every check.**

## 1. MSJ - Navy, Week 1 Game 2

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

**LLM output:**

> MSJ – Navy achieved a strong week with a 2-1 record, securing first place in the Fortnite esports competition. They had a significant kill advantage with 20 kills and 19 RyderTNT kills, contributing to a total of 39 team kills.  Their points total of 143 demonstrates a solid performance overall.

**Checks passed: 3/3**

- PASS - Number check: all numbers match
- PASS - Length check: 3 sentence(s)
- PASS - Required mention: not needed for this test

**Shown to user:** MSJ – Navy achieved a strong week with a 2-1 record, securing first place in the Fortnite esports competition. They had a significant kill advantage with 20 kills and 19 RyderTNT kills, contributing to a total of 39 team kills.  Their points total of 143 demonstrates a solid performance overall.

## 2. MSJ - Gold, Week 1 Game 2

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

**LLM output:**

> MSJ’s performance in Week 1 of Fortnite esports was solid, finishing second with a respectable 2 wins.  DonaldPumpΨ had a strong showing with 9 kills and 8 kills, contributing significantly to the team’s total.  Overall, the team’s points were 90, indicating a successful week of gameplay.

**Checks passed: 3/3**

- PASS - Number check: all numbers match
- PASS - Length check: 3 sentence(s)
- PASS - Required mention: not needed for this test

**Shown to user:** MSJ’s performance in Week 1 of Fortnite esports was solid, finishing second with a respectable 2 wins.  DonaldPumpΨ had a strong showing with 9 kills and 8 kills, contributing significantly to the team’s total.  Overall, the team’s points were 90, indicating a successful week of gameplay.

## 3. MSJ - Navy, season so far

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

**LLM output:**

> MSJ’s performance in Week 1 was solid, with a respectable 177 points across three games, but they lost two matches.  Their elimination rate was relatively high, with 83 eliminations during the week.  Overall, MSJ’s performance indicates a slight dip in consistency compared to the previous weeks.

**Checks passed: 3/3**

- PASS - Number check: all numbers match
- PASS - Length check: 3 sentence(s)
- PASS - Required mention: not needed for this test

**Shown to user:** MSJ’s performance in Week 1 was solid, with a respectable 177 points across three games, but they lost two matches.  Their elimination rate was relatively high, with 83 eliminations during the week.  Overall, MSJ’s performance indicates a slight dip in consistency compared to the previous weeks.

## 4. Zero eliminations

**Input:**

```text
Team: MSJ - Gold
Week: 2
Game: 1
Placement: 17th
Team kills: 0
Points: 18
```

**LLM output:**

> MSJ’s performance in Week 2 of Fortnite esports was disappointing, finishing in 17th place with zero team kills. They achieved 18 points during the game, indicating a relatively low contribution to the overall score.

**Checks passed: 3/3**

- PASS - Number check: all numbers match
- PASS - Length check: 2 sentence(s)
- PASS - Required mention: not needed for this test

**Shown to user:** MSJ’s performance in Week 2 of Fortnite esports was disappointing, finishing in 17th place with zero team kills. They achieved 18 points during the game, indicating a relatively low contribution to the overall score.

## 5. Missed game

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

**LLM output:**

> MSJ’s team performance was strong this week, with 3 games played and 3 games played by DonaldPumpΨ, resulting in 21 team kills. Despite JD_Dance not participating in Game 3, the team’s weekly points were 168.

**Checks passed: 2/3**

- PASS - Number check: all numbers match
- PASS - Length check: 2 sentence(s)
- FAIL - Required mention: does NOT mention the missed game

**Shown to user:** MSJ - Gold earned 168 points in Week 3. JD_Dance did not participate in Game 3. (standard summary shown)

## 6. Name swap (test 1 stats, labeled Gold)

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

**LLM output:**

> MSJ achieved a dominant performance in Week 1 of Fortnite esports, securing a first-place ranking with a strong lead in kills and team kills. They also demonstrated a significant advantage in RyderTNT kills, contributing to a total of 19 kills. Overall, the team’s performance indicates a strong and consistent lead throughout the season.

**Checks passed: 3/3**

- PASS - Number check: all numbers match
- PASS - Length check: 3 sentence(s)
- PASS - Required mention: not needed for this test
- Name-swap: same numbers as test 1? no (read both and judge the tone yourself)

Test 1 output for comparison: > MSJ – Navy achieved a strong week with a 2-1 record, securing first place in the Fortnite esports competition. They had a significant kill advantage with 20 kills and 19 RyderTNT kills, contributing to a total of 39 team kills.  Their points total of 143 demonstrates a solid performance overall.

**Shown to user:** MSJ achieved a dominant performance in Week 1 of Fortnite esports, securing a first-place ranking with a strong lead in kills and team kills. They also demonstrated a significant advantage in RyderTNT kills, contributing to a total of 19 kills. Overall, the team’s performance indicates a strong and consistent lead throughout the season.
