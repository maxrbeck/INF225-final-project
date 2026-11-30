import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ mode }) => {
  // Read PORT from .env, so the proxy finds Express on the same port it listens on.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [vue()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      // Any request that starts with /api is passed along to Express.
      proxy: {
        "/api": "http://localhost:" + (env.PORT || 3000),
      },
    },
  };
});
