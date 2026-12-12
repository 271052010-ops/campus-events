import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// send /api requests to Django so we don't have to deal with CORS
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8000",
    },
  },
});
