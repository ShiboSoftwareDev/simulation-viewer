import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      lib: fileURLToPath(new URL("./lib", import.meta.url)),
      examples: fileURLToPath(new URL("./examples", import.meta.url)),
    },
  },
})
