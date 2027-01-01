-- BrandId — Phase 1, lot 1.4 : retrait des droits d'exécution excédentaires
-- Constat du 9 nov. 2026 (test réel via l'API publique) : les fonctions de la file
-- d'emails étaient exécutables par anon et authenticated. Les migrations d'origine
-- révoquaient PUBLIC, mais Supabase accorde aussi EXECUTE directement à anon et
-- authenticated sur les fonctions du schéma public.
-- Risque : lire la file des emails d'authentification (liens de connexion et de
-- réinitialisation), en injecter ou en supprimer.
-- Appliqué en correctif d'urgence le 9 nov. 2026 ; cette migration l'inscrit dans
-- l'historique. Idempotente.

revoke execute on function public.enqueue_email(text, jsonb) from public, anon, authenticated;
revoke execute on function public.read_email_batch(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.delete_email(text, bigint) from public, anon, authenticated;
revoke execute on function public.move_to_dlq(text, text, bigint, jsonb) from public, anon, authenticated;

grant execute on function public.enqueue_email(text, jsonb) to service_role;
grant execute on function public.read_email_batch(text, integer, integer) to service_role;
grant execute on function public.delete_email(text, bigint) to service_role;
grant execute on function public.move_to_dlq(text, text, bigint, jsonb) to service_role;

-- email_queue_dispatch() a ete creee par l'outillage Lovable, hors migrations : absente d'un projet neuf.
do $$
begin
  if to_regprocedure('public.email_queue_dispatch()') is not null then
    revoke execute on function public.email_queue_dispatch() from public, anon, authenticated;
    grant execute on function public.email_queue_dispatch() to service_role;
  end if;
end;
$$;

-- Fonctions réservées aux comptes connectés.
revoke execute on function public.calc_brand_score(uuid) from public, anon;
revoke execute on function public.has_publish_licence(uuid) from public, anon;
