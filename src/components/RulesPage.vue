<script setup>
import { ordinal } from "../scoring.js";
import RulesForm from "./RulesForm.vue";

defineProps({
  rules: Object,
  isAdmin: Boolean,
});

const emit = defineEmits(["changed"]);
</script>

<template>
  <section class="page">
    <div class="page-head">
      <h1>Scoring rules</h1>
    </div>

    <div class="columns">
      <div class="panel">
        <h2>Season</h2>
        <dl class="rule-list">
          <dt>Regular season weeks</dt><dd>{{ rules.weeks }}</dd>
          <dt>Games per week</dt><dd>{{ rules.matchesPerWeek }}</dd>
          <dt>Points per elimination</dt><dd>{{ rules.pointsPerElim }}</dd>
        </dl>

        <h3>Tie breakers</h3>
        <ol class="tie-list">
          <li>Total points <small>higher first</small></li>
          <li>Total eliminations <small>higher first</small></li>
          <li>Average placement <small>lower first</small></li>
        </ol>

        <h3>How player points work</h3>
        <p class="note">
          A team scores its placement points plus points for every elimination either player gets.
          A player scores the team's placement points plus points for their <em>own</em> eliminations.
        </p>
      </div>

      <div class="panel">
        <h2>Placement points</h2>
        <ul class="points-grid">
          <li v-for="(points, index) in rules.placementPoints" :key="index" :class="index < 3 ? 'top-' + (index + 1) : ''">
            <span>{{ ordinal(index + 1) }}</span>
            <strong>{{ points }}</strong>
          </li>
        </ul>
        <p class="note">
          Places after {{ ordinal(rules.placementPoints.length) }} earn 0 placement points but still score elimination points.
        </p>
      </div>
    </div>

    <RulesForm v-if="isAdmin" :rules="rules" @saved="emit('changed')" />
  </section>
</template>
