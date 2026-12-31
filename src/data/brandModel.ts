import { MOTION_EXAMPLE, TOKENS_EXAMPLE } from "@/lib/examples";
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
  /** Réponse type, tirée du cas Scoptiva, montrée sur demande dans l'éditeur. Jamais enregistrée. */
  example?: string;
  /** Bloc proposé pour commencer. */
  block: "text" | "image" | "colors_pro" | "typography" | "dodont" | "accessibility" | "tokens" | "icon_library" | "illustrations" | "spacing" | "video" | "audio" | "file" | "link" | "persona";
  /** Proposée, mais décochée au départ : on ne crée pas de sections que personne ne remplira. */
  optional?: boolean;
}

export interface ChapterDef {
  title: string;
  family: FamilyId;
  /** Chapitre de métier : montré d'abord à ces types de marque, les autres le trouvent dans le catalogue complet. */
  only?: BrandTypeId[];
  sections: SectionDef[];
}

const s = (title: string, block: SectionDef["block"], hint: string): SectionDef => ({ title, block, hint });
const o = (title: string, block: SectionDef["block"], hint: string): SectionDef => ({ title, block, hint, optional: true });
const ex = (def: SectionDef, example: string): SectionDef => ({ ...def, example });

/** Dans l'ordre d'un brand book : pourquoi, à quoi ça ressemble, comment ça vit, qui décide. */
export const CHAPTERS: ChapterDef[] = [
  { title: "Identité", family: "strategie", sections: [
    ex(s("Vision & Mission", "text", "La vision : ce qui doit changer. La mission : ce que la marque fait pour cela."),
      "Vision : que chaque foyer et chaque organisation sache ce qu'il possède, où cela se trouve et dans quel état. Mission : rendre l'inventaire assez simple pour être terminé."),
    ex(s("Valeurs", "text", "Trois à cinq valeurs, chacune avec un geste observable."),
      "Franchise : « Le QR code identifie un objet ; il ne le localise pas s'il disparaît. »"),
    ex(s("Positionnement", "text", "Pour qui, quel besoin, quelle différence, face à qui."),
      "Pour les gestionnaires de logements, les familles et les professionnels, Scoptiva donne à chaque objet un numéro et une place."),
    ex(o("Histoire et origine", "text", "Le déclic, puis deux ou trois dates."),
      "Le nom vient de trois verbes : SCanner, OPTImiser, VAloriser. Ici, valoriser veut dire prendre soin de ce que l'on possède."),
    ex(o("Promesse et baseline", "text", "La promesse, la baseline exacte, et quand l'associer au logo."),
      "Promesse : vous savez ce que vous possédez, où cela se trouve et dans quel état. Baseline : « Chaque objet à sa place. »"),
  ] },
  { title: "Cibles", family: "strategie", sections: [
    ex(s("Personas", "persona", "Deux ou trois profils : qui, leur situation, ce qu'ils cherchent."),
      "Gestionnaire de logements : entre deux séjours, veut voir ce qui manque, pièce par pièce, depuis son téléphone."),
    ex(s("Besoins et irritants", "text", "Pour chaque profil : ce qui le pousse à agir, ce qui le retient, et la réponse de la marque."),
      "Des biens répartis entre plusieurs lieux, des listes sur papier jamais à jour. Réponse : une photo, un numéro, une place."),
    ex(o("Usages", "text", "Les moments de contact : où, quand, sur quel appareil."),
      "Entre deux séjours, un scan pièce par pièce. Depuis l'étranger, la liste de ce qui se trouve dans chaque maison."),
  ] },
  { title: "Architecture de marque", family: "strategie", sections: [
    ex(s("Marques filles et gammes", "image", "Un schéma : la marque mère en haut, puis les gammes et leurs produits, avec le nom exact de chacun."),
      "Une seule marque, Scoptiva, éditée par GSS. Pas de marque fille : une formule gratuite et une formule Pro."),
    ex(s("Co-branding", "dodont", "Qui passe en premier, à quelle taille et à quelle distance : une composition juste, une à éviter."),
      "À faire : logo partenaire à même hauteur, hors de la zone libre (3 traits). À éviter : deux logos collés."),
    ex(o("Hiérarchie des offres", "text", "L'offre qui porte le nom principal, celles qui l'accompagnent et la règle pour nommer une nouveauté."),
      "Le nom principal reste Scoptiva. La formule Pro l'accompagne : « Scoptiva Pro » n'est pas une autre marque."),
  ] },

  { title: "Messages clés", family: "strategie", sections: [
    ex(s("Pitch court et long", "text", "La marque en une phrase de 20 mots au plus, puis en un paragraphe : pour qui, quoi, pourquoi vous."),
      "Court : Scoptiva donne à chaque objet un numéro et une place. Long : vous photographiez un objet, il reçoit un numéro, une étiquette QR et une place."),
    ex(s("Messages par cible", "text", "Une ligne par cible : ce qu'on lui dit, et ce qu'on attend d'elle. Reprenez les personas."),
      "Gestionnaire : « Un scan pièce par pièce montre ce qui manque. » Famille : « Gardez la liste de ce qui se trouve dans chaque maison. »"),
    ex(s("Preuves", "text", "Un fait vérifiable par message, avec sa source et sa date. Pas de fait, pas de chiffre."),
      "Message : rien ne se confond. Preuve : numéro d'inventaire permanent, attribué à chaque objet. Source : fiche de l'objet."),
    ex(s("Texte de présentation type", "text", "Le paragraphe « À propos » : activité, public, lieu et année, contact. 60 à 80 mots."),
      "Scoptiva est une application web d'inventaire de mobilier et d'équipements, éditée par GSS à Abidjan, pour les gestionnaires de logements, les familles et les professionnels."),
  ] },

  { title: "Offres et méthode", family: "strategie", only: ["studio"], sections: [
    ex(s("Services", "text", "Chaque service en une phrase : pour qui, quel résultat, sur quel devis ou tarif."),
      "Inventaire sur place : un agent à Abidjan photographie et étiquette les biens d'un gestionnaire de logements. Sur devis."),
    ex(s("Étapes de travail", "image", "La méthode en 3 à 5 étapes, du premier contact à la livraison, avec ce que le client doit faire à chacune."),
      "Photographier l'objet, recevoir son numéro, coller l'étiquette QR, lui donner une place."),
    ex(o("Livrables types", "text", "Ce que le client reçoit, à quelle étape et sous quel format."),
      "Une fiche par objet, une planche A4 d'étiquettes QR, l'export de l'inventaire."),
  ] },

  { title: "Logo", family: "visuel", sections: [
    ex(s("Logo principal", "image", "La version de référence, en SVG et PNG, avec ce qu'elle représente et la façon de l'écrire."),
      "Logotype : le monogramme, un S stylisé, à gauche du nom SCOPTIVA. Fichiers SVG et PNG."),
    ex(s("Versions", "image", "Chaque version avec son fond et son usage : couleur, blanc, noir, symbole seul."),
      "Bleu #1E3A8A sur fond clair, blanc sur bleu ou bleu nuit, noir pour l'impression en une couleur."),
    ex(s("Zone de protection", "image", "L'espace vide autour du logo, l'unité qui le mesure et les tailles minimales à l'écran et en impression."),
      "3 traits libres de chaque côté. Minimum : monogramme 16 px ou 5 mm, logotype 24 px ou 8 mm."),
    ex(s("Usages interdits", "dodont", "Montrez chaque erreur à côté du bon usage : déformer, recolorer, incliner, ombrer."),
      "À faire : logotype blanc sur aplat bleu. À éviter : logotype bleu sur photo sombre."),
  ] },
  { title: "Couleurs", family: "visuel", sections: [
    ex(s("Palette principale", "colors_pro", "Les couleurs qui font reconnaître la marque, chacune avec son rôle et son code HEX."),
      "Bleu #1E3A8A pour la marque et l'action, bleu nuit #172554 pour le mode nuit, jaune #F1C40F en accent."),
    ex(s("Couleurs secondaires", "colors_pro", "Les couleurs d'appui et d'état, leur proportion et ce qu'elles signalent."),
      "Vert #166534 : en ordre. Jaune : à compléter. Orange #D35400 : abîmé. Rouge #C0392B : manquant. Toujours avec un mot."),
    ex(s("Dégradés", "image", "Les dégradés autorisés avec leurs codes, ou la mention qu'il n'y en a pas."),
      "Aucun dégradé. À faire : aplat #1E3A8A. À éviter : halo ou quadrillage derrière un titre."),
    ex(s("Applications couleur", "image", "Des combinaisons autorisées : fond, texte, accent."),
      "Affiche : fond bleu, texte blanc, un accent jaune."),
    ex(o("Conversions CMJN et Pantone", "text", "Pour chaque couleur : HEX, RVB, CMJN et Pantone s'il est défini. Demandez une épreuve avant un tirage."),
      "Bleu : HEX #1E3A8A, RVB 30 58 138, CMJN 96 82 0 11."),
    ex(o("Contrastes et accessibilité", "accessibility", "Les paires texte et fond autorisées, avec leur ratio : 4,5:1 au minimum pour un texte."),
      "Texte #16181A sur fond clair : 16,3:1. Blanc sur bleu : 10,4:1."),
    ex(o("Mode clair et mode sombre", "colors_pro", "La couleur équivalente dans chaque mode, rôle par rôle."),
      "Fond clair #F4F5F6 avec texte #16181A. En mode nuit, fond bleu nuit #172554 et logo blanc."),
  ] },
  { title: "Typographie", family: "visuel", sections: [
    ex(s("Police primaire", "typography", "La police des titres : graisses autorisées, licence et styles à éviter."),
      "Figtree, graisses 400, 500, 600 et 700. Licence OFL, libre pour un usage commercial. Pas d'italique."),
    ex(s("Police secondaire", "typography", "La police du texte courant, ou celle réservée à un usage précis : dites lequel."),
      "IBM Plex Mono 500, réservée aux numéros d'inventaire. Jamais pour un titre, un prix ou une date."),
    ex(s("Hiérarchie", "text", "Pour chaque niveau : taille, graisse, interligne et usage. 12 px au minimum."),
      "Titre de page : 22 px, 600, interligne 1,15. Corps : 15 px, 400, interligne 1,45."),
    ex(o("Réglages avancés", "text", "Approche, chiffres tabulaires, capitales : ce qu'il faut régler et où."),
      "Approche de -2 % dans les grands titres. Chiffres tabulaires pour les montants et les compteurs."),
    ex(o("Polices de secours", "text", "La police à utiliser quand celle de la marque manque, et dans quels cas."),
      "Arial, pour les e-mails et la bureautique quand Figtree est indisponible."),
  ] },
  { title: "Iconographie", family: "visuel", sections: [
    ex(s("Style d'icônes", "icon_library", "Trait ou plein, épaisseur, angles, bibliothèque d'origine : importez les icônes et dites ce qui est exclu."),
      "Lucide, au trait : 2 px sur une grille de 24, bouts arrondis, une couleur. Ni cadenas, ni coffre-fort, ni emoji."),
    ex(s("Grille", "icon_library", "La grille de construction, les tailles d'usage et la zone tactile."),
      "Grille de 24 avec 2 unités de marge. 16 px dans un bouton, 20 px en navigation. Zone tactile de 44 px."),
  ] },
  { title: "Photographie", family: "visuel", sections: [
    ex(s("Direction artistique", "image", "Lumière, sujets, registres d'image et rôle de chacun, avec quelques références. Dites ce qui est exclu."),
      "Le réel documente (lumière naturelle), l'objet sculptural fait campagne, le mock-up montre le produit. Ni filtre, ni photo de banque générique."),
    ex(s("Cadrage", "dodont", "Format, place du sujet, angle, distance, lumière et fond : à faire et à éviter."),
      "À faire : carré 1:1, objet entier à environ 80 % du cadre, trois quarts, fond dégagé. À éviter : objet coupé, contre-jour, flash direct."),
  ] },
  { title: "Mise en page", family: "visuel", sections: [
    ex(s("Grille de mise en page", "image", "Colonnes, largeur maximale et alignements par format, du téléphone à l'ordinateur."),
      "Mobile : contenu de 560 px au maximum. Ordinateur : 1 120 px, barre latérale de 256 px à partir de 1 024 px. Alignement à gauche."),
    ex(s("Marges", "spacing", "L'échelle d'espacement, les marges par format et les écarts entre les groupes."),
      "Échelle 4, 8, 12, 16, 20, 24, 32, 40, 56. Marges : 16 px sur mobile, 24 sur tablette, 40 sur ordinateur."),
  ] },
  { title: "Design system", family: "visuel", only: ["saas"], sections: [
    ex(s("Composants et états", "image", "Boutons, champs et cartes : repos, survol, actif, erreur, inactif."),
      "Boutons en pilule, 44 px de haut au minimum, un seul plein par écran. Champs de 52 px, rayon 12 px, texte de 16 px. Cartes et listes : rayon 16 px."),
    ex(s("Jetons de design", "tokens", "Couleurs, espacements, rayons et ombres, avec leur nom dans le code."), TOKENS_EXAMPLE),
    ex(s("Grille d'écran", "image", "Colonnes et points de rupture, du téléphone à l'ordinateur."),
      "Site : largeur utile de 1 024 px, une colonne sur mobile, jusqu'à trois sur ordinateur."),
    ex(o("Accessibilité des composants", "dodont", "Focus visible, taille des cibles, libellés pour lecteur d'écran."),
      "À faire : focus visible, cibles de 44 px, contraste de 4,5:1, libellé sur chaque bouton à icône. À éviter : une information donnée par la seule couleur."),
  ] },
  { title: "Fichiers et licences", family: "visuel", sections: [
    ex(s("Formats de fichiers", "file", "Quel fichier pour quel usage : SVG, EPS, PDF, PNG."),
      "Logotype en bleu, blanc et noir, en SVG et PNG. Bleu : version par défaut, sur fond clair. Blanc : sur bleu ou bleu nuit. Noir : impression en une couleur."),
    ex(s("Licences de polices", "text", "Licence web et bureau, nombre de postes, où l'acheter."),
      "Figtree et IBM Plex Mono : licence OFL, libre pour un usage commercial. Fichiers hébergés dans le projet. Secours en e-mail et bureautique : Arial."),
    ex(o("Droits d'usage des images", "text", "Durée, territoires et crédits à mentionner."),
      "Pour chaque image : auteur, durée, territoires et crédit à mentionner. Exemple : « Photo : Scoptiva. Usage sans limite de durée, tous territoires. »"),
  ] },

  { title: "Motion design", family: "medias", sections: [
    ex(s("Principes d'animation", "video", "Ce que le mouvement exprime, avec un exemple."),
      "Le mouvement guide, il ne décore pas. Seule animation de marque : le tracé du monogramme à l'écran de démarrage, sans halo. Les animations sont coupées sur demande."),
    ex(s("Courbes et durées", "tokens", "Les courbes d'animation et les durées en millisecondes."), MOTION_EXAMPLE),
    ex(o("Transitions", "video", "Le passage d'un écran ou d'un plan à l'autre."),
      "Entre deux écrans : un fondu court de 150 ms. Les feuilles montent du bas en 250 ms. Aucun effet décoratif."),
    ex(o("Chargement", "video", "L'animation d'attente et sa durée avant affichage."),
      "Rien avant 300 ms d'attente. Au-delà, un indicateur discret avec un libellé qui dit ce qui se passe."),
  ] },
  { title: "Identité sonore", family: "medias", sections: [
    ex(s("Signature sonore", "audio", "Le jingle, sa durée et les moments où il s'emploie."),
      "Deux notes montantes, 1,5 seconde au plus. Jouée au début d'une vidéo de marque et à la fin d'un spot. Jamais en boucle, jamais dans l'application."),
    ex(o("Sons d'interface", "audio", "Succès, erreur, scan : un fichier par son."),
      "Scan réussi : un bip bref. Objet enregistré : un son doux. Erreur : aucun son, le message suffit. Tous les sons sont coupés si le téléphone est en silencieux."),
    ex(o("Musique d'ambiance", "text", "Style, tempo et lieux de diffusion."),
      "Instrumentale et calme, 80 à 100 battements par minute, sans paroles. Pour les vidéos de démonstration et les stands, à volume bas."),
  ] },
  { title: "Illustrations et matières", family: "medias", sections: [
    ex(s("Style d'illustration", "illustrations", "Trait, couleurs et sujets, avec des exemples."),
      "Des objets sculpturaux du quotidien, posés sur socle, avec une étiquette jaune. Un seul objet principal et un grand vide autour. Aucun motif régional utilisé comme décor."),
    ex(o("Textures et matières", "image", "Matières, finitions et rendus de la marque."),
      "Vinyle bleu clair, bois et chrome. Aplats francs, sans texture ni dégradé : la lumière et le volume viennent des objets."),
    ex(o("Rendus 3D", "image", "Lumière, matériaux et angles de vue."),
      "Objet entier et centré, environ 80 % du cadre, sur fond bleu uni. Socle et ombre naturelle. Aucune icône remplacée par un objet en volume."),
  ] },

  { title: "Vidéo", family: "medias", sections: [
    ex(s("Tournage et cadrage", "dodont", "Plans, lumière et son : ce qu'on recherche, ce qu'on évite."),
      "À faire : lumière du jour ou plafonnier, objet entier à environ 80 % du cadre, angle de trois quarts. À éviter : flash direct, filtre, vignettage, mise en scène luxueuse, écran inventé."),
    ex(s("Habillage et titres", "image", "Ouverture, bandeaux de nom, titres et écran de fin."),
      "Ouverture : logotype blanc sur fond bleu. Titres en Figtree 600. Écran de fin : signature « Chaque objet à sa place. » et une seule action."),
    ex(s("Sous-titres", "text", "Police, taille, position et contraste, lisibles sur téléphone."),
      "Figtree 500, blanc sur bandeau bleu nuit, deux lignes au plus, au-dessus du quart inférieur de l'écran. La vidéo se comprend sans le son."),
    ex(s("Miniatures", "image", "Le gabarit de l'image d'aperçu et la longueur du titre."),
      "Format 16:9, fond bleu, un objet sculptural, titre de six mots au plus en blanc, un seul accent jaune."),
  ] },

  { title: "Pochettes et sorties", family: "medias", only: ["culture"], sections: [
    ex(s("Pochettes", "image", "Album, single, projet : la composition commune et ce qui varie."),
      "Carré 1:1. Fond bleu uni, un seul objet sculptural centré sur socle, titre en Figtree 700 blanc en haut. Ce qui varie : l'objet et le titre. Ce qui ne bouge pas : le fond, la place du titre et le monogramme."),
    ex(s("Formats des plateformes", "text", "Dimensions et contraintes de chaque plateforme d'écoute et de vidéo."),
      "Pochette : 3000 × 3000 px, JPG ou PNG. Miniature vidéo : 1280 × 720 px. Story et vertical : 1080 × 1920 px. Vérifier les règles de chaque plateforme avant envoi."),
    ex(o("Calendrier visuel de sortie", "text", "Annonce, précommande, sortie, clip : un visuel par temps fort."),
      "J-21 : annonce, objet partiellement visible. J-14 : précommande. Jour J : pochette complète. J+7 : clip ou coulisses."),
  ] },

  { title: "Fiches de store", family: "terrain", only: ["saas"], sections: [
    s("Icône et captures", "image", "L'icône, puis les captures dans l'ordre, une idée par écran."),
    s("Textes de la fiche", "text", "Nom, sous-titre et description, par langue."),
  ] },
  { title: "Emails et notifications", family: "terrain", only: ["saas"], sections: [
    s("Gabarit d'email", "image", "En-tête, bouton, pied de page et version téléphone."),
    s("Objets et messages types", "dodont", "Bienvenue, confirmation, relance : une bonne formulation, une à éviter."),
    o("Notifications push", "text", "Longueur, ton et fréquence maximale."),
  ] },
  { title: "Études de cas", family: "terrain", only: ["studio"], sections: [
    s("Structure d'une étude de cas", "text", "Contexte, défi, approche, résultat, témoignage."),
    s("Mise en scène des projets", "image", "Maquettes, cadrages et fonds pour présenter une réalisation."),
    o("Accord et crédits du client", "text", "Ce que le client a autorisé, et qui citer."),
  ] },
  { title: "Propositions commerciales", family: "terrain", only: ["studio"], sections: [
    s("Modèle de proposition", "file", "Le fichier type : besoin, réponse, planning, prix."),
    s("Présentation de l'agence", "file", "Les quelques pages communes à toutes les propositions."),
    o("Relances", "text", "Quand relancer, et avec quels mots."),
  ] },
  { title: "Scène et merchandising", family: "terrain", only: ["culture"], sections: [
    s("Affiches et tournée", "image", "L'affiche type, la liste des dates et les logos partenaires."),
    s("Produits dérivés", "image", "Vêtements et objets : placements, tailles et couleurs autorisés."),
    o("Scénographie", "image", "Décor, écrans et lumière."),
  ] },
  { title: "Sites et sécurité", family: "terrain", only: ["industrie"], sections: [
    s("Signalétique de site", "image", "Entrées, zones, circulation et stationnement."),
    s("Tenues et équipements", "image", "Marquage des casques, gilets et vêtements de travail."),
    o("Affichage de sécurité", "dodont", "Les pictogrammes normalisés priment : ce que la marque ne modifie jamais."),
  ] },
  { title: "Fiches techniques", family: "terrain", only: ["industrie"], sections: [
    s("Fiche produit", "file", "Le modèle : photo, caractéristiques, références."),
    s("Catalogue", "file", "La couverture, les gammes et les codes couleur."),
    o("Normes et certifications", "text", "Les labels détenus et leurs règles d'affichage."),
  ] },
  { title: "Publicité et affichage", family: "terrain", sections: [
    s("Gabarits d'annonces", "image", "Presse et web : place du logo, du message et de l'appel à l'action."),
    s("Affiches et panneaux", "image", "Formats d'affichage, taille des textes et distance de lecture."),
    s("Écrans numériques", "image", "Formats animés ou fixes, durée et lisibilité sans le son."),
    s("Signature de fin", "image", "Logo, baseline et contacts qui closent chaque annonce."),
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
  { title: "Usage de l'IA", family: "gouvernance", sections: [
    s("Usages autorisés et interdits", "dodont", "Ce que l'IA peut produire pour la marque, et ce qu'elle ne produit jamais."),
    s("Consignes prêtes à copier", "text", "Des consignes types qui reprennent le ton, les couleurs et les interdits."),
    s("Images de référence", "image", "Les visuels à fournir à l'outil pour rester dans le style de la marque."),
    s("Relecture humaine", "text", "Qui vérifie, quoi contrôler et avant quelle diffusion."),
  ] },
  { title: "Protocole et partenaires", family: "gouvernance", only: ["institution"], sections: [
    s("Ordre des logos officiels", "image", "Emblèmes, tutelles et partenaires : ordre, taille, espacement."),
    s("Mentions des bailleurs", "text", "La phrase exigée par chaque bailleur et où la placer."),
    o("Emblèmes et drapeaux", "dodont", "Les usages autorisés des symboles nationaux."),
  ] },
  { title: "Documents officiels", family: "gouvernance", only: ["institution"], sections: [
    s("Rapports", "file", "La couverture, le sommaire et les tableaux types."),
    s("Communiqués", "file", "Le modèle, l'ordre des informations et le contact presse."),
    o("Langues d'usage", "text", "Langues de publication et règles de traduction."),
  ] },
  { title: "Kit presse et crédits", family: "gouvernance", only: ["culture"], sections: [
    s("Biographie officielle", "text", "Une version courte et une version longue, datées."),
    s("Photos officielles", "image", "Les portraits à utiliser, avec leur crédit."),
    o("Crédits obligatoires", "text", "Auteurs, producteurs, label : l'ordre et la formulation."),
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
    chapters: ["Design system", "Textes d'interface", "Fiches de store", "Emails et notifications", "Motion design", "Règles de nommage", "Cibles", "Illustrations et matières"], skip: ["Papeterie"],
    sections: ["Contrastes et accessibilité", "Mode clair et mode sombre", "Composants d'interface", "États vides et confirmations", "Réglages avancés", "Chargement"] },
  { id: "studio", name: "Studio et agence", examples: "Design, conseil, architecture",
    chapters: ["Offres et méthode", "Études de cas", "Propositions commerciales", "Fichiers et licences", "Motion design", "Règles de nommage", "Cibles"],
    sections: ["Histoire et origine", "Présentations", "Signature email", "Devis et factures", "Campagnes"] },
  { id: "commerce", name: "Commerce et restauration", examples: "Boutique, restaurant, e-commerce",
    chapters: ["Points de vente", "Produit et packaging", "Cibles", "Identité sonore"],
    sections: ["Promesse et baseline", "Photo de profil et couverture", "Badges et tenues", "Musique d'ambiance"] },
  { id: "distribution", name: "Grande distribution", examples: "Enseigne, franchise, réseau",
    chapters: ["Points de vente", "Architecture de marque", "Produit et packaging", "Identité sonore", "Règles de nommage"],
    sections: ["Rayons et balisage", "Hiérarchie des offres", "Véhicules", "Badges et tenues", "Conversions CMJN et Pantone", "Campagnes", "Réglages avancés"] },
  { id: "industrie", name: "Industrie", examples: "Usine, énergie, logistique, BTP",
    chapters: ["Fiches techniques", "Sites et sécurité", "Fichiers et licences", "Produit et packaging", "Architecture de marque", "Règles de nommage"], skip: ["Réseaux sociaux"],
    sections: ["Conversions CMJN et Pantone", "Véhicules", "Badges et tenues", "Stands et événements", "Devis et factures", "Hiérarchie des offres"] },
  { id: "institution", name: "Institution et ONG", examples: "Ministère, collectivité, école, association",
    chapters: ["Protocole et partenaires", "Documents officiels", "Gouvernance", "Ressources et contact", "Architecture de marque", "Cibles"],
    sections: ["Histoire et origine", "Contrastes et accessibilité", "Présentations", "Signature email", "Versions et mises à jour", "Vocabulaire", "Stands et événements"] },
  { id: "culture", name: "Culture et médias", examples: "Artiste, label, média, événement",
    chapters: ["Pochettes et sorties", "Kit presse et crédits", "Scène et merchandising", "Motion design", "Identité sonore", "Illustrations et matières", "Fichiers et licences"], skip: ["Papeterie"],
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
