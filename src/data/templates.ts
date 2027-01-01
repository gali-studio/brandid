/** Modèles de brand book. Source unique pour l'assistant de création et la page /templates. */
export interface BrandTemplate {
  id: string;
  name: string;
  description: string;
  recommended?: boolean;
  chapters: string[];
}

// Du plus simple au plus complet. Illustrations : public/images/modeles/<id>.webp
export const TEMPLATES: BrandTemplate[] = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Le strict nécessaire pour livrer vite.",
    chapters: ["Logo", "Couleurs", "Typographie", "Ton de voix"],
  },
  {
    id: "startup",
    name: "Startup",
    description: "Pour une jeune marque, tournée vers le digital.",
    chapters: ["Identité", "Logo", "Couleurs", "Typographie", "Digital"],
  },
  {
    id: "essential",
    name: "Essentiel",
    description: "Les fondamentaux d'une marque cohérente.",
    recommended: true,
    chapters: ["Identité", "Logo", "Couleurs", "Typographie", "Iconographie", "Mise en page", "Ton de voix", "Applications"],
  },
  {
    id: "complete",
    name: "Complet",
    description: "Toute l'identité, jusqu'aux applications.",
    chapters: ["Identité", "Messages clés", "Logo", "Couleurs", "Typographie", "Iconographie", "Photographie", "Mise en page", "Vidéo", "Publicité et affichage", "Papeterie", "Digital", "Réseaux sociaux", "Ton de voix", "Applications", "Usage de l'IA"],
  },
];
