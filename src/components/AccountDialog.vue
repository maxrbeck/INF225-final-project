<script setup>
import { ref } from "vue";

const emit = defineEmits(["signed-in", "close"]);

// "sign-in" or "sign-up". The same form does both.
const mode = ref("sign-in");
const email = ref("");
const password = ref("");
const saving = ref(false);
const error = ref("");

async function submit() {
  saving.value = true;
  error.value = "";
  try {
    const url = mode.value === "sign-in" ? "/api/login" : "/api/register";
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.value, password: password.value }),
    });
    const data = await response.json();
    if (!response.ok) {
      error.value = data.error;
    } else {
      emit("signed-in", data);
    }
  } catch (err) {
    error.value = "Couldn't reach the server.";
  }
  saving.value = false;
}

function switchMode() {
  mode.value = mode.value === "sign-in" ? "sign-up" : "sign-in";
  error.value = "";
}
</script>

<template>
  <!-- @click.self: clicking the dark area outside the box closes it -->
  <div class="overlay" @click.self="emit('close')">
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="account-title">
      <form @submit.prevent="submit">
        <h2 id="account-title">{{ mode === "sign-in" ? "Sign in" : "Create an account" }}</h2>
        <p class="hint">
          Signed-in fans can follow a team. Only the league admin can change results, teams and rules.
        </p>

        <label>Email
          <input v-model="email" type="email" autocomplete="username" maxlength="100" required>
        </label>
        <label>Password<template v-if="mode === 'sign-up'"> (at least 8 characters)</template>
          <input
            v-model="password"
            type="password"
            :autocomplete="mode === 'sign-in' ? 'current-password' : 'new-password'"
            :minlength="mode === 'sign-up' ? 8 : null"
            required
          >
        </label>

        <p v-if="error" class="form-status error">{{ error }}</p>
        <div class="form-buttons">
          <button type="submit" class="primary" :disabled="saving">
            <template v-if="saving">{{ mode === "sign-in" ? "Signing in..." : "Creating..." }}</template>
            <template v-else>{{ mode === "sign-in" ? "Sign in" : "Create account" }}</template>
          </button>
          <button type="button" class="secondary" @click="emit('close')">Cancel</button>
        </div>

        <p class="hint switch-mode">
          {{ mode === "sign-in" ? "No account yet?" : "Already have an account?" }}
          <button type="button" class="link-button" @click="switchMode">
            {{ mode === "sign-in" ? "Create one" : "Sign in" }}
          </button>
        </p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.switch-mode {
  margin: 16px 0 0;
}
</style>
