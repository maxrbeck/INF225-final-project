<script setup>
defineProps({
  seasonName: String,
  page: String,
  user: Object,
  theme: String,
});

const emit = defineEmits(["sign-in", "sign-out", "toggle-theme"]);

// Each tab is a link to a #hash. App.vue shows the page that matches it.
const tabs = [
  { id: "match-night", label: "Match night" },
  { id: "season", label: "Season tracker" },
  { id: "rosters", label: "Rosters" },
  { id: "rules", label: "Scoring rules" },
];
</script>

<template>
  <header class="site-header">
    <div class="brand">
      <span class="brand-mark">LS</span>
      <div>
        <p class="brand-name">League Scorer</p>
        <p class="brand-sub">{{ seasonName || "Battle Royale" }}</p>
      </div>
    </div>

    <nav class="tabs">
      <a
        v-for="tab in tabs"
        :key="tab.id"
        class="tab"
        :class="{ active: page === tab.id }"
        :href="'#' + tab.id"
      >
        {{ tab.label }}
      </a>
    </nav>

    <div class="header-actions">
      <button v-if="user === null" class="header-button" @click="emit('sign-in')">Sign in</button>
      <div v-else class="staff-badge">
        <span class="staff-dot"></span>
        <span>{{ user.email }}<template v-if="user.isAdmin"> (admin)</template></span>
        <button class="header-button" @click="emit('sign-out')">Sign out</button>
      </div>
      <button class="header-button" @click="emit('toggle-theme')">
        {{ theme === "dark" ? "Light mode" : "Dark mode" }}
      </button>
    </div>
  </header>
</template>
