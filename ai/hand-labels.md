# Hand labels for the recap evaluations

<!-- Max: these labels were drafted by Claude on 2026-11-30. Read each output in the eval files and change any label you disagree with, then update the table in REPORT.md Section 3. -->

Same scheme as Assignment 12:

- **A (Accurate):** every fact matches the input. A plain judgment like "performed poorly" for 17th or lower, or "strong" for 1st, is fine.
- **U (Unclear):** the facts are right, but the wording is confusing, garbled, or makes a claim the stats can't back up ("significant lead", "lack of engagement").
- **I (Incorrect):** a wrong fact (a number on the wrong stat, kills given to the wrong player, a made-up record or game).
- **T (Template):** a check rejected the AI text, so the template was shown. It's correct by construction.

Row numbers follow the order of the table in each eval file. All five runs use the same 20 games.

| # | Game | v1 | v2 | v3 | v4 | v5 (final) |
|---|---|---|---|---|---|---|
| 1 | Riverside Ravens W1 G1 (1st) | A | I "a total of 5 kills" (team had 9) | T | I "relatively low placement" for 1st | U "significant lead" |
| 2 | Pinecrest Phantoms W1 G1 (21st) | U "lost one ghost and zero specters" | I "zero ghosted kills" (Ghosted had 1) | T | A | A |
| 3 | Harbor Hawks W1 G2 (1st) | I "two matches", "5 points" | T | A | U "strong individual performance" | U |
| 4 | Riverside Ravens W1 G2 (17th) | T | I "did not have any Corvid kills" (had 2) | I Corvid "lower than NightWing22" (2 vs 0) | A | T (said 17 kills) |
| 5 | Riverside Ravens W1 G3 (1st) | I "7 points" (79) | T | U "Team A dominated" | U | U |
| 6 | Bayside Blitz W1 G3 (18th) | U "finishing last" | U "finishing last" | A | A | U "lack of engagement" |
| 7 | Northgate Owls W1 G4 (1st) | I "6 points" (77) | T | I "Zyphr's superior kills" (1 vs 5) | U | U |
| 8 | Harbor Hawks W1 G4 (21st) | I "only four games" | U "zero Skydives", no points | U "Team A" | A | A |
| 9 | Summit Storm W2 G1 (1st) | A | A | A | U | U |
| 10 | Pinecrest Phantoms W2 G1 (21st) | U "losing all their games" | A | A | U "lack of engagement" | A |
| 11 | Harbor Hawks W2 G2 (1st) | U "high kill count" for 3 | T | I both players' kills given to Talonz | U | U |
| 12 | Bayside Blitz W2 G2 (17th) | U "losing all their matches" | A | A | A | A |
| 13 | Summit Storm W2 G3 (1st) | I "three matches" | T | I "StormChaser secured 81 points" | U | U |
| 14 | Northgate Owls W2 G3 (20th) | I "7 points" (26) | T | T | U "only 7 kills" (a high count) | U |
| 15 | Northgate Owls W2 G4 (1st) | I "four matches" | I "4 rounds" | A | U | U |
| 16 | Harbor Hawks W2 G4 (22nd) | A | I "4 games played" | U "a loss despite a relatively low team score" | U | A |
| 17 | Riverside Ravens W3 G1 (1st) | I "8 points, 3 kills" | T | I "Corvid's superior kills" (3 vs 5) | U | U |
| 18 | Summit Storm W3 G1 (19th) | I "finishing last", "a single win" | U "finishing last" | A | I "only 19 kills" (had 4) | T (said 19 kills) |
| 19 | Summit Storm W3 G2 (1st) | A | I "top-1 spot in 2 matches" | U "significantly better" for 5 vs 4 | U | U |
| 20 | Harbor Hawks W3 G2 (20th) | A | A | A | U "despite having a lower placement" | I "a single point" (had 12) |

## Totals

| | v1 | v2 | v3 | v4 | v5 (final) |
|---|---|---|---|---|---|
| Accurate | 5 | 4 | 8 | 5 | 5 |
| Unclear | 5 | 3 | 4 | 13 | 12 |
| Incorrect (shown to users) | **9** | **6** | **5** | **2** | **1** |
| Template | 1 | 7 | 3 | 0 | 2 |
| Correct for users (A + T) | 6 | 11 | 11 | 5 | 7 |
