import {
  AppWindow, AudioLines, Bot, Megaphone, Quote, Video, Component, Disc3, FileSpreadsheet, Handshake, HardHat, Landmark, Mails, Newspaper, Presentation, Route, ScrollText, Shirt, Smartphone, Blocks, BookMarked, Box, Clapperboard, FolderOpen, GitFork, ShieldCheck, SquarePen, Store, Tags, Users, Brush, Camera, FileText, LayoutGrid, Mail, MessageSquareText, Palette, Shapes, Share2, Stamp, Target, Type, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "Identité": Target, "Logo": Stamp, "Couleurs": Palette, "Typographie": Type, "Iconographie": Shapes, "Photographie": Camera,
  "Mise en page": LayoutGrid, "Papeterie": Mail, "Digital": AppWindow, "Réseaux sociaux": Share2, "Ton de voix": MessageSquareText, "Applications": Blocks,
  "Cibles": Users, "Architecture de marque": GitFork, "Fichiers et licences": FolderOpen, "Motion design": Clapperboard, "Identité sonore": AudioLines,
  "Illustrations et matières": Brush, "Produit et packaging": Box, "Points de vente": Store, "Textes d'interface": SquarePen, "Règles de nommage": Tags,
  "Gouvernance": ShieldCheck, "Ressources et contact": BookMarked,
  "Offres et méthode": Route, "Design system": Component, "Pochettes et sorties": Disc3, "Fiches de store": Smartphone, "Emails et notifications": Mails, "Études de cas": Presentation,
  "Propositions commerciales": Handshake, "Scène et merchandising": Shirt, "Sites et sécurité": HardHat, "Fiches techniques": FileSpreadsheet,
  "Messages clés": Quote, "Vidéo": Video, "Publicité et affichage": Megaphone, "Usage de l'IA": Bot,
  "Protocole et partenaires": Landmark, "Documents officiels": ScrollText, "Kit presse et crédits": Newspaper,
};

/** Icône d'un chapitre, d'après son titre. Décorative : le titre est toujours écrit à côté. */
const ChapterIcon = ({ title, className }: { title: string; className?: string }) => {
  const Icon = ICONS[title] ?? FileText;
  return <Icon className={className} strokeWidth={1.75} aria-hidden />;
};

export default ChapterIcon;
