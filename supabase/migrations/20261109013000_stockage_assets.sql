-- BrandId — Phase 1 : stockage des assets
-- Constat du 9 nov. 2026 : la politique « Public read individual asset files »
-- (SELECT, anon + authenticated, tout le bucket) permettait à n'importe qui de
-- LISTER tous les fichiers du bucket, brouillons compris.
-- Le bucket reste public : les URL publiques (/storage/v1/object/public/...)
-- utilisées par l'éditeur et le lien publié continuent de fonctionner sans politique.

drop policy if exists "Public read individual asset files" on storage.objects;

-- Lecture (listing, upsert) limitée au dossier de l'utilisateur, comme l'écriture.
drop policy if exists "Users can read own assets" on storage.objects;
create policy "Users can read own assets"
  on storage.objects for select to authenticated
  using (bucket_id = 'assets' and (storage.foldername(name))[1] = auth.uid()::text);
