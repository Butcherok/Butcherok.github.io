import js from "@eslint/js";
import tseslint from "typescript-eslint";
import astro from "eslint-plugin-astro";
import globals from "globals";

export default [
  { ignores: ["dist/", ".astro/", "node_modules/", "test-results/", ".lighthouseci/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ["scripts/**/*.mjs", "*.mjs", "*.js"],
    // Node scripts; e2e also runs callbacks inside the browser via page.evaluate.
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
