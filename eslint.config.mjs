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
    // Simulators run on bundled, fictional data only: no network access.
    files: ["src/experiences/**/*.{ts,tsx}", "src/content/demo-data/**/*.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "Demos must not make network requests. Use src/content/demo-data/." },
        { name: "XMLHttpRequest", message: "Demos must not make network requests." },
        { name: "WebSocket", message: "Demos must not make network requests." },
        { name: "EventSource", message: "Demos must not make network requests." },
      ],
    },
  },
];

export default eslintConfig;
