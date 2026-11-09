-- Vérification après application du lot 1.1 (lecture seule). Résultats attendus en commentaire.

-- A. Aucune politique ouverte au rôle anon sur une table de contenu : 0 ligne.
select tablename, policyname
from pg_policies
where schemaname = 'public'
  and roles::text like '%anon%'
  and tablename in ('brand_books','chapters','sections','section_blocks','assets',
                    'publication_configs','comments','licences','payments');

-- B. Colonne share_password supprimée : 0 ligne.
select 1 from information_schema.columns
where table_schema = 'public' and table_name = 'brand_books' and column_name = 'share_password';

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
