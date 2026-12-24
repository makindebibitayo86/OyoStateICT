-- Profile photos for admins. Public to read; an admin can write only inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('admin-avatars', 'admin-avatars', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

-- select and update are both needed to replace an existing photo
create policy "admins see own avatar" on storage.objects for select to authenticated
  using (bucket_id = 'admin-avatars' and public.is_admin() and (storage.foldername(name))[1] = auth.uid()::text);
create policy "admins add own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'admin-avatars' and public.is_admin() and (storage.foldername(name))[1] = auth.uid()::text);
create policy "admins replace own avatar" on storage.objects for update to authenticated
  using (bucket_id = 'admin-avatars' and public.is_admin() and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'admin-avatars' and public.is_admin() and (storage.foldername(name))[1] = auth.uid()::text);
