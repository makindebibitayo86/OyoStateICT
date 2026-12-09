import { createClient } from "npm:@supabase/supabase-js@2";

/* Trades the short-lived token that recover_slip() gave to a matched officer for a 60-second signed link to that officer's passport file.
   No token, a wrong token or an expired token gets nothing. verify_jwt is off because the token is the credential. */
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "apikey, authorization, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let token = "";
  try { token = String((await req.json())?.token ?? ""); } catch (_e) { return json({ error: "invalid" }, 400); }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) return json({ error: "invalid" }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await admin.from("recover_photo_tokens").select("path").eq("token", token).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (error || !data?.path) return json({ error: "not_found" }, 404);

  const signed = await admin.storage.from("officer-documents").createSignedUrl(data.path, 60);
  if (signed.error || !signed.data?.signedUrl) return json({ error: "no_file" }, 404);
  return json({ url: signed.data.signedUrl });
});
