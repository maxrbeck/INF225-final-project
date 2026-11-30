<script setup>
import { ref } from "vue";
import { ordinal } from "../scoring.js";
import { authHeaders } from "../auth.js";

// The admin's rules editor.
const props = defineProps({
  rules: Object,
});

const emit = defineEmits(["saved"]);

const draft = ref(copyRules());
const saving = ref(false);
const message = ref("");
const isError = ref(false);

// A copy of the saved rules (also used by "Discard changes").
function copyRules() {
  return {
    seasonName: props.rules.seasonName,
    weeks: props.rules.weeks,
    matchesPerWeek: props.rules.matchesPerWeek,
    pointsPerElim: props.rules.pointsPerElim,
    placementPoints: [...props.rules.placementPoints],
  };
}

function discard() {
  draft.value = copyRules();
  message.value = "";
}

function removePlace() {
  if (draft.value.placementPoints.length > 1) {
    draft.value.placementPoints.pop();
  }
}

async function submit() {
  saving.value = true;
  message.value = "";
  try {
    const response = await fetch("/api/rules", {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(draft.value),
    });
    const data = await response.json();
    isError.value = !response.ok;
    message.value = response.ok ? data.message : data.error;
    if (response.ok) {
      emit("saved");
    }
  } catch (err) {
    isError.value = true;
    message.value = "Couldn't reach the server.";
  }
  saving.value = false;
}
</script>

<template>
  <form class="panel" @submit.prevent="submit">
    <h2>Edit rules</h2>
    <div class="field-row field-row-wrap">
      <label>Season name
        <input v-model="draft.seasonName" type="text" maxlength="40" required>
      </label>
      <label>Weeks
        <input v-model.number="draft.weeks" type="number" min="1" max="20" required>
      </label>
      <label>Games per week
        <input v-model.number="draft.matchesPerWeek" type="number" min="1" max="10" required>
      </label>
      <label>Points per elim
        <input v-model.number="draft.pointsPerElim" type="number" min="0" max="20" required>
      </label>
    </div>

    <h3>Placement points</h3>
    <ul class="points-grid points-inputs">
      <li v-for="(points, index) in draft.placementPoints" :key="index">
        <label>{{ ordinal(index + 1) }}
          <input v-model.number="draft.placementPoints[index]" type="number" min="0" max="500" required>
        </label>
      </li>
    </ul>
    <div class="form-buttons form-buttons-left">
      <button type="button" class="secondary" @click="draft.placementPoints.push(0)">Add place</button>
      <button type="button" class="secondary" @click="removePlace">Remove last</button>
    </div>

    <p v-if="message" class="form-status" :class="isError ? 'error' : 'success'">{{ message }}</p>
    <div class="form-buttons">
      <button type="submit" class="primary" :disabled="saving">{{ saving ? "Saving..." : "Save rules" }}</button>
      <button type="button" class="secondary" @click="discard">Discard changes</button>
    </div>
  </form>
</template>
