import { createClient } from "@supabase/supabase-js";

// Эти два значения нужно вставить из своего проекта Supabase (Settings → API)
const SUPABASE_URL = "https://fntmfdrsupbtgafrysdj.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_nAzbgitVXz9nG6f_tE-e0w__RwtK47p";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Простая обёртка с тем же интерфейсом get/set, что был у window.storage,
// чтобы основной код приложения почти не менялся.
export const db = {
  async get(key) {
    const { data, error } = await supabase
      .from("app_storage")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error) throw error;
    return data ? { key, value: data.value } : null;
  },

  async set(key, value) {
    const { error } = await supabase
      .from("app_storage")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw error;
    return { key, value };
  },
};
