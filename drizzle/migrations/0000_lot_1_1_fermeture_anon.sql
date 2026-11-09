-- BrandId — Phase 1, lot 1.1 : fermer l'accès anonyme direct au contenu
-- Spécification : docs (SPEC_PHASE1_SECURITE, lot 1.1), décisions T2-T4.
-- Idempotente : peut être rejouée sans effet de bord (hors régénération des jetons).

-- 1. Supprimer les deux politiques qui ouvraient sections et section_blocks
--    aux rôles anon ET authenticated (tout compte connecté pouvait lire le
--    contenu publié d'un autre workspace). Les politiques « own » des
--    propriétaires restent en place : l'éditeur n'est pas affecté.
drop policy if exists "Public can view sections of published brand_books" on public.sections;
drop policy if exists "Public can view section_blocks of published brand_books" on public.section_blocks;

-- 2. brand_books.share_password (mot de passe en clair, 0 valeur, inutilisée) :
--    vidée par sécurité. Sa suppression est reportée à une migration dédiée,
--    car Lovable bloque les migrations non rétrocompatibles (DROP COLUMN).
update public.brand_books set share_password = null where share_password is not null;
comment on column public.brand_books.share_password is 'OBSOLÈTE — ne pas utiliser. Suppression prévue (lot 1.1, reportée).';

-- 3. Révocation explicite d'un lien de publication (appliquée côté serveur au lot 1.2).
alter table public.publication_configs add column if not exists revoked_at timestamptz;

-- 4. Jetons plus longs pour les nouveaux liens : 24 octets (192 bits) au lieu de 12.
alter table public.publication_configs
  alter column token set default encode(extensions.gen_random_bytes(24), 'hex');

-- 5. Régénérer les jetons existants (2 liens au 8 nov. 2026) : les anciens liens
--    partagés cessent de fonctionner.
update public.publication_configs
  set token = encode(extensions.gen_random_bytes(24), 'hex');

-- 6. Garder brand_books.share_token aligné sur le lien le plus récent de chaque
--    brand book publié (même règle que PublishPanel).
update public.brand_books bb
  set share_token = (
    select pc.token
    from public.publication_configs pc
    where pc.brand_book_id = bb.id
    order by pc.created_at desc
    limit 1
  )
  where bb.share_token is not null
    and exists (select 1 from public.publication_configs pc where pc.brand_book_id = bb.id);
