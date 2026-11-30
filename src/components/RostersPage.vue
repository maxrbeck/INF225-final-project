<script setup>
import { ref, computed } from "vue";
import { teamStats } from "../scoring.js";
import { authHeaders } from "../auth.js";
import TeamForm from "./TeamForm.vue";

const props = defineProps({
  rules: Object,
  teams: Array,
  matches: Array,
  isAdmin: Boolean,
  user: Object, // the signed-in user, or null
});

const emit = defineEmits(["changed", "follow"]);

const editingTeamId = ref(null); // the team in the form, or null when adding
const message = ref("");
const isError = ref(false);

const editingTeam = computed(() => props.teams.find((team) => team.id === editingTeamId.value) || null);

function record(team) {
  const stats = teamStats(team, props.matches, props.rules);
  return stats.games + " games · " + stats.points + " pts";
}

function saved(text) {
  editingTeamId.value = null;
  message.value = text;
  isError.value = false;
  emit("changed");
}

function startEditing(teamId) {
  editingTeamId.value = teamId;
  message.value = "";
  document.querySelector("#team-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function removeTeam(team) {
  const count = props.matches.filter((match) => match.teamId === team.id).length;
  const question = count > 0 ? "Delete " + team.name + " and its " + count + " results?" : "Delete " + team.name + "?";
  if (!confirm(question)) {
    return;
  }
  const response = await fetch("/api/teams/" + team.id, { method: "DELETE", headers: authHeaders() });
  if (!response.ok) {
    const data = await response.json();
    message.value = data.error;
    isError.value = true;
    return;
  }
  if (editingTeamId.value === team.id) {
    editingTeamId.value = null;
  }
  message.value = team.name + " was deleted.";
  isError.value = false;
  emit("changed");
}
</script>

<template>
  <section class="page">
    <div class="page-head">
      <h1>Rosters</h1>
    </div>

    <div class="columns">
      <!-- :key starts a fresh form whenever a different team is picked -->
      <TeamForm
        v-if="isAdmin"
        :key="editingTeamId || 'new'"
        :team="editingTeam"
        @saved="saved"
        @cancel="editingTeamId = null"
      />

      <div class="panel">
        <h2>{{ teams.length }} {{ teams.length === 1 ? "team" : "teams" }}</h2>
        <p v-if="message" class="form-status" :class="isError ? 'error' : 'success'">{{ message }}</p>
        <p v-if="user && !isAdmin" class="hint">Follow a team to star it in the Season tracker.</p>
        <p v-if="teams.length === 0" class="message">No teams yet.</p>

        <ul class="roster-list">
          <li v-for="team in teams" :key="team.id" :class="{ editing: team.id === editingTeamId }">
            <div class="roster-info">
              <p class="roster-name">{{ team.name }}</p>
              <p class="muted">{{ team.school === "" ? "No school listed" : team.school }}</p>
              <div class="chips">
                <span v-for="player in team.players" :key="player.id" class="chip">{{ player.name }}</span>
              </div>
            </div>
            <p class="roster-record">{{ record(team) }}</p>

            <button
              v-if="user"
              type="button"
              class="icon-button"
              @click="emit('follow', user.teamId === team.id ? null : team.id)"
            >
              {{ user.teamId === team.id ? "★ Following" : "Follow" }}
            </button>
            <template v-if="isAdmin">
              <button type="button" class="icon-button" @click="startEditing(team.id)">Edit</button>
              <button type="button" class="icon-button danger-hover" @click="removeTeam(team)">Delete</button>
            </template>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
