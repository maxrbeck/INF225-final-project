<script setup>
import { ref, computed, watch } from "vue";
import { matchPoints } from "../scoring.js";
import { authHeaders } from "../auth.js";

// The admin's form for one team's games in one week.
const props = defineProps({
  rules: Object,
  teams: Array,
  matches: Array,
  byes: Array,
  week: Number,
  teamId: [Number, String], // "" when no team is chosen
});

const emit = defineEmits(["choose-team", "saved"]);

const games = ref([]); // one entry per game: { game, placement, players: [{ playerId, name, elims, deaths }] }
const saving = ref(false);
const message = ref("");
const isError = ref(false);

const team = computed(() => props.teams.find((team) => team.id === props.teamId));
const isBye = computed(() => {
  return team.value !== undefined && props.byes.some((bye) => bye.week === props.week && bye.teamId === props.teamId);
});

// The saved result for this team in one game of this week, or undefined.
function savedGame(game) {
  return props.matches.find((match) => match.week === props.week && match.game === game && match.teamId === props.teamId);
}

// Fills the form with what's already saved for this team and week.
function fillGames() {
  games.value = [];
  if (team.value === undefined) {
    return;
  }
  for (let game = 1; game <= props.rules.matchesPerWeek; game++) {
    const match = savedGame(game);
    games.value.push({
      game: game,
      placement: match ? match.placement : "",
      players: team.value.players.map((player) => {
        const line = match ? match.players.find((line) => line.playerId === player.id) : undefined;
        return { playerId: player.id, name: player.name, elims: line ? line.elims : 0, deaths: line ? line.deaths : 0 };
      }),
    });
  }
}

// Fill it again whenever the team, the week, or the saved results change.
watch([() => props.teamId, () => props.week, () => props.matches], fillGames, { immediate: true });

function showMessage(text, error) {
  message.value = text;
  isError.value = error;
}

function chooseTeam(event) {
  message.value = "";
  emit("choose-team", event.target.value === "" ? "" : Number(event.target.value));
}

// The bye checkbox saves right away.
async function toggleBye(event) {
  const bye = event.target.checked;
  let response;
  if (bye) {
    response = await fetch("/api/byes", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ teamId: props.teamId, week: props.week }),
    });
  } else {
    response = await fetch("/api/byes/" + props.teamId + "/" + props.week, {
      method: "DELETE",
      headers: authHeaders(),
    });
  }

  if (!response.ok) {
    const data = await response.json();
    event.target.checked = !bye; // put the checkbox back
    showMessage(data.error, true);
    return;
  }
  showMessage(team.value.name + (bye ? " has a bye in week " : " is playing in week ") + props.week + ".", false);
  emit("saved");
}

// Sends every game that has a placement: POST for a new one, PATCH for one that's already saved.
async function submit() {
  message.value = "";
  const results = games.value
    .filter((draft) => draft.placement !== "")
    .map((draft) => ({
      week: props.week,
      game: draft.game,
      teamId: props.teamId,
      placement: draft.placement,
      players: draft.players.map((line) => ({ playerId: line.playerId, elims: line.elims, deaths: line.deaths })),
    }));

  if (results.length === 0) {
    showMessage("Enter a placement for at least one game.", true);
    return;
  }

  saving.value = true;
  let saved = 0;
  let points = 0;
  try {
    for (const result of results) {
      const match = savedGame(result.game);
      const response = await fetch(match ? "/api/matches/" + match.id : "/api/matches", {
        method: match ? "PATCH" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(result),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error("Game " + result.game + ": " + data.error);
      }
      saved++;
      points += matchPoints(result, props.rules);
    }
    showMessage("Saved " + saved + (saved === 1 ? " game" : " games") + " for " + team.value.name + ": " + points + " points.", false);
  } catch (err) {
    showMessage(err.message === "Failed to fetch" ? "Couldn't reach the server." : err.message, true);
  }
  saving.value = false;

  // Reload so the tables (and this form) show what was saved.
  if (saved > 0) {
    emit("saved");
  }
}
</script>

<template>
  <form id="result-form" class="panel form-panel" :class="{ editing: team }" @submit.prevent="submit">
    <h2>{{ team ? team.name + ", week " + week : "Enter results" }}</h2>

    <label>Team
      <select :value="teamId" @change="chooseTeam">
        <option value="">Choose a team…</option>
        <option v-for="t in teams" :key="t.id" :value="t.id">{{ t.name }}</option>
      </select>
    </label>

    <div class="player-inputs">
      <p v-if="!team" class="hint">Pick a team to enter all of its games for this week.</p>

      <template v-else>
        <label class="inline-label bye-toggle">
          <input type="checkbox" :checked="isBye" @change="toggleBye">
          Bye week
        </label>

        <p v-if="isBye" class="hint">{{ team.name }} has a bye in week {{ week }}, so there are no games to enter.</p>

        <template v-else>
          <p class="hint">Leave a placement blank to skip that game. To remove a saved game, use Delete.</p>

          <div v-for="draft in games" :key="draft.game" class="game-block">
            <div class="player-row">
              <span class="player-name">Game {{ draft.game }}</span>
              <label>Place
                <input v-model.number="draft.placement" type="number" min="1" :aria-label="'Game ' + draft.game + ' placement'">
              </label>
            </div>
            <div v-for="line in draft.players" :key="line.playerId" class="player-row">
              <span class="player-name">{{ line.name }}</span>
              <label>Elims
                <input v-model.number="line.elims" type="number" min="0" :aria-label="'Game ' + draft.game + ' ' + line.name + ' elims'">
              </label>
              <label>Deaths
                <input v-model.number="line.deaths" type="number" min="0" :aria-label="'Game ' + draft.game + ' ' + line.name + ' deaths'">
              </label>
            </div>
          </div>
        </template>
      </template>
    </div>

    <p v-if="message" class="form-status" :class="isError ? 'error' : 'success'">{{ message }}</p>
    <div class="form-buttons">
      <button type="submit" class="primary" :disabled="saving || !team || isBye">
        {{ saving ? "Saving..." : "Save results" }}
      </button>
      <button v-if="team" type="button" class="secondary" @click="emit('choose-team', '')">Cancel</button>
    </div>
  </form>
</template>
