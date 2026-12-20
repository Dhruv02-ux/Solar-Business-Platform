-- =============================================================================
-- Solar Business Platform - Supabase Storage Buckets & Policies
-- Version: 0002
-- Public bucket: solar-public-media (product, project, team, article images)
-- Private bucket: solar-private-docs (customer files, internal quotations)
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('solar-public-media', 'solar-public-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('solar-private-docs', 'solar-private-docs', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "public_read_solar_media"
on storage.objects for select
using (bucket_id = 'solar-public-media');

create policy "admin_upload_solar_media"
on storage.objects for insert
with check (bucket_id = 'solar-public-media' and public.is_admin_or_owner());

create policy "admin_delete_solar_media"
on storage.objects for delete
using (bucket_id = 'solar-public-media' and public.is_admin_or_owner());

create policy "staff_read_private_docs"
on storage.objects for select
using (bucket_id = 'solar-private-docs' and public.is_manager_or_above());

create policy "staff_upload_private_docs"
on storage.objects for insert
with check (bucket_id = 'solar-private-docs' and public.is_manager_or_above());
