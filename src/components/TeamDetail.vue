<script setup>
import { computed } from "vue";
import { standings, teamStats, playerStats, ordinal } from "../scoring.js";

// The panel under the standings when you click a team's name.
const props = defineProps({
  team: Object,
  rules: Object,
  teams: Array,
  matches: Array,
  byes: Array,
});

const emit = defineEmits(["close"]);

const rank = computed(() => standings(props.teams, props.matches, props.rules).findIndex((row) => row.teamId === props.team.id) + 1);
const stats = computed(() => teamStats(props.team, props.matches, props.rules));

function average(value, games) {
  return games === 0 ? "–" : value.toFixed(1);
}

const statCards = computed(() => [
  { label: "Rank", value: ordinal(rank.value) },
  { label: "Total points", value: stats.value.points },
  { label: "Avg points / game", value: average(stats.value.avgPoints, stats.value.games) },
  { label: "Total elims", value: stats.value.elims },
  { label: "Avg elims / game", value: average(stats.value.avgElims, stats.value.games) },
  { label: "Avg placement", value: average(stats.value.avgPlace, stats.value.games) },
  { label: "Games", value: stats.value.games },
]);

// One row per week the team played (or had a bye).
const weekRows = computed(() => {
  const rows = [];
  for (let week = 1; week <= props.rules.weeks; week++) {
    const weekStats = teamStats(props.team, props.matches.filter((match) => match.week === week), props.rules);
    if (weekStats.games > 0) {
      rows.push({ week, games: weekStats.games, elims: weekStats.elims, avgPlace: weekStats.avgPlace.toFixed(1), points: weekStats.points });
    } else if (props.byes.some((bye) => bye.week === week && bye.teamId === props.team.id)) {
      rows.push({ week, games: "Bye", elims: "–", avgPlace: "–", points: "–" });
    }
  }
  return rows;
});

const players = computed(() => props.team.players.map((player) => playerStats(player, props.team, props.matches, props.rules)));
</script>

<template>
  <div class="panel team-detail">
    <div class="detail-head">
      <div>
        <h2>{{ team.name }}</h2>
        <p class="muted">
          {{ team.school === "" ? "No school listed" : team.school }} ·
          {{ team.players.map((player) => player.name).join(" & ") }}
        </p>
      </div>
      <button type="button" class="icon-button" @click="emit('close')">Close</button>
    </div>

    <div class="stat-cards">
      <div v-for="card in statCards" :key="card.label" class="stat-card">
        <p class="stat-value">{{ card.value }}</p>
        <p class="stat-label">{{ card.label }}</p>
      </div>
    </div>

    <h3>Weekly results</h3>
    <p v-if="weekRows.length === 0" class="hint">No games played yet.</p>
    <div v-else class="table-wrap">
      <table>
        <thead>
          <tr>
            <th class="left">Week</th>
            <th>Games</th>
            <th>Elims</th>
            <th>Avg place</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in weekRows" :key="row.week">
            <td class="name-cell">Week {{ row.week }}</td>
            <td class="num">{{ row.games }}</td>
            <td class="num">{{ row.elims }}</td>
            <td class="num">{{ row.avgPlace }}</td>
            <td class="num">{{ row.points }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3>Players</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th class="left">Player</th>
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
          <tr v-for="player in players" :key="player.playerId">
            <td class="name-cell">{{ player.name }}</td>
            <td class="num">{{ player.games }}</td>
            <td class="num">{{ player.elims }}</td>
            <td class="num">{{ average(player.avgElims, player.games) }}</td>
            <td class="num">{{ player.deaths }}</td>
            <td class="num">{{ player.games === 0 ? "–" : player.kd.toFixed(2) }}</td>
            <td class="num">{{ player.points }}</td>
            <td class="num">{{ average(player.avgPoints, player.games) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
