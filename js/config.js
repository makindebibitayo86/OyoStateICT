// Submissions go to Supabase when SUPABASE_URL and SUPABASE_KEY are set.
// (The publishable key is designed to be public; the database only lets the form call submit_record.)
// If those are empty, the old ENDPOINT (Google Apps Script) is used; if both are empty, the form runs in demo mode (data kept in this browser only).
window.CONFIG = {
  ENDPOINT: "",
  SUPABASE_URL: "https://onpfkbyiggcruwzxmeqq.supabase.co",
  SUPABASE_KEY: "sb_publishable_8DmX4LuLbeI4CiSwm9o8pA_IFE4TTbQ",
  APP_NAME: "Oyo ICT Officers Records",
  DRAFT_KEY: "oyo_ict_draft_v1"
};
