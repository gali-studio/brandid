/** Visites guidées : une par écran, montrées une fois, rejouables par le bouton « ? ». */
export interface TourStep {
  /** Valeur de l'attribut data-tour visé. Une étape dont la cible est absente ou cachée est passée. */
  target: string;
  title: string;
  text: string;
}

export type TourId = "tableau" | "editeur";

export const TOURS: Record<TourId, TourStep[]> = {
  tableau: [
    { target: "nouvelle-marque", title: "Tout commence ici", text: "Créez une marque : un nom et un modèle suffisent." },
    { target: "liste-marques", title: "Vos marques", text: "Chaque ligne montre l'avancement et la prochaine étape. Cliquez pour continuer." },
    { target: "recherche", title: "Recherche", text: "Retrouvez une marque ou une action sans passer par les menus." },
    { target: "notifications", title: "Notifications", text: "Vous êtes prévenu ici quand un client valide ou commente." },
    { target: "menu-aide", title: "Aide", text: "Centre d'aide, documentation, contact et cette visite : tout est ici." },
  ],
  editeur: [
    { target: "plan", title: "Le plan", text: "Passez d'une section à l'autre. Une coche verte indique une section validée. « Modifier » ajoute ou déplace des chapitres." },
    { target: "menu-marque", title: "Le menu de la marque", text: "Fichiers, identité, lien public et exports : tout ce qui concerne la marque est sous son nom." },
    { target: "ajouter-bloc", title: "Remplir une section", text: "Ajoutez du texte, des couleurs, des images ou des règles d'usage. Tout s'enregistre seul." },
    { target: "statut", title: "Le statut", text: "À relire, validée ou à modifier. Une section validée puis changée repasse à relire." },
    { target: "commentaires", title: "Les retours du client", text: "Lisez ses commentaires, répondez, puis marquez-les comme traités." },
    { target: "revue", title: "Envoyer en revue", text: "Votre client reçoit un lien personnel et valide sans créer de compte." },
    { target: "publier", title: "Publier", text: "Obtenez le lien public, avec un mot de passe ou une date de fin si besoin." },
  ],
};

export const TOUR_EVENT = "brandid:visite";
const key = (id: TourId) => `brandid_visite_${id}`;

export function tourSeen(id: TourId): boolean {
  try {
    return window.localStorage.getItem(key(id)) === "1";
  } catch {
    return true; // stockage indisponible : ne pas la remontrer à chaque page
  }
}

export function markTourSeen(id: TourId) {
  try {
    window.localStorage.setItem(key(id), "1");
  } catch {
    /* stockage indisponible */
  }
}

/** Première cible visible : le même repère peut exister sur ordinateur et sur téléphone. */
export function tourTarget(name: string): HTMLElement | null {
  const found = [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)];
  return found.find((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) ?? null;
}

export const replayTour = () => window.dispatchEvent(new CustomEvent(TOUR_EVENT));
