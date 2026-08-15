import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = "https://bfrhhatyhsagxmwttxdq.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_RYis-z02qCho5JV4iNLqTQ_5m1Ucmvj";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
