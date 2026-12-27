-- PR-02 — Retrait des droits directs du rôle anon sur les tables de contenu.
-- Constat (docs/03-product/security-audit.md, 27 déc. 2026) : ces 7 tables répondent
-- en 200 à un SELECT anonyme. Aucune ligne ne sort, mais la RLS est la seule barrière :
-- anon garde les droits accordés par défaut par Supabase, écriture comprise.
-- Aucun parcours public n'en dépend : lecteur et réviseur passent par des fonctions
-- SECURITY DEFINER (décision T2). Droits de authenticated et service_role inchangés.
-- Idempotente. Retour arrière : grant select, insert, update, delete on table … to anon
-- (select seul pour subscriptions).

revoke all on table
  public.brand_books,
  public.chapters,
  public.sections,
  public.section_blocks,
  public.assets,
  public.publication_configs,
  public.subscriptions
from public, anon;

-- Contrôle : la migration échoue s'il reste un droit, direct ou hérité.
do $$
declare
  t text;
begin
  foreach t in array array[
    'brand_books', 'chapters', 'sections', 'section_blocks',
    'assets', 'publication_configs', 'subscriptions'
  ] loop
    if has_table_privilege('anon', format('public.%I', t), 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
       or has_any_column_privilege('anon', format('public.%I', t), 'SELECT, INSERT, UPDATE, REFERENCES') then
      raise exception 'anon garde un droit sur public.%', t;
    end if;
  end loop;
end;
$$;
