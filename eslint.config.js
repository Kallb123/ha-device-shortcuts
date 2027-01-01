import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["dist/", "dev/config/"]),
  js.configs.recommended,
  tseslint.configs.strict,
  {
    files: ["*.{js,mjs}"],
    languageOptions: { globals: { process: "readonly" } },
  },
);
