<script setup>
import { ref, computed } from "vue";
import AppHeader from "./components/AppHeader.vue";
import AccountDialog from "./components/AccountDialog.vue";
import MatchNight from "./components/MatchNight.vue";
import SeasonTracker from "./components/SeasonTracker.vue";
import RostersPage from "./components/RostersPage.vue";
import RulesPage from "./components/RulesPage.vue";
import { authHeaders, hasToken, saveToken, forgetToken } from "./auth.js";

// App owns the league data. The pages get it as props, and emit "changed"
// after they save something, so App loads it again.
const rules = ref(null);
const teams = ref([]);
const matches = ref([]);
const byes = ref([]);
const loading = ref(false);
const error = ref("");

// The signed-in user ({ email, isAdmin, teamId }), or null.
const user = ref(null);
const showAccount = ref(false);
const isAdmin = computed(() => user.value !== null && user.value.isAdmin);

// ---------------------------------------------------------------
// Tabs: the page shown matches the #hash in the address bar,
// so refresh, the Back button and shared links all work.
// ---------------------------------------------------------------
const pageIds = ["match-night", "season", "rosters", "rules"];
const page = ref(pageFromHash());

function pageFromHash() {
  const id = location.hash.slice(1);
  return pageIds.includes(id) ? id : "match-night";
}

window.addEventListener("hashchange", () => {
  page.value = pageFromHash();
});

// ---------------------------------------------------------------
// Theme: dark by default, light only if the visitor picked it.
// ---------------------------------------------------------------
const theme = ref(localStorage.getItem("chosenTheme") === "light" ? "light" : "dark");
document.body.classList.toggle("dark", theme.value === "dark");

function toggleTheme() {
  theme.value = theme.value === "dark" ? "light" : "dark";
  localStorage.setItem("chosenTheme", theme.value);
  document.body.classList.toggle("dark", theme.value === "dark");
}

// ---------------------------------------------------------------
// Loading the league
// ---------------------------------------------------------------
async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Request failed: " + response.status);
  }
  return await response.json();
}

async function loadLeague() {
  loading.value = true;
  error.value = "";
  try {
    // Get everything first, then update the page all at once.
    const newRules = await getJson("/api/rules");
    const newTeams = await getJson("/api/teams");
    const newMatches = await getJson("/api/matches");
    const newByes = await getJson("/api/byes");
    teams.value = newTeams;
    matches.value = newMatches;
    byes.value = newByes;
    rules.value = newRules; // last, because the pages appear once rules is set
  } catch (err) {
    error.value = "Couldn't reach the league server. Start it with npm run server, then reload.";
  }
  loading.value = false;
}

// ---------------------------------------------------------------
// Signing in and out
// ---------------------------------------------------------------

// On page load: is the saved token still good?
async function loadUser() {
  if (!hasToken()) {
    return;
  }
  const response = await fetch("/api/me", { headers: authHeaders() });
  if (response.ok) {
    user.value = await response.json();
  } else {
    forgetToken();
  }
}

function signedIn(session) {
  saveToken(session.token);
  user.value = session.user;
  showAccount.value = false;
}

async function signOut() {
  await fetch("/api/logout", { method: "POST", headers: authHeaders() });
  forgetToken();
  user.value = null;
}

// Follow a team (or pass null to unfollow).
async function follow(teamId) {
  const response = await fetch("/api/me", {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ teamId: teamId }),
  });
  const data = await response.json();
  if (!response.ok) {
    alert(data.error);
    return;
  }
  user.value = data;
}

loadLeague();
loadUser();

// Everyone except the admin gets fresh scores every 30 seconds.
// (Skipped for the admin so nothing moves while they're typing.)
setInterval(() => {
  if (!isAdmin.value && !document.hidden) {
    loadLeague();
  }
}, 30000);
</script>

<template>
  <AppHeader
    :season-name="rules ? rules.seasonName : ''"
    :page="page"
    :user="user"
    :theme="theme"
    @sign-in="showAccount = true"
    @sign-out="signOut"
    @toggle-theme="toggleTheme"
  />

  <main>
    <p v-if="isAdmin" class="admin-banner">
      <strong>Admin view.</strong> You can add, edit and delete teams, results and rules.
      Changes save to the database right away.
    </p>

    <p v-if="error" class="message error">{{ error }}</p>
    <p v-else-if="loading && rules === null" class="message">Loading league data...</p>

    <!-- v-show keeps each page's choices (week, search, ...) while you switch tabs. -->
    <template v-if="rules !== null">
      <MatchNight
        v-show="page === 'match-night'"
        :rules="rules"
        :teams="teams"
        :matches="matches"
        :byes="byes"
        :is-admin="isAdmin"
        @changed="loadLeague"
      />
      <SeasonTracker
        v-show="page === 'season'"
        :rules="rules"
        :teams="teams"
        :matches="matches"
        :byes="byes"
        :is-admin="isAdmin"
        :follow-team-id="user ? user.teamId : null"
        @changed="loadLeague"
      />
      <RostersPage
        v-show="page === 'rosters'"
        :rules="rules"
        :teams="teams"
        :matches="matches"
        :is-admin="isAdmin"
        :user="user"
        @changed="loadLeague"
        @follow="follow"
      />
      <RulesPage
        v-show="page === 'rules'"
        :rules="rules"
        :is-admin="isAdmin"
        @changed="loadLeague"
      />
    </template>
  </main>

  <AccountDialog v-if="showAccount" @signed-in="signedIn" @close="showAccount = false" />
</template>
