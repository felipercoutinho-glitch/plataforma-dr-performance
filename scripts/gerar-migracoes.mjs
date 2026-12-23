// Copia as migrações .sql para dentro do código (a Vercel não publica a pasta supabase/).
// Uso: node scripts/gerar-migracoes.mjs
import { readFileSync, writeFileSync } from "node:fs";

const sql = readFileSync("supabase/migrations/0002_gestao.sql", "utf8");
writeFileSync(
  "src/lib/gestao/migracao-sql.ts",
  `// Gerado de supabase/migrations/0002_gestao.sql por scripts/gerar-migracoes.mjs. Não editar à mão.\nexport const MIGRACAO_GESTAO = ${JSON.stringify(sql)};\n`,
);
