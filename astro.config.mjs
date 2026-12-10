// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://butcherok.github.io",
  trailingSlash: "ignore",
  build: { inlineStylesheets: "never", format: "directory" },
  integrations: [sitemap({ filter: (page) => !page.includes("/404") })],
});
