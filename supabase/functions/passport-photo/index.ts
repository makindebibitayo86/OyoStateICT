import { createClient } from "npm:@supabase/supabase-js@2";

/* Opens an officer's passport photograph from the link in officer_records.passport_link (?k=<photo_key>).
   The key is the credential (an unguessable UUID), so verify_jwt is off. A wrong key, or a record with no passport file, gets a plain 404.
   The photo itself stays in the private bucket: this hands the browser a 5-minute signed link and redirects to it. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const notFound = () => new Response("Photo not found", { status: 404, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  const k = new URL(req.url).searchParams.get("k") ?? "";
  if (!UUID.test(k)) return notFound();

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await admin.from("officer_records").select("documents").eq("photo_key", k).maybeSingle();
  if (error || !data) return notFound();
  const docs = Array.isArray(data.documents) ? data.documents : [];
  const passport = docs.find((d: { type?: string; path?: string }) => d?.type === "passport" && d?.path);
  if (!passport) return notFound();

  const signed = await admin.storage.from("officer-documents").createSignedUrl(passport.path, 300);
  if (signed.error || !signed.data?.signedUrl) return notFound();
  return new Response(null, { status: 302, headers: { Location: signed.data.signedUrl, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
});
