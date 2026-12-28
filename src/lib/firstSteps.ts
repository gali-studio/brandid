export interface FirstStepsState {
  brands: number;
  blocks: number;
  reviews: number;
  published: number;
}

/** Les quatre gestes du produit, dans l'ordre. Chaque étape est cochée par ce qui existe vraiment en base. */
export function firstSteps(s: FirstStepsState, slug?: string) {
  const brand = slug ? `/brand/${slug}` : "/brand/new";
  return [
    { id: "creer", title: "Créez une marque", text: "Donnez-lui un nom et choisissez un modèle de départ.", action: "Nouvelle marque", to: "/brand/new", done: s.brands > 0 },
    { id: "remplir", title: "Remplissez une section", text: "Ajoutez un premier bloc : texte, couleurs, images ou règles d'usage.", action: "Ouvrir l'éditeur", to: brand, done: s.blocks > 0 },
    { id: "valider", title: "Faites valider par votre client", text: "Dans l'éditeur, « Envoyer en revue » crée un lien personnel, sans compte à créer.", action: "Envoyer en revue", to: brand, done: s.reviews > 0 },
    { id: "publier", title: "Publiez le brand book", text: "La marque reçoit un lien stable, que vous gardez à jour.", action: "Publier", to: slug ? `${brand}?publier=1` : brand, done: s.published > 0 },
  ];
}
