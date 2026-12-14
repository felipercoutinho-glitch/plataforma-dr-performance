import "server-only";
import { Client } from "pg";

/** Endereço direto do banco (a integração Supabase da Vercel cria estas variáveis). */
export function databaseUrl() {
  return (
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.SUPABASE_DB_URL ||
    ""
  );
}

export async function withDb<T>(fn: (db: Client) => Promise<T>): Promise<T> {
  const raw = databaseUrl();
  if (!raw) throw new Error("sem-banco");
  const url = new URL(raw);
  url.searchParams.delete("sslmode");
  url.searchParams.delete("supa");
  const db = new Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: false } });
  await db.connect();
  try {
    return await fn(db);
  } finally {
    await db.end();
  }
}

export type SetupStatus = { ready: boolean; hasDb: boolean; hasSecret: boolean; tables: boolean; hasAdmin: boolean; error?: string };

export async function setupStatus(): Promise<SetupStatus> {
  const hasDb = Boolean(databaseUrl());
  const hasSecret = Boolean(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!hasDb) return { ready: false, hasDb, hasSecret, tables: false, hasAdmin: false };
  try {
    return await withDb(async (db) => {
      const t = await db.query("select to_regclass('public.profiles') is not null as ok");
      const tables = Boolean(t.rows[0]?.ok);
      let hasAdmin = false;
      if (tables) {
        const a = await db.query("select exists(select 1 from public.profiles where role = 'admin') as ok");
        hasAdmin = Boolean(a.rows[0]?.ok);
      }
      return { ready: tables && hasAdmin, hasDb, hasSecret, tables, hasAdmin };
    });
  } catch (e) {
    return { ready: false, hasDb, hasSecret, tables: false, hasAdmin: false, error: e instanceof Error ? e.message : String(e) };
  }
}
