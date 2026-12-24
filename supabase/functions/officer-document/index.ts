import { createClient } from "npm:@supabase/supabase-js@2";

/* Opens an officer's merged PDF from the links in officer_records.career_documents_link and qualification_documents_link
   (?d=career or ?d=qualifications, &k=<docs_key>). The key is the credential (an unguessable UUID), so verify_jwt is off.
   A wrong key, an unknown kind, or a record with no such file gets a plain 404.
   The file stays in the private bucket: this hands the browser a 5-minute signed link and redirects to it. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TYPE_OF: Record<string, string> = { career: "promotion", qualifications: "qualifications" };
const notFound = () => new Response("Document not found", { status: 404, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  const params = new URL(req.url).searchParams;
  const k = params.get("k") ?? "", type = TYPE_OF[params.get("d") ?? ""];
  if (!UUID.test(k) || !type) return notFound();

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await admin.from("officer_records").select("documents").eq("docs_key", k).maybeSingle();
  if (error || !data) return notFound();
  const docs = Array.isArray(data.documents) ? data.documents : [];
  const doc = docs.find((d: { type?: string; path?: string }) => d?.type === type && d?.path);
  if (!doc) return notFound();

  const signed = await admin.storage.from("officer-documents").createSignedUrl(doc.path, 300);
  if (signed.error || !signed.data?.signedUrl) return notFound();
  return new Response(null, { status: 302, headers: { Location: signed.data.signedUrl, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Access-Control-Allow-Origin": "*" } });
});
