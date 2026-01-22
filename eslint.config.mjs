import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
  {
    rules: {
      // React rules
      "react/no-unescaped-entities": "off",

      // TypeScript rules (CLAUDE.md requirements)
      "@typescript-eslint/no-unused-vars": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-inferrable-types": "error",
      "@typescript-eslint/explicit-function-return-type": "off",

      // Code complexity limits (CLAUDE.md requirements)
      "complexity": ["error", { max: 10 }],
      "max-depth": ["error", 3],
      "max-lines-per-function": ["warn", {
        max: 50,
        skipBlankLines: true,
        skipComments: true
      }],
      "max-params": ["error", 3],
      "max-lines": ["warn", {
        max: 300,
        skipBlankLines: true,
        skipComments: true
      }],

      // Code quality rules
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "prefer-const": "error",
      "no-var": "error",
      "eqeqeq": ["error", "always"],
      "curly": ["error", "all"],
      "no-duplicate-imports": "error",
      "no-unused-expressions": "error",

      // Best practices
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-return-await": "error",
      "require-await": "warn",
    },
  },
];

export default eslintConfig;
