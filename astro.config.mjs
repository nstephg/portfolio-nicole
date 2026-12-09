// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://nstephg.github.io",
  base: "/portfolio-nicole",
  vite: {
    plugins: [tailwindcss()],
  },
});