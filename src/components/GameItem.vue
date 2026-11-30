<script setup>
import { ref } from "vue";
import { teamElims, matchPoints, ordinal } from "../scoring.js";
import { authHeaders } from "../auth.js";
import RecapBlock from "./RecapBlock.vue";

// One game in the "Games entered" list, with its AI recap.
const props = defineProps({
  match: Object,
  teamName: String,
  rules: Object,
  isAdmin: Boolean,
  editing: Boolean,
});

const emit = defineEmits(["edit", "changed"]);

const writing = ref(false);
const status = ref(null); // { text, isError } after a recap request

async function deleteMatch() {
  if (!confirm("Delete " + props.teamName + "'s result for game " + props.match.game + "?")) {
    return;
  }
  const response = await fetch("/api/matches/" + props.match.id, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!response.ok) {
    const data = await response.json();
    status.value = { text: data.error, isError: true };
    return;
  }
  emit("changed");
}

// The main workflow: POST to the recap route, which runs the AI step and saves the result.
async function writeRecap() {
  writing.value = true;
  status.value = { text: "Asking the model. This can take up to a minute.", isError: false };
  try {
    const response = await fetch("/api/matches/" + props.match.id + "/recap", {
      method: "POST",
      headers: authHeaders(),
    });
    const data = await response.json();
    if (!response.ok) {
      status.value = { text: data.error, isError: true };
    } else if (data.source === "template") {
      status.value = { text: "The AI description failed a check, so only the official result was saved. Open \"Why this recap?\" to see why.", isError: false };
      emit("changed");
    } else {
      status.value = { text: "Recap saved. Written by " + data.model + ".", isError: false };
      emit("changed");
    }
  } catch (err) {
    status.value = { text: "Couldn't reach the server.", isError: true };
  }
  writing.value = false;
}

async function removeRecap() {
  if (!confirm("Remove this recap?")) {
    return;
  }
  const response = await fetch("/api/matches/" + props.match.id + "/recap", {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!response.ok) {
    const data = await response.json();
    status.value = { text: data.error, isError: true };
    return;
  }
  status.value = { text: "Recap removed.", isError: false };
  emit("changed");
}
</script>

<template>
  <li :class="{ editing: editing }">
    <span class="tag">G{{ match.game }}</span>
    <span class="match-summary">
      {{ teamName }} · {{ ordinal(match.placement) }} · {{ teamElims(match) }} {{ teamElims(match) === 1 ? "elim" : "elims" }}
    </span>
    <span class="match-points">{{ matchPoints(match, rules) }} pts</span>

    <template v-if="isAdmin">
      <button type="button" class="icon-button" :disabled="writing" @click="writeRecap">
        {{ writing ? "Writing…" : match.recap ? "Rewrite recap" : "Write recap" }}
      </button>
      <button type="button" class="icon-button" @click="emit('edit')">Edit</button>
      <button type="button" class="icon-button danger-hover" @click="deleteMatch">Delete</button>
    </template>

    <!-- No color while waiting, then green or red. -->
    <p v-if="status" class="form-status recap-status" :class="status.isError ? 'error' : writing ? '' : 'success'">{{ status.text }}</p>

    <RecapBlock
      v-if="match.recap"
      :match="match"
      :team-name="teamName"
      :rules="rules"
      :is-admin="isAdmin"
      @remove="removeRecap"
    />
  </li>
</template>
