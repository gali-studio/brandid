-- PR-09 (S6) : un compte pouvait lire le score d'un brand book d'un autre compte en connaissant son identifiant.
-- Ni l'application ni la base n'appellent cette fonction. Rejouable.
revoke execute on function public.calc_brand_score(uuid) from public, anon, authenticated;
