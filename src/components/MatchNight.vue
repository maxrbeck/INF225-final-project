<script setup>
import { ref, computed } from "vue";
import { standings, matchPoints } from "../scoring.js";
import ResultForm from "./ResultForm.vue";
import GameItem from "./GameItem.vue";

const props = defineProps({
  rules: Object,
  teams: Array,
  matches: Array,
  byes: Array,
  isAdmin: Boolean,
});

const emit = defineEmits(["changed"]);

// Start on the latest week that has results.
const latest = props.matches.reduce((highest, match) => Math.max(highest, match.week), 1);
const week = ref(Math.min(latest, props.rules.weeks));

const formTeamId = ref(""); // the team in the results form ("" = none)
const filterTeamId = ref(""); // "Games entered" filter ("" = all teams)
const sortBy = ref("game"); // "game" or "team"

function teamName(teamId) {
  const team = props.teams.find((team) => team.id === teamId);
  return team ? team.name : "Unknown team";
}

const weekMatches = computed(() => props.matches.filter((match) => match.week === week.value));
const weekByes = computed(() => props.byes.filter((bye) => bye.week === week.value));

// Only teams that played this week, best first.
const ranked = computed(() => standings(props.teams, weekMatches.value, props.rules).filter((row) => row.games > 0));

const gameNumbers = computed(() => {
  const numbers = [];
  for (let game = 1; game <= props.rules.matchesPerWeek; game++) {
    numbers.push(game);
  }
  return numbers;
});

// Points for one team in one game, or "–" if it has no result.
function gamePoints(teamId, game) {
  const match = weekMatches.value.find((match) => match.teamId === teamId && match.game === game);
  return match ? matchPoints(match, props.rules) : "–";
}

// "Games entered": only the chosen team (if any), sorted by game or by team.
const shownGames = computed(() => {
  const shown = weekMatches.value.filter((match) => filterTeamId.value === "" || match.teamId === filterTeamId.value);
  return shown.sort((a, b) => {
    if (sortBy.value === "team" && a.teamId !== b.teamId) {
      return teamName(a.teamId).localeCompare(teamName(b.teamId));
    }
    if (a.game !== b.game) {
      return a.game - b.game;
    }
    return a.placement - b.placement;
  });
});

// "Edit" on a game loads that team's whole week into the form.
function editTeam(teamId) {
  formTeamId.value = teamId;
  document.querySelector("#result-form").scrollIntoView({ behavior: "smooth", block: "start" });
}
</script>

<template>
  <section class="page">
    <div class="page-head">
      <h1>Match night</h1>
      <label class="inline-label">Week
        <select v-model.number="week">
          <option v-for="w in rules.weeks" :key="w" :value="w">Week {{ w }}</option>
        </select>
      </label>
    </div>

    <div class="columns">
      <ResultForm
        v-if="isAdmin"
        :rules="rules"
        :teams="teams"
        :matches="matches"
        :byes="byes"
        :week="week"
        :team-id="formTeamId"
        @choose-team="formTeamId = $event"
        @saved="emit('changed')"
      />

      <div class="panel results-panel">
        <h2>Week {{ week }} results</h2>

        <p v-if="weekMatches.length === 0 && weekByes.length === 0" class="message">
          No results entered for week {{ week }} yet.
        </p>

        <template v-else>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th class="left">#</th>
                  <th class="left">Team</th>
                  <th v-for="game in gameNumbers" :key="game">G{{ game }}</th>
                  <th>Elims</th>
                  <th>Avg place</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in ranked" :key="row.teamId">
                  <td><span class="rank" :class="index < 3 ? 'rank-' + (index + 1) : ''">{{ index + 1 }}</span></td>
                  <td class="name-cell">{{ row.team }}</td>
                  <td v-for="game in gameNumbers" :key="game" class="num">{{ gamePoints(row.teamId, game) }}</td>
                  <td class="num">{{ row.elims }}</td>
                  <td class="num">{{ row.avgPlace.toFixed(1) }}</td>
                  <td class="num total">{{ row.points }}</td>
                </tr>
                <!-- Teams on a bye go under the ranked teams. -->
                <tr v-for="bye in weekByes" :key="'bye-' + bye.teamId">
                  <td class="num">–</td>
                  <td class="name-cell">{{ teamName(bye.teamId) }}</td>
                  <td class="muted" :colspan="rules.matchesPerWeek + 3">Bye week</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="toolbar games-toolbar">
            <h3>Games entered</h3>
            <div class="toolbar">
              <label class="inline-label">Team
                <select v-model="filterTeamId">
                  <option value="">All teams</option>
                  <option v-for="team in teams" :key="team.id" :value="team.id">{{ team.name }}</option>
                </select>
              </label>
              <label class="inline-label">Sort by
                <select v-model="sortBy">
                  <option value="game">Game</option>
                  <option value="team">Team</option>
                </select>
              </label>
            </div>
          </div>

          <p v-if="shownGames.length === 0 && filterTeamId !== ''" class="message">
            {{ teamName(filterTeamId) }} has no games entered for week {{ week }}.
          </p>

          <ul class="match-list">
            <GameItem
              v-for="match in shownGames"
              :key="match.id"
              :match="match"
              :team-name="teamName(match.teamId)"
              :rules="rules"
              :is-admin="isAdmin"
              :editing="match.teamId === formTeamId"
              @edit="editTeam(match.teamId)"
              @changed="emit('changed')"
            />
          </ul>
        </template>
      </div>
    </div>
  </section>
</template>
