import { createBrowserClient } from "@supabase/ssr";

let supabaseBrowserClient;

function getSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return { supabaseUrl, supabaseAnonKey };
}

export function getSupabaseBrowserClient() {
  if (supabaseBrowserClient) {
    return supabaseBrowserClient;
  }

  const { supabaseUrl, supabaseAnonKey } = getSupabaseEnv();

  supabaseBrowserClient = createBrowserClient(supabaseUrl, supabaseAnonKey);

  return supabaseBrowserClient;
}