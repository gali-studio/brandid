import { Palette, Type, Image, FileText, Layout, Mic, Globe, BookOpen } from "lucide-react";

const chapterIcons: Record<string, string> = {
  "Identité": "🎯",
  "Logo": "◈",
  "Couleurs": "🎨",
  "Typographie": "Aa",
  "Iconographie": "✦",
  "Photographie": "📷",
  "Mise en page": "▦",
  "Papeterie": "✉",
  "Digital": "💻",
  "Réseaux sociaux": "📱",
  "Ton de voix": "🗣",
  "Applications": "🔧",
};

// Generate mock sections for each chapter
export function generateChapterData(chapterTitles: string[]) {
  return chapterTitles.map((title, i) => ({
    id: `ch-${i}`,
    title,
    icon: chapterIcons[title] || "📄",
    sections: generateSections(title, i),
  }));
}

function generateSections(chapterTitle: string, chapterIdx: number) {
  const sectionMap: Record<string, string[]> = {
    "Identité": ["Vision & Mission", "Valeurs", "Positionnement", "Persona"],
    "Logo": ["Logo principal", "Versions", "Zone de protection", "Usages interdits"],
    "Couleurs": ["Palette principale", "Couleurs secondaires", "Dégradés", "Applications couleur"],
    "Typographie": ["Police primaire", "Police secondaire", "Hiérarchie", "Règles d'usage"],
    "Iconographie": ["Style d'icônes", "Grille", "Exemples"],
    "Photographie": ["Direction artistique", "Cadrage", "Retouche"],
    "Mise en page": ["Grille de mise en page", "Marges", "Exemples"],
    "Papeterie": ["Carte de visite", "En-tête", "Enveloppe"],
    "Digital": ["Site web", "App mobile", "Emails"],
    "Réseaux sociaux": ["Templates posts", "Stories", "Bannières"],
    "Ton de voix": ["Personnalité", "Do & Don't", "Exemples"],
    "Applications": ["Signalétique", "Véhicules", "Goodies"],
  };

  const sections = sectionMap[chapterTitle] || ["Introduction", "Détails", "Exemples"];
  return sections.map((title, j) => ({
    id: `sec-${chapterIdx}-${j}`,
    title,
    approved: Math.random() > 0.4,
    comments: Math.random() > 0.7 ? Math.floor(Math.random() * 3) + 1 : 0,
  }));
}
