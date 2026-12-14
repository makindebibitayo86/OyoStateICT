-- Links to the two merged PDFs (career documents, academic and professional documents), the same way passport_link works for the photograph.
-- A separate private key is used on purpose: the passport link is the kind that gets shared (photo for an ID card, for example), and it must not also open the officer's certificates and letters.
alter table public.officer_records add column if not exists docs_key uuid not null default gen_random_uuid();
create unique index if not exists officer_records_docs_key_uq on public.officer_records (docs_key);

-- Filled in by the database itself on every submission (and for every existing row). Empty when the record has no such file.
-- The links open the file through the officer-document Edge Function; the files stay in the private bucket.
alter table public.officer_records add column if not exists career_documents_link text generated always as (
  case when documents @> '[{"type":"promotion"}]'::jsonb
       then 'https://onpfkbyiggcruwzxmeqq.supabase.co/functions/v1/officer-document?d=career&k=' || docs_key::text
  end
) stored;

alter table public.officer_records add column if not exists qualification_documents_link text generated always as (
  case when documents @> '[{"type":"qualifications"}]'::jsonb
       then 'https://onpfkbyiggcruwzxmeqq.supabase.co/functions/v1/officer-document?d=qualifications&k=' || docs_key::text
  end
) stored;
