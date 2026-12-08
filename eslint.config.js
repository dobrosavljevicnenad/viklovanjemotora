import tseslint from "typescript-eslint";
export default tseslint.config(
  { ignores: ["dist/**", ".angular/**", ".tmp/**", ".taste-skill/**"] },
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
);
