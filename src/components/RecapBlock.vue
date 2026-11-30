<script setup>
import { computed } from "vue";
import { placementPoints, teamElims, matchPoints, ordinal } from "../scoring.js";

// Shows a match's recap: the official result (written by code), the AI description,
// and a "Why this recap?" section that explains where it came from.
const props = defineProps({
  match: Object,
  teamName: String,
  rules: Object,
  isAdmin: Boolean,
});

const emit = defineEmits(["remove"]);

const recap = computed(() => props.match.recap);
const elims = computed(() => teamElims(props.match));

// Each player's kills are added here by code, because the model mixed them up (Assignment 13).
const official = computed(() => {
  const kills = props.match.players.map((player) => player.name + " " + player.elims).join(", ");
  return props.teamName + " placed " + ordinal(props.match.placement) + " with " + elims.value +
    (elims.value === 1 ? " elimination (" : " eliminations (") + kills + ") and earned " +
    matchPoints(props.match, props.rules) + " points.";
});

// Which input drove the points: placement or eliminations.
const placePoints = computed(() => placementPoints(props.match.placement, props.rules));
const elimPoints = computed(() => elims.value * props.rules.pointsPerElim);
</script>

<template>
  <div class="recap">
    <p class="recap-text">{{ official }}</p>

    <template v-if="recap.source === 'llm'">
      <p class="recap-ai">{{ recap.text }}</p>
      <p class="recap-meta">
        AI-written description ({{ recap.model }}). It may leave things out or add details that
        aren't in the stats. The official result is the sentence above.
      </p>
    </template>
    <p v-else class="recap-meta">The AI description failed a check, so only the official result is shown.</p>

    <details>
      <summary>Why this recap?</summary>

      <p>The model only saw these stats:</p>
      <ul>
        <li v-for="(value, key) in recap.input" :key="key">{{ key }}: {{ value }}</li>
      </ul>
      <p class="muted">
        Team and player names, the week, the game and each player's kills are left out on purpose,
        so names can't change the wording and the model can't mix up who got which kills.
      </p>

      <p>Where the points came from (worked out by the app, not the model):</p>
      <ul>
        <li>{{ ordinal(match.placement) }} place: {{ placePoints }} pts</li>
        <li>{{ elims }} elims × {{ rules.pointsPerElim }}: {{ elimPoints }} pts</li>
        <li>{{ placePoints >= elimPoints ? "Placement" : "Eliminations" }} drove most of the {{ placePoints + elimPoints }} points.</li>
      </ul>

      <p>Checks on the model's answer:</p>
      <ul>
        <li v-for="check in recap.checks" :key="check.name">
          {{ check.passed ? "✔" : "✘" }} {{ check.name }}: {{ check.detail }}
        </li>
      </ul>

      <p v-if="recap.source === 'template' && recap.llmText" class="muted">
        What the model wrote (not shown above): {{ recap.llmText }}
      </p>
    </details>

    <button v-if="isAdmin" type="button" class="icon-button danger-hover" @click="emit('remove')">Remove recap</button>
  </div>
</template>
