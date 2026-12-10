-- A private, unguessable key per officer. It is the only credential in the passport link, so it can be replaced to cancel a link.
alter table public.officer_records add column if not exists photo_key uuid not null default gen_random_uuid();
create unique index if not exists officer_records_photo_key_uq on public.officer_records (photo_key);

-- Filled in by the database itself on every submission (and for every existing row): a link to the officer's passport photograph.
-- Empty when the record has no passport file. The link opens the image through the passport-photo Edge Function; the file itself stays in the private bucket.
alter table public.officer_records add column if not exists passport_link text generated always as (
  case when documents @> '[{"type":"passport"}]'::jsonb
       then 'https://onpfkbyiggcruwzxmeqq.supabase.co/functions/v1/passport-photo?k=' || photo_key::text
  end
) stored;
