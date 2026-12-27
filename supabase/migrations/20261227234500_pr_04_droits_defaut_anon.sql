-- PR-04 — Futures tables fermées par défaut au rôle anon.
-- Constat (27 déc. 2026) : les droits par défaut du schéma public accordent tout à anon
-- sur chaque nouvelle table ou séquence créée par postgres. Un oubli dans une migration
-- rouvrirait ce que PR-02 et PR-03 ont fermé.
-- Conséquence : une table volontairement publique doit être ouverte par un grant explicite,
-- conformément à la décision T2 (aucune lecture anonyme directe).
-- Ne change rien pour authenticated, service_role, les fonctions et les tables existantes.
-- Idempotente. Retour arrière : mêmes commandes avec « grant all … to anon ».

alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on sequences from anon;

-- Séquence créée par le lot 4.3a avec les anciens droits par défaut.
revoke all on sequence public.review_actions_id_seq from public, anon;

-- Contrôle : la migration échoue si anon garde un droit par défaut accordé par postgres.
do $$
begin
  if exists (
    select 1
    from pg_default_acl d, aclexplode(d.defaclacl) a
    where d.defaclnamespace = 'public'::regnamespace
      and d.defaclrole = 'postgres'::regrole
      and d.defaclobjtype in ('r', 'S')
      and a.grantee in (0, 'anon'::regrole)
  ) then
    raise exception 'anon garde un droit par défaut dans le schéma public';
  end if;
end;
$$;
