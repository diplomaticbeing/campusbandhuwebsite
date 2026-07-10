-- Public bucket for scholarship cover images (uploads via service role in admin server fns).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'scholarship-images',
  'scholarship-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "scholarship_images_public_read" on storage.objects;
create policy "scholarship_images_public_read"
  on storage.objects for select
  using (bucket_id = 'scholarship-images');
