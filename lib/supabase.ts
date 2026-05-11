import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { publicEnv, serverEnv } from "@/lib/env";

/**
 * Supabase client — server-side only.
 *
 * Required env vars (set in .env.local):
 *   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...
 *
 * How to get these keys:
 *   1. Go to https://supabase.com and create a free project
 *   2. Project Settings → API
 *   3. "Project URL" → NEXT_PUBLIC_SUPABASE_URL
 *   4. "service_role" key (under "Project API keys") → SUPABASE_SERVICE_ROLE_KEY
 *      ⚠️ NEVER use anon key for server-side writes — use service_role
 */

const SUPABASE_URL = publicEnv.supabaseUrl;
const SUPABASE_KEY = serverEnv.supabaseServiceRoleKey;

let _client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!_client) {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      throw new Error(
        "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"
      );
    }
    _client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false },
    });
  }
  return _client;
}

export function isSupabaseConfigured(): boolean {
  return !!(SUPABASE_URL && SUPABASE_KEY);
}
