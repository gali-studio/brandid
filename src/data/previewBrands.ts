/**
 * Marques de démonstration de la page d'accueil. Toutes fictives, et signalées comme telles :
 * aucune marque réelle ici, car sa présence laisserait croire qu'elle est cliente de BrandId.
 * Une vraie marque ne peut entrer dans cette liste qu'avec son accord écrit.
 */
export type PreviewSectionId = "identite" | "logo" | "couleurs" | "typographie" | "ton";

export const PREVIEW_SECTIONS: { id: PreviewSectionId; label: string }[] = [
  { id: "identite", label: "Identité" },
  { id: "logo", label: "Logo" },
  { id: "couleurs", label: "Couleurs" },
  { id: "typographie", label: "Typographie" },
  { id: "ton", label: "Ton de voix" },
];

export interface PreviewBrand {
  id: string;
  name: string;
  sector: string;
  /** Tracé du symbole, dans un carré de 48. */
  mark: string;
  colors: [PreviewColor, PreviewColor, PreviewColor, PreviewColor];
  /** Couple présenté dans le bloc de contraste : positions dans `colors`. */
  pair: { bg: number; fg: number };
  identity: { tagline: string; summary: string; pillars: string[] };
  logo: { clearspace: string; donts: string[] };
  type: { title: { name: string; stack: string; sample: string }; text: { name: string; stack: string; sample: string } };
  voice: { traits: string[]; do: string; dont: string };
}

export interface PreviewColor {
  name: string;
  hex: string;
}

export const PREVIEW_BRANDS: PreviewBrand[] = [
  {
    id: "lueur",
    name: "Fondation Lueur",
    sector: "Association",
    mark: "M24 4a20 20 0 0 1 20 20H24V4ZM4 24a20 20 0 0 0 20 20V24H4Z",
    colors: [
      { name: "Nuit douce", hex: "#2B2A6B" },
      { name: "Lueur", hex: "#FFC64A" },
      { name: "Craie", hex: "#F7F3EA" },
      { name: "Corail", hex: "#F2785C" },
    ],
    pair: { bg: 0, fg: 1 },
    identity: {
      tagline: "Une lampe pour chaque élève",
      summary: "La fondation équipe des salles d'étude du soir et forme les adultes qui les animent.",
      pillars: ["Dignité", "Proximité", "Preuve"],
    },
    logo: {
      clearspace: "Un quart du symbole, de chaque côté.",
      donts: ["Incliner le symbole", "Le poser sur un visage"],
    },
    type: {
      title: { name: "Albert Sans", stack: "'Albert Sans Variable', sans-serif", sample: "Étudier après le coucher du soleil" },
      text: { name: "Onest", stack: "'Onest Variable', sans-serif", sample: "Chaque salle ouvre cinq soirs par semaine, avec un adulte formé." },
    },
    voice: {
      traits: ["Digne", "Concret", "Optimiste"],
      do: "« Awa a réussi son examen. Elle révisait ici le soir. »",
      dont: "« Aidez ces enfants malheureux avant qu'il ne soit trop tard. »",
    },
  },
  {
    id: "braise",
    name: "Braise & Mil",
    sector: "Restauration",
    mark: "M24 3c5 9 15 13 15 26a15 15 0 0 1-30 0c0-7 4-11 7-15 1 5 3 7 5 8 1-7 0-12 3-19Z",
    colors: [
      { name: "Charbon", hex: "#2A1713" },
      { name: "Braise", hex: "#E4572E" },
      { name: "Mil", hex: "#F1D9A7" },
      { name: "Gombo", hex: "#5E7F3A" },
    ],
    pair: { bg: 0, fg: 2 },
    identity: {
      tagline: "Grillé minute, partagé longtemps",
      summary: "Une carte courte de grillades et de bouillies de mil, cuites devant le client.",
      pillars: ["Généreux", "Direct", "Du quartier"],
    },
    logo: {
      clearspace: "La hauteur du B, tout autour.",
      donts: ["Ajouter une ombre", "Changer la couleur de la flamme"],
    },
    type: {
      title: { name: "Outfit", stack: "'Outfit Variable', sans-serif", sample: "Ça grille, ça sent bon, c'est prêt" },
      text: { name: "Funnel Sans", stack: "'Funnel Sans Variable', sans-serif", sample: "Servi avec attiéké, tomates fraîches et piment à part." },
    },
    voice: {
      traits: ["Gourmand", "Drôle", "Franc"],
      do: "« Le poulet vient de sortir. Le piment, c'est toi qui dis. »",
      dont: "« Une expérience culinaire premium et disruptive. »",
    },
  },
  {
    id: "rivelune",
    name: "Ville de Rivelune",
    sector: "Collectivité",
    mark: "M4 14c7-7 13-7 20 0s13 7 20 0v9c-7 7-13 7-20 0s-13-7-20 0v-9Zm0 18c7-7 13-7 20 0s13 7 20 0v6c-7 7-13 7-20 0s-13-7-20 0v-6Z",
    colors: [
      { name: "Lagune", hex: "#0E4A46" },
      { name: "Rive", hex: "#A9D8C8" },
      { name: "Sable", hex: "#F2EADB" },
      { name: "Latérite", hex: "#B4502F" },
    ],
    pair: { bg: 0, fg: 1 },
    identity: {
      tagline: "La ville entre deux eaux",
      summary: "Une charte unique pour les services, les écoles et les partenaires de la commune.",
      pillars: ["Clair", "Accessible", "Commun"],
    },
    logo: {
      clearspace: "La largeur d'une vague, tout autour.",
      donts: ["Retirer « Ville de »", "Utiliser une ancienne version"],
    },
    type: {
      title: { name: "Funnel Sans", stack: "'Funnel Sans Variable', sans-serif", sample: "Le marché déménage le 12 mai" },
      text: { name: "Google Sans Flex", stack: "'Google Sans Flex Variable', sans-serif", sample: "Les stands ouvrent à 6 h, quai des Pêcheurs. Accès de plain-pied." },
    },
    voice: {
      traits: ["Précis", "Accueillant", "Neutre"],
      do: "« Votre demande sera traitée en cinq jours. »",
      dont: "« Il sera procédé à l'instruction du dossier susvisé. »",
    },
  },
];
