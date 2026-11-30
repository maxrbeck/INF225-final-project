<script setup>
import { ref } from "vue";
import { authHeaders } from "../auth.js";

// Adds a team (team is null) or edits one (team is the team to edit).
const props = defineProps({
  team: Object,
});

const emit = defineEmits(["saved", "cancel"]);

// A copy of the values, so nothing changes until Save works.
const draft = ref({
  name: props.team ? props.team.name : "",
  school: props.team ? props.team.school : "",
  player1: props.team && props.team.players[0] ? props.team.players[0].name : "",
  player2: props.team && props.team.players[1] ? props.team.players[1].name : "",
});
const saving = ref(false);
const error = ref("");

async function submit() {
  saving.value = true;
  error.value = "";
  try {
    const response = await fetch(props.team ? "/api/teams/" + props.team.id : "/api/teams", {
      method: props.team ? "PATCH" : "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        name: draft.value.name,
        school: draft.value.school,
        players: [draft.value.player1, draft.value.player2],
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      error.value = data.error;
    } else {
      emit("saved", data.message);
    }
  } catch (err) {
    error.value = "Couldn't reach the server.";
  }
  saving.value = false;
}
</script>

<template>
  <form id="team-form" class="panel form-panel" :class="{ editing: team }" @submit.prevent="submit">
    <h2>{{ team ? "Edit " + team.name : "Add a team" }}</h2>
    <label>Team name
      <input v-model="draft.name" type="text" maxlength="40" required>
    </label>
    <label>School
      <input v-model="draft.school" type="text" maxlength="60">
    </label>
    <label>Player 1 (Epic name)
      <input v-model="draft.player1" type="text" maxlength="30" required>
    </label>
    <label>Player 2 (Epic name)
      <input v-model="draft.player2" type="text" maxlength="30" required>
    </label>
    <p v-if="team" class="hint">Renaming a player keeps their stats.</p>

    <p v-if="error" class="form-status error">{{ error }}</p>
    <div class="form-buttons">
      <button type="submit" class="primary" :disabled="saving">
        {{ saving ? "Saving..." : team ? "Save changes" : "Add team" }}
      </button>
      <button v-if="team" type="button" class="secondary" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>
