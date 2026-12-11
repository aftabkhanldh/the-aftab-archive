/* =====================================================================
   THE AFTAB ARCHIVE — MASTER CONFIGURATION
   Deploy karne se pehle sirf neeche PASTE HERE wale spots bhar de.
   ===================================================================== */
window.ARCHIVE_CONFIG = {
  // 1) SUPABASE KEYS (Supabase Dashboard -> Project Settings -> API)
  SUPABASE_URL: 'https://kwzooyccektnjoboiifw.supabase.co',        // <-- PASTE SUPABASE PROJECT URL HERE (e.g. 'https://xxxx.supabase.co')
  SUPABASE_ANON_KEY: 'sb_publishable_S1LcoJqTZIXcD0HXJtMd9A_qnSlHo-I',   // <-- PASTE SUPABASE ANON PUBLIC KEY HERE

  // 2) AFTAB AI API (OpenAI / Groq / Gemini OpenAI-compatible OR your Vercel /api/chat proxy)
  AI_ENDPOINT: '/api/chat',
  AI_API_KEY: '', // Hamesha EMPTY chhodo (Vercel par safe rahegi)
  AI_MODEL: 'gemini-2.5-flash',
 
  // 3) OWNER ADMIN EMAIL (Matches the Admin Email in supabase-schema.sql RLS policy)
  OWNER_EMAIL: 'help.24x7.ak@gmail.com',

  // 4) SUPABASE STORAGE BUCKET
  STORAGE_BUCKET: 'archive-media'
};
