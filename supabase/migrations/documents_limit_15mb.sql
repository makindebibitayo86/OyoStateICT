-- Career documents PDF can be up to 15MB. Applied to the live database 2026-12-12.
update storage.buckets set file_size_limit = 15728640 where id = 'officer-documents';
