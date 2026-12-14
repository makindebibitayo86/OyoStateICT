import { createClient } from "npm:@supabase/supabase-js@2";

/* Deletes files in the private bucket that no submitted record uses and that are more than 1 hour old.
   Called every 10 minutes by pg_cron (see supabase/migrations/orphan_file_cleanup.sql). verify_jwt is off on purpose:
   it takes no input and can only ever apply that one rule, so calling it early does no harm. */
Deno.serve(async () => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await admin.rpc("orphan_files", { p_older: "1 hour" });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const names = (data ?? []).map((r: { name: string }) => r.name);
  if (!names.length) return Response.json({ removed: 0 });
  const { error: rmErr } = await admin.storage.from("officer-documents").remove(names);
  if (rmErr) return Response.json({ error: rmErr.message }, { status: 500 });
  return Response.json({ removed: names.length });
});
