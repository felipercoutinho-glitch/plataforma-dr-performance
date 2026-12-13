export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Sem Supabase configurado, a plataforma mostra dados de exemplo (modo demonstração). */
export const isDemoMode = !supabaseUrl || !supabaseKey;
