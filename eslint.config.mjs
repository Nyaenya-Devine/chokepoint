import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import tseslint from "@typescript-eslint/eslint-plugin";

const migrationWarnings = new Set([
  "@typescript-eslint/no-explicit-any",
  "react/no-unescaped-entities",
  "react-hooks/purity",
  "react-hooks/set-state-in-effect",
  "react-hooks/exhaustive-deps",
  "@typescript-eslint/no-require-imports",
  "react-hooks/immutability",
  "react-hooks/refs",
]);

const migrationBaseline = nextCoreWebVitals.map((config) => {
  const rules = { ...config.rules };
  for (const rule of Object.keys(rules)) {
    if (migrationWarnings.has(rule)) rules[rule] = "warn";
  }
  return { ...config, rules };
});

export default defineConfig([
  ...migrationBaseline,
  {
    // eslint-config-next 16 ships no @typescript-eslint rules, so listing
    // "@typescript-eslint/no-unused-vars" in migrationWarnings above was inert:
    // the rule was not downgraded to a warning, it was absent entirely, and
    // unused imports accumulated without a single CI failure. CodeQL's
    // js/unused-local-variable alerts were reporting what this should have.
    plugins: { "@typescript-eslint": tseslint },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "dist/**", "build/**", "next-env.d.ts"]),
]);
