import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Persistent storage. Supabase is optional: without it every write reports
 * "storage_not_configured" and the interface says so. Nothing is ever silently dropped.
 */
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;

export const isStorageConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;
function db() {
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export type StoreResult = "ok" | "storage_not_configured" | "storage_failed";
type Table = "waitlist" | "survey_responses" | "analytics_events";

export async function store(
  table: Table,
  row: Record<string, unknown>,
  options?: { ignoreDuplicatesOn?: string },
): Promise<StoreResult> {
  const supabase = db();
  if (!supabase) return "storage_not_configured";
  try {
    const { error } = options?.ignoreDuplicatesOn
      ? await supabase
          .from(table)
          .upsert(row, { onConflict: options.ignoreDuplicatesOn, ignoreDuplicates: true })
      : await supabase.from(table).insert(row);
    if (!error) return "ok";
    console.error(`[storage] ${table}: ${error.code} ${error.message}`);
  } catch (error) {
    console.error(`[storage] ${table}:`, error instanceof Error ? error.message : "unknown error");
  }
  return "storage_failed";
}
