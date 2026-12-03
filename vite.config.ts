import { defineConfig } from "vite"

export default defineConfig({
  build: { outDir: "demo-dist" },
  server: { port: 3000, strictPort: true },
})
