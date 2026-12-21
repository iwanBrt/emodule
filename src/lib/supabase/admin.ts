import { createClient } from "@supabase/supabase-js";
import { requireSupabasePublicEnv, requireSupabaseSecretKey } from "./env";

export function createAdminSupabaseClient() {
  const { url } = requireSupabasePublicEnv();
  const secretKey = requireSupabaseSecretKey();

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
