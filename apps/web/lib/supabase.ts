import { createClient, SupabaseClient } from "@supabase/supabase-js";

let adminClient: SupabaseClient | null = null;
let publicClient: SupabaseClient | null = null;

/**
 * Supabase admin client (server-side only).
 * Uses the service role key for full access without RLS.
 */
export const supabaseAdmin: SupabaseClient = (() => {
  if (!adminClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      // Return a stub that throws on use during build time
      return new Proxy({} as SupabaseClient, {
        get: () => () => {
          throw new Error(
            "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
          );
        },
      });
    }

    adminClient = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });
  }
  return adminClient;
})();

/**
 * Supabase public client (client-side safe).
 * Uses the anon key with RLS enforcement.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!publicClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
      throw new Error(
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
    }

    publicClient = createClient(url, anonKey);
  }
  return publicClient;
}
