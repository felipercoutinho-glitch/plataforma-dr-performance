import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Painel trazido pronto do Manual de Operação (código corrido, sem módulos):
    "public/gestao-ui/painel.js",
    "public/gestao-ui/comando.js",
    "public/gestao-ui/pdfjs/**",
  ]),
]);

export default eslintConfig;
