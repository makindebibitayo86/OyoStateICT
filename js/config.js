// Submissions go to Supabase when SUPABASE_URL and SUPABASE_KEY are set.
// (The publishable key is designed to be public; the database only lets the form call submit_record.)
// If those are empty, the old ENDPOINT (Google Apps Script) is used; if both are empty, the form runs in demo mode (data kept in this browser only).
window.CONFIG = {
  ENDPOINT: "",
  SUPABASE_URL: "https://onpfkbyiggcruwzxmeqq.supabase.co",
  SUPABASE_KEY: "sb_publishable_8DmX4LuLbeI4CiSwm9o8pA_IFE4TTbQ",
  APP_NAME: "Oyo ICT Officers Records",
  DRAFT_KEY: "oyo_ict_draft_v1",

  // ---- Content for the information pages (fill these in; empty ones show a "not yet published" message) ----
  // Contact page. email, phone, whatsapp, address and hours are all optional.
  CONTACT: {
    email: "",      // e.g. "ictrecords@oyostate.gov.ng"
    phone: "",      // e.g. "+234 800 000 0000"
    whatsapp: "",   // number with country code, e.g. "+234 800 000 0000"
    address: "",    // e.g. "Secretariat, Agodi, Ibadan"
    hours: ""       // e.g. "Monday to Friday, 8:00am to 4:00pm"
  },
  // News and notices page, newest first. Each item: {title, date, summary, url, action}. date, url and action are optional.
  NEWS: [
    {title: "Online records collation is open", summary: "ICT officers can now complete the record form online. Read the Guidelines first to see what to have ready."}
  ],
  // Circulars and Downloads (library page). Each item: {title, date, summary, url, action}.
  CIRCULARS: [],
  DOWNLOADS: []
};
