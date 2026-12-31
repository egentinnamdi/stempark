import { createClient, SupabaseClient } from "@supabase/supabase-js"

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://pbxupfccayliyoqsfuck.supabase.co"

const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBieHVwZmNjYXlsaXlvcXNmdWNrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2ODM4MjUsImV4cCI6MjExNDI1OTgyNX0.Q0RNY7NHcXSQx2O5San8uI6zhhx5kRo3oq-WpnmDnqU"

export function createSupabaseServerClient(): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
