<script setup>
import { ref, computed } from "vue";
import { standings, teamStats, allPlayerStats } from "../scoring.js";
import { authHeaders } from "../auth.js";
import TeamDetail from "./TeamDetail.vue";

const props = defineProps({
  rules: Object,
  teams: Array,
  matches: Array,
  byes: Array,
  isAdmin: Boolean,
  followTeamId: Number, // the team the signed-in user follows, or null
});

const emit = defineEmits(["changed"]);

const view = ref("teams"); // "teams" or "players"
const search = ref("");
const selectedTeamId = ref(null);
const message = ref("");

const weekNumbers = computed(() => {
  const numbers = [];
  for (let week = 1; week <= props.rules.weeks; week++) {
    numbers.push(week);
  }
  return numbers;
});

function matchesSearch(text) {
  return text.toLowerCase().includes(search.value.trim().toLowerCase());
}

// Rank comes from the full list, so it stays right while searching.
const teamRows = computed(() => {
  return standings(props.teams, props.matches, props.rules)
    .map((row, index) => ({ ...row, rank: index + 1 }))
    .filter((row) => matchesSearch(row.team));
});

const playerRows = computed(() => {
  return allPlayerStats(props.teams, props.matches, props.rules)
    .map((player, index) => ({ ...player, rank: index + 1 }))
    .filter((player) => matchesSearch(player.name) || matchesSearch(player.team));
});

// One team's points in one week: a number, "BYE", or "–".
function weekCell(teamId, week) {
  const team = props.teams.find((team) => team.id === teamId);
  const stats = teamStats(team, props.matches.filter((match) => match.week === week), props.rules);
  if (stats.games > 0) {
    return stats.points;
  }
  return props.byes.some((bye) => bye.week === week && bye.teamId === teamId) ? "BYE" : "–";
}

// Shows "–" instead of 0.0 for teams and players with no games.
function average(value, games) {
  return games === 0 ? "–" : value.toFixed(1);
}

const selectedTeam = computed(() => props.teams.find((team) => team.id === selectedTeamId.value));

function selectTeam(teamId) {
  selectedTeamId.value = teamId;
}

async function clearResults() {
  if (!confirm("Delete all " + props.matches.length + " results and any bye weeks? Teams will be kept.")) {
    return;
  }
  const response = await fetch("/api/matches", { method: "DELETE", headers: authHeaders() });
  const data = await response.json();
  message.value = response.ok ? data.message : data.error;
  emit("changed");
}
</script>

<template>
  <section class="page">
    <div class="page-head">
      <h1>Season tracker</h1>
      <div v-if="isAdmin" class="actions">
        <button class="danger" :disabled="matches.length === 0" @click="clearResults">Clear all results</button>
      </div>
    </div>

    <div class="toolbar">
      <div class="segmented">
        <button class="seg" :class="{ active: view === 'teams' }" @click="view = 'teams'">Teams</button>
        <button class="seg" :class="{ active: view === 'players' }" @click="view = 'players'">Players</button>
      </div>
      <label class="inline-label">Search
        <input v-model="search" type="search" placeholder="Team or player name">
      </label>
    </div>

    <div class="panel">
      <p v-if="message" class="message">{{ message }}</p>
      <p v-if="teams.length === 0" class="message">No teams yet. The admin can add them on the Rosters tab.</p>
      <p v-else-if="matches.length === 0" class="message">No results yet. They'll show up here once they're entered on Match night.</p>
      <p v-else-if="(view === 'teams' ? teamRows : playerRows).length === 0" class="message">Nothing matches "{{ search.trim() }}".</p>

      <div class="table-wrap">
        <table v-if="view === 'teams'">
          <thead>
            <tr>
              <th class="left">#</th>
              <th class="left">Team</th>
              <th v-for="week in weekNumbers" :key="week">W{{ week }}</th>
              <th>Games</th>
              <th>Elims</th>
              <th>Avg place</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in teamRows"
              :key="row.teamId"
              :class="{ selected: row.teamId === selectedTeamId, followed: row.teamId === followTeamId }"
            >
              <td><span class="rank" :class="row.rank <= 3 ? 'rank-' + row.rank : ''">{{ row.rank }}</span></td>
              <td class="name-cell">
                <button class="link-button" @click="selectTeam(row.teamId)">{{ row.team }}</button>
                <span v-if="row.teamId === followTeamId" class="follow-star" title="You follow this team">★</span>
              </td>
              <td v-for="week in weekNumbers" :key="week" class="num">{{ weekCell(row.teamId, week) }}</td>
              <td class="num">{{ row.games }}</td>
              <td class="num">{{ row.elims }}</td>
              <td class="num">{{ average(row.avgPlace, row.games) }}</td>
              <td class="num total">{{ row.points }}</td>
            </tr>
          </tbody>
        </table>

        <table v-else>
          <thead>
            <tr>
              <th class="left">#</th>
              <th class="left">Player</th>
              <th class="left">Team</th>
              <th>Games</th>
              <th>Elims</th>
              <th>Avg elims</th>
              <th>Deaths</th>
              <th>K/D</th>
              <th>Points</th>
              <th>Avg pts</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="player in playerRows" :key="player.playerId">
              <td><span class="rank" :class="player.rank <= 3 ? 'rank-' + player.rank : ''">{{ player.rank }}</span></td>
              <td class="name-cell">{{ player.name }}</td>
              <td class="muted">{{ player.team }}</td>
              <td class="num">{{ player.games }}</td>
              <td class="num">{{ player.elims }}</td>
              <td class="num">{{ average(player.avgElims, player.games) }}</td>
              <td class="num">{{ player.deaths }}</td>
              <td class="num">{{ player.games === 0 ? "–" : player.kd.toFixed(2) }}</td>
              <td class="num total">{{ player.points }}</td>
              <td class="num">{{ average(player.avgPoints, player.games) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <TeamDetail
      v-if="selectedTeam"
      :team="selectedTeam"
      :rules="rules"
      :teams="teams"
      :matches="matches"
      :byes="byes"
      @close="selectedTeamId = null"
    />
  </section>
</template>

<style scoped>
tr.followed .name-cell {
  font-weight: 600;
}

.follow-star {
  color: var(--accent);
  margin-left: 6px;
}
</style>
