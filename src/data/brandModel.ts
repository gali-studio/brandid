/**
 * Catalogue du modèle BrandID : chapitres, sections et types de marque.
 * Source unique de l'assistant de création, de la page /templates, du plan et des conseils de l'éditeur.
 * Un titre livré ne se renomme pas à la légère : l'éditeur retrouve le conseil d'une section par son titre.
 */
export type FamilyId = "strategie" | "visuel" | "medias" | "terrain" | "gouvernance";

export const FAMILIES: { id: FamilyId; label: string }[] = [
  { id: "strategie", label: "Identité et stratégie" },
  { id: "visuel", label: "Système visuel" },
  { id: "medias", label: "Motion, son et matières" },
  { id: "terrain", label: "Produit, éditorial et terrain" },
  { id: "gouvernance", label: "Gouvernance et diffusion" },
];

export interface SectionDef {
  title: string;
  /** Ce que l'on y met, montré tant que la section est vide. */
  hint: string;
  /** Bloc proposé pour commencer. */
  block: "text" | "image" | "colors_pro" | "typography" | "dodont" | "accessibility" | "tokens" | "icon_library" | "illustrations" | "spacing" | "video" | "file" | "link";
  /** Proposée, mais décochée au départ : on ne crée pas de sections que personne ne remplira. */
  optional?: boolean;
}

export interface ChapterDef {
  title: string;
  family: FamilyId;
  sections: SectionDef[];
}

const s = (title: string, block: SectionDef["block"], hint: string): SectionDef => ({ title, block, hint });
const o = (title: string, block: SectionDef["block"], hint: string): SectionDef => ({ title, block, hint, optional: true });

/** Dans l'ordre d'un brand book : pourquoi, à quoi ça ressemble, comment ça vit, qui décide. */
export const CHAPTERS: ChapterDef[] = [
  { title: "Identité", family: "strategie", sections: [
    s("Vision & Mission", "text", "Pourquoi la marque existe et ce qu'elle veut changer, en deux phrases."),
    s("Valeurs", "text", "Trois à cinq valeurs, chacune avec un comportement concret."),
    s("Positionnement", "text", "Pour qui, face à qui, et la différence en une phrase."),
    o("Histoire et origine", "text", "Contexte de création, dates clés, anecdote fondatrice."),
    o("Promesse et baseline", "text", "La promesse, la baseline officielle et quand l'associer au logo."),
  ] },
  { title: "Cibles", family: "strategie", sections: [
    s("Personas", "text", "Deux ou trois profils : qui ils sont, ce qu'ils cherchent."),
    s("Besoins et irritants", "text", "Ce qui les pousse à agir, ce qui les freine."),
    o("Usages", "text", "Où, quand et comment ils rencontrent la marque."),
  ] },
  { title: "Architecture de marque", family: "strategie", sections: [
    s("Marques filles et gammes", "image", "Le schéma des marques, gammes et sous-produits."),
    s("Co-branding", "dodont", "Ordre, taille et distance des logos avec un partenaire."),
    o("Hiérarchie des offres", "text", "Quelle offre porte le nom principal, lesquelles l'accompagnent."),
  ] },

  { title: "Logo", family: "visuel", sections: [
    s("Logo principal", "image", "La version de référence, en SVG ou PNG."),
    s("Versions", "image", "Horizontale, verticale, symbole seul, une couleur, inversée."),
    s("Zone de protection", "image", "L'espace vide autour du logo et sa taille minimale."),
    s("Usages interdits", "dodont", "Déformer, recolorer, incliner : montrez l'erreur et le bon usage."),
  ] },
  { title: "Couleurs", family: "visuel", sections: [
    s("Palette principale", "colors_pro", "Les couleurs qui font reconnaître la marque."),
    s("Couleurs secondaires", "colors_pro", "Les couleurs d'appui et leur proportion."),
    s("Dégradés", "image", "Les dégradés autorisés, ou l'indication qu'il n'y en a pas."),
    s("Applications couleur", "image", "Des exemples de combinaisons réussies."),
    o("Conversions CMJN et Pantone", "text", "Pour chaque couleur : HEX, RVB, CMJN et référence Pantone."),
    o("Contrastes et accessibilité", "accessibility", "Les paires texte et fond autorisées, avec leur ratio."),
    o("Mode clair et mode sombre", "colors_pro", "Les couleurs équivalentes sur fond clair et sur fond sombre."),
  ] },
  { title: "Typographie", family: "visuel", sections: [
    s("Police primaire", "typography", "La police des titres et ses graisses autorisées."),
    s("Police secondaire", "typography", "La police du texte courant."),
    s("Hiérarchie", "text", "Taille, graisse et interlignage de chaque niveau."),
    o("Réglages avancés", "text", "Interlignage, approche, chiffres tabulaires pour les prix et tableaux."),
    o("Polices de secours", "text", "La police à utiliser quand celle de la marque n'est pas disponible."),
  ] },
  { title: "Iconographie", family: "visuel", sections: [
    s("Style d'icônes", "icon_library", "Trait ou plein, épaisseur, angles : importez les icônes de la marque."),
    s("Grille", "image", "La grille de construction et les tailles d'usage."),
  ] },
  { title: "Photographie", family: "visuel", sections: [
    s("Direction artistique", "image", "Lumière, sujets, ambiance : quelques images de référence."),
    s("Cadrage", "dodont", "Les cadrages à rechercher et ceux à éviter."),
  ] },
  { title: "Mise en page", family: "visuel", sections: [
    s("Grille de mise en page", "image", "Colonnes, gouttières et alignements par format."),
    s("Marges", "spacing", "L'échelle d'espacement et les marges par format."),
  ] },
  { title: "Fichiers et licences", family: "visuel", sections: [
    s("Formats de fichiers", "file", "Quel fichier pour quel usage : SVG, EPS, PDF, PNG."),
    s("Licences de polices", "text", "Licence web et bureau, nombre de postes, où l'acheter."),
    o("Droits d'usage des images", "text", "Durée, territoires et crédits à mentionner."),
  ] },

  { title: "Motion design", family: "medias", sections: [
    s("Principes d'animation", "video", "Ce que le mouvement exprime, avec un exemple."),
    s("Courbes et durées", "tokens", "Les courbes d'animation et les durées en millisecondes."),
    o("Transitions", "video", "Le passage d'un écran ou d'un plan à l'autre."),
    o("Chargement", "video", "L'animation d'attente et sa durée avant affichage."),
  ] },
  { title: "Identité sonore", family: "medias", sections: [
    s("Signature sonore", "file", "Le jingle, sa durée et les moments où il s'emploie."),
    o("Sons d'interface", "file", "Succès, erreur, scan : un fichier par son."),
    o("Musique d'ambiance", "text", "Style, tempo et lieux de diffusion."),
  ] },
  { title: "Illustrations et matières", family: "medias", sections: [
    s("Style d'illustration", "illustrations", "Trait, couleurs et sujets, avec des exemples."),
    o("Textures et matières", "image", "Matières, finitions et rendus de la marque."),
    o("Rendus 3D", "image", "Lumière, matériaux et angles de vue."),
  ] },

  { title: "Produit et packaging", family: "terrain", sections: [
    s("Gabarits d'emballage", "image", "Les faces, l'emplacement du logo et des informations."),
    s("Étiquettes et mentions", "text", "Mentions obligatoires, code-barres, langues."),
    o("Finitions", "image", "Vernis, dorure, papier : ce qui est autorisé."),
  ] },
  { title: "Points de vente", family: "terrain", sections: [
    s("Façade et enseigne", "image", "Enseigne, dimensions et éclairage."),
    s("Vitrine et PLV", "image", "Vitrine, affiches et présentoirs."),
    s("Prix et promotions", "dodont", "L'écriture des prix et le code visuel des promotions."),
    o("Rayons et balisage", "image", "Signalétique de rayon et têtes de gondole."),
  ] },
  { title: "Papeterie", family: "terrain", sections: [
    s("Carte de visite", "image", "Recto, verso et informations obligatoires."),
    s("En-tête", "image", "Papier à en-tête et enveloppe."),
    o("Signature email", "image", "Le modèle et l'ordre des informations."),
    o("Présentations", "file", "Le modèle de présentation à télécharger."),
    o("Devis et factures", "file", "Le modèle et l'emplacement des mentions légales."),
  ] },
  { title: "Digital", family: "terrain", sections: [
    s("Site web", "image", "Les pages types et les règles d'en-tête et de boutons."),
    s("App mobile", "image", "Icône d'application, écrans types, écran de lancement."),
    o("Composants d'interface", "tokens", "Boutons, champs, rayons et ombres."),
  ] },
  { title: "Réseaux sociaux", family: "terrain", sections: [
    s("Templates posts", "image", "Les gabarits par format et par type de message."),
    s("Stories", "image", "Gabarits verticaux et zones à laisser libres."),
    o("Photo de profil et couverture", "image", "Le visuel par réseau et ses dimensions."),
  ] },
  { title: "Ton de voix", family: "terrain", sections: [
    s("Personnalité", "text", "Trois adjectifs, et ce que chacun change dans une phrase."),
    s("À faire, à éviter", "dodont", "Une formulation juste, puis celle à éviter."),
    o("Vocabulaire", "text", "Les mots de la marque et ceux qu'elle n'emploie pas."),
  ] },
  { title: "Textes d'interface", family: "terrain", sections: [
    s("Boutons et libellés", "dodont", "Un verbe d'action précis, le même mot partout."),
    s("Messages d'erreur", "dodont", "Ce qui s'est passé, puis comment le résoudre."),
    o("États vides et confirmations", "text", "Ce que l'on écrit quand il n'y a rien, ou quand c'est fait."),
    o("Glossaire", "text", "Les termes du métier et leur définition."),
  ] },
  { title: "Règles de nommage", family: "terrain", sections: [
    s("Offres et fonctionnalités", "text", "Comment naît un nom, avec des exemples validés."),
    s("Fichiers", "text", "Le format des noms de fichiers : marque, sujet, version."),
    o("Campagnes", "text", "Le nom des campagnes et de leurs déclinaisons."),
  ] },
  { title: "Applications", family: "terrain", sections: [
    s("Signalétique", "image", "Panneaux, plaques et fléchage."),
    s("Goodies", "image", "Objets autorisés et marquage."),
    o("Véhicules", "image", "Covering, emplacement du logo et des contacts."),
    o("Stands et événements", "image", "Stand, kakémono et scène."),
    o("Badges et tenues", "image", "Badges, uniformes et équipements."),
  ] },

  { title: "Gouvernance", family: "gouvernance", sections: [
    s("Rôles et validation", "text", "Qui propose, qui valide, sous quel délai."),
    s("Checklist avant publication", "text", "Les points à contrôler avant toute diffusion."),
    o("Versions et mises à jour", "text", "L'historique des versions et la fréquence de révision."),
    o("Questions fréquentes", "text", "Les cas limites et leur réponse."),
  ] },
  { title: "Ressources et contact", family: "gouvernance", sections: [
    s("Kit presse", "link", "Le lien vers les logos, photos et textes pour la presse."),
    s("Contact marque", "text", "À qui écrire pour une question ou une autorisation."),
  ] },
];

export const chapterDef = (title: string) => CHAPTERS.find((c) => c.title === title);

const GUIDES = new Map(CHAPTERS.flatMap((c) => c.sections.map((x) => [x.title, x] as const)));
/** Conseil d'une section, retrouvé par son titre. Rien si l'agence l'a renommée. */
export const sectionGuide = (title: string) => GUIDES.get(title);

export type BrandTypeId = "saas" | "studio" | "commerce" | "distribution" | "industrie" | "institution" | "culture" | "autre";

export interface BrandType {
  id: BrandTypeId;
  name: string;
  examples: string;
  /** Chapitres propres à ce métier, du plus utile au moins urgent. */
  chapters: string[];
  /** Chapitres du modèle sans intérêt ici : proposés, mais décochés. */
  skip?: string[];
  /** Sections facultatives à cocher d'office. */
  sections: string[];
}

export const BRAND_TYPES: BrandType[] = [
  { id: "saas", name: "SaaS et application", examples: "Logiciel, app mobile, fintech",
    chapters: ["Textes d'interface", "Motion design", "Règles de nommage", "Cibles", "Illustrations et matières"], skip: ["Papeterie"],
    sections: ["Contrastes et accessibilité", "Mode clair et mode sombre", "Composants d'interface", "États vides et confirmations", "Réglages avancés", "Chargement"] },
  { id: "studio", name: "Studio et agence", examples: "Design, conseil, architecture",
    chapters: ["Fichiers et licences", "Motion design", "Règles de nommage", "Cibles"],
    sections: ["Histoire et origine", "Présentations", "Signature email", "Devis et factures", "Campagnes"] },
  { id: "commerce", name: "Commerce et restauration", examples: "Boutique, restaurant, e-commerce",
    chapters: ["Points de vente", "Produit et packaging", "Cibles", "Identité sonore"],
    sections: ["Promesse et baseline", "Photo de profil et couverture", "Badges et tenues", "Musique d'ambiance"] },
  { id: "distribution", name: "Grande distribution", examples: "Enseigne, franchise, réseau",
    chapters: ["Points de vente", "Architecture de marque", "Produit et packaging", "Identité sonore", "Règles de nommage"],
    sections: ["Rayons et balisage", "Hiérarchie des offres", "Véhicules", "Badges et tenues", "Conversions CMJN et Pantone", "Campagnes", "Réglages avancés"] },
  { id: "industrie", name: "Industrie", examples: "Usine, énergie, logistique, BTP",
    chapters: ["Fichiers et licences", "Produit et packaging", "Architecture de marque", "Règles de nommage"], skip: ["Réseaux sociaux"],
    sections: ["Conversions CMJN et Pantone", "Véhicules", "Badges et tenues", "Stands et événements", "Devis et factures", "Hiérarchie des offres"] },
  { id: "institution", name: "Institution et ONG", examples: "Ministère, collectivité, école, association",
    chapters: ["Gouvernance", "Ressources et contact", "Architecture de marque", "Cibles"],
    sections: ["Histoire et origine", "Contrastes et accessibilité", "Présentations", "Signature email", "Versions et mises à jour", "Vocabulaire", "Stands et événements"] },
  { id: "culture", name: "Culture et médias", examples: "Artiste, label, média, événement",
    chapters: ["Motion design", "Identité sonore", "Illustrations et matières", "Fichiers et licences"], skip: ["Papeterie"],
    sections: ["Histoire et origine", "Photo de profil et couverture", "Droits d'usage des images", "Stands et événements", "Textures et matières", "Campagnes"] },
  { id: "autre", name: "Autre activité", examples: "Services, santé, immobilier",
    chapters: ["Cibles", "Fichiers et licences"], sections: ["Promesse et baseline", "Signature email"] },
];

const BY_SECTOR: Record<string, BrandTypeId> = {
  "design-creatif": "studio", architecture: "studio", publicite: "studio", juridique: "studio", rh: "studio",
  "mode-luxe": "commerce", beaute: "commerce", restauration: "commerce", ecommerce: "commerce", artisanat: "commerce", tourisme: "commerce", pharmacie: "commerce", "food-beverage": "commerce",
  retail: "distribution",
  "tech-startup": "saas", saas: "saas", fintech: "saas",
  energie: "industrie", industrie: "industrie", transport: "industrie", agriculture: "industrie", telecom: "industrie", securite: "industrie",
  education: "institution", ong: "institution", gouvernement: "institution", religion: "institution",
  medias: "culture", musique: "culture", audiovisuel: "culture", evenementiel: "culture", sport: "culture",
};
/** Type proposé d'après le secteur. L'agence peut toujours en choisir un autre. */
export const typeForSector = (sector: string): BrandTypeId | null => (sector ? BY_SECTOR[sector] ?? "autre" : null);
export const toBrandType = (value: string | null): BrandTypeId | null => BRAND_TYPES.find((t) => t.id === value)?.id ?? null;
