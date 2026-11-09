-- Vérification après application du lot 1.1 (lecture seule). Résultats attendus en commentaire.

-- A. Aucune politique ouverte au rôle anon sur une table de contenu : 0 ligne.
select tablename, policyname
from pg_policies
where schemaname = 'public'
  and roles::text like '%anon%'
  and tablename in ('brand_books','chapters','sections','section_blocks','assets',
                    'publication_configs','comments','licences','payments');

-- B. Colonne share_password vide (suppression reportée) : 0.
select count(*) from public.brand_books where share_password is not null;

-- C. Colonne revoked_at présente : 1 ligne.
select 1 from information_schema.columns
where table_schema = 'public' and table_name = 'publication_configs' and column_name = 'revoked_at';

-- D. Jetons régénérés en 48 caractères : toutes les lignes à 48.
select length(token) as longueur, count(*) from public.publication_configs group by 1;

-- E. share_token aligné sur le dernier lien : matches = true.
select bb.id,
       bb.share_token = (select pc.token from public.publication_configs pc
                         where pc.brand_book_id = bb.id order by pc.created_at desc limit 1) as matches
from public.brand_books bb
where bb.share_token is not null;

-- ─── Lot 1.2 (après application de 20261109010000_lot_1_2_contenu_public.sql) ───

-- F. Tables de déverrouillage protégées (RLS actif, aucune politique) : rowsecurity = true, 0 politique.
select c.relname, c.relrowsecurity,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in ('publication_unlocks', 'publication_unlock_attempts');

-- G. Jeton inconnu : {"error": "not_found"}.
select public.get_public_content('jeton-inexistant');

-- H. Lien publié non protégé : clés brand_book, config, chapters (remplacer <TOKEN>).
-- select jsonb_object_keys(public.get_public_content('<TOKEN>'));

-- I. Anciennes fonctions retirées aux rôles client : false, false.
select has_function_privilege('anon', 'public.get_brand_book_by_publication_token(text)', 'execute'),
       has_function_privilege('anon', 'public.get_public_brand_book(text)', 'execute');

-- J. Droits des tables de déverrouillage : service_role uniquement (anon et authenticated : false).
select has_table_privilege('service_role', 'public.publication_unlocks', 'insert') as sr_unlocks,
       has_table_privilege('service_role', 'public.publication_unlock_attempts', 'insert') as sr_attempts,
       has_table_privilege('anon', 'public.publication_unlocks', 'select') as anon_unlocks,
       has_table_privilege('authenticated', 'public.publication_unlock_attempts', 'select') as auth_attempts;

-- ─── Lot 1.3 (après application de 20261109020000_lot_1_3_licences.sql) ───

-- K. Le brand book déjà publié a une licence bêta : 1 ligne, status = beta.
select bb.name, l.status, l.period_end
from public.brand_books bb join public.licences l on l.brand_book_id = bb.id
where bb.status = 'published';

-- L. Droits : authenticated en lecture seule, anon aucun droit.
select has_table_privilege('authenticated', 'public.licences', 'select') as auth_select,      -- true
       has_table_privilege('authenticated', 'public.licences', 'insert') as auth_insert,      -- false
       has_table_privilege('authenticated', 'public.subscriptions', 'update') as sub_update,  -- false
       has_table_privilege('anon', 'public.licences', 'select') as anon_select,               -- false
       has_function_privilege('authenticated', 'public.grant_beta_licence(uuid,integer)', 'execute') as auth_grant; -- false

-- M. Triggers présents : 2 lignes.
select tgname from pg_trigger
where tgname in ('brand_books_enforce_publish_licence', 'on_workspace_created_subscription');

-- N. Le lien publié s'ouvre toujours (licence bêta) : clés brand_book, config, chapters.
select jsonb_object_keys(public.get_public_content(
  (select share_token from public.brand_books where status = 'published' limit 1)));
