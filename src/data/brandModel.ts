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
      "Inventaire sur place : un agent photographie et étiquette les biens d'un gestionnaire de logements. Dès 150 000 F CFA par inventaire."),
    ex(s("Étapes de travail", "image", "La méthode en 3 à 5 étapes, du premier contact à la livraison, avec ce que le client doit faire à chacune."),
      "Contact : vous décrivez les lieux et les biens. Devis : vous le validez. Inventaire sur place : vous ouvrez l'accès, l'agent photographie et étiquette. Remise : vous relisez l'inventaire et signalez les manques."),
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
    ex(s("Icône et captures", "image", "L'icône, puis les captures dans l'ordre, une idée par écran."),
      "Icône : le monogramme seul. Captures dans l'ordre : photographier un objet, coller son étiquette QR, le retrouver par son nom, partager avec un proche. Écrans réels uniquement, une phrase par capture."),
    ex(s("Textes de la fiche", "text", "Nom, sous-titre et description, par langue."),
      "Français. Nom : « Scoptiva ». Sous-titre : « Chaque objet à sa place. ». Description : « Scoptiva est une application d'inventaire de mobilier et d'équipements. Vous photographiez un objet : il reçoit un numéro, une étiquette QR et une place. »"),
  ] },
  { title: "Emails et notifications", family: "terrain", only: ["saas"], sections: [
    ex(s("Gabarit d'email", "image", "En-tête, bouton, pied de page et version téléphone."),
      "En-tête : logotype. Corps : trois phrases courtes et un seul bouton bleu en pilule. Pied : « Scoptiva. Chaque objet à sa place. » et l'adresse de contact. Une colonne sur téléphone."),
    ex(s("Objets et messages types", "dodont", "Bienvenue, confirmation, relance : une bonne formulation, une à éviter."),
      "À faire : « Confirmez votre adresse e-mail ». À éviter : « Oups ! Une dernière petite étape… »"),
    ex(o("Notifications push", "text", "Longueur, ton et fréquence maximale."),
      "Une phrase, un fait, une action : « Objet hors zone attribuée. Attendu dans le salon. » Pas d'emoji. Jamais de relance publicitaire."),
  ] },
  { title: "Études de cas", family: "terrain", only: ["studio"], sections: [
    ex(s("Structure d'une étude de cas", "text", "Contexte, défi, approche, résultat, témoignage."),
      "Cas fictif. Contexte : trois logements, aucune liste à jour. Défi : savoir ce qui se trouve où. Approche : une pièce, puis la suivante. Résultat : à mesurer avant de l'écrire. Témoignage : à recueillir, jamais composé."),
    ex(s("Mise en scène des projets", "image", "Maquettes, cadrages et fonds pour présenter une réalisation."),
      "Capture réelle de l'application sur téléphone, fond clair, un objet du quotidien à côté. Aucun écran inventé ni retouché."),
    ex(o("Accord et crédits du client", "text", "Ce que le client a autorisé, et qui citer."),
      "Ne publier qu'avec un accord écrit : nom du client, visuels autorisés, durée. Créditer la personne citée avec sa fonction."),
  ] },
  { title: "Propositions commerciales", family: "terrain", only: ["studio"], sections: [
    ex(s("Modèle de proposition", "file", "Le fichier type : besoin, réponse, planning, prix."),
      "Proposition en quatre parties : votre besoin, notre réponse, le planning, le prix en F CFA. Une page par partie."),
    ex(s("Présentation de l'agence", "file", "Les quelques pages communes à toutes les propositions."),
      "Trois pages communes : qui nous sommes, comment nous travaillons, des réalisations autorisées par les clients. Aucun chiffre non vérifié."),
    ex(o("Relances", "text", "Quand relancer, et avec quels mots."),
      "Une semaine après l'envoi : « Bonjour, avez-vous pu lire la proposition ? Je peux répondre à vos questions cette semaine. »"),
  ] },
  { title: "Scène et merchandising", family: "terrain", only: ["culture"], sections: [
    ex(s("Affiches et tournée", "image", "L'affiche type, la liste des dates et les logos partenaires."),
      "Affiche : fond bleu, un objet sculptural, titre en haut, dates en liste, logos partenaires alignés en bas sur une même hauteur."),
    ex(s("Produits dérivés", "image", "Vêtements et objets : placements, tailles et couleurs autorisés."),
      "Sac en toile écrue avec la signature bleue, badge en pastille blanche de 32 mm, stylo au monogramme. Une ou deux couleurs. Aucune gamme de mode."),
    ex(o("Scénographie", "image", "Décor, écrans et lumière."),
      "Aplat bleu en fond, un seul objet sculptural sur socle éclairé, écran avec captures réelles. Pas de halo ni d'effet décoratif."),
  ] },
  { title: "Sites et sécurité", family: "terrain", only: ["industrie"], sections: [
    ex(s("Signalétique de site", "image", "Entrées, zones, circulation et stationnement."),
      "Entrée : panneau de 80 × 60 cm avec le logotype et le nom du site. Zones : 40 × 30 cm, le nom de la zone en grand. Circulation et stationnement : flèches blanches sur fond bleu, posées à la même hauteur."),
    ex(s("Tenues et équipements", "image", "Marquage des casques, gilets et vêtements de travail."),
      "Monogramme seul, en une couleur, sur la poitrine ou le côté du casque. Ne jamais couvrir les bandes réfléchissantes ni les mentions de sécurité."),
    ex(o("Affichage de sécurité", "dodont", "Les pictogrammes normalisés priment : ce que la marque ne modifie jamais."),
      "À faire : pictogramme normalisé intact, logo à distance, en bas du panneau. À éviter : recolorer un pictogramme aux couleurs de la marque."),
  ] },
  { title: "Fiches techniques", family: "terrain", only: ["industrie"], sections: [
    ex(s("Fiche produit", "file", "Le modèle : photo, caractéristiques, références."),
      "Étiquette d'objet : format, matière, pose et exemple « RHK-2026-0007 ». Une photo, puis les caractéristiques, puis les références."),
    ex(s("Catalogue", "file", "La couverture, les gammes et les codes couleur."),
      "Couverture bleue et logotype blanc. Une gamme par double page : étiquettes d'objet, repères de pièce, rangement."),
    ex(o("Normes et certifications", "text", "Les labels détenus et leurs règles d'affichage."),
      "N'afficher que les labels réellement détenus, avec leur numéro et leur date de validité. Aucun label revendiqué dans cet exemple."),
  ] },
  { title: "Publicité et affichage", family: "terrain", sections: [
    ex(s("Gabarits d'annonces", "image", "Presse et web : place du logo, du message et de l'appel à l'action."),
      "Surtitre, titre de 7 mots au plus, texte de 20 mots au plus, logotype en bas à gauche, un seul appel à l'action : « Commencer gratuitement »."),
    ex(s("Affiches et panneaux", "image", "Formats d'affichage, taille des textes et distance de lecture."),
      "Titre de 7 mots au plus, lisible à 5 m. Un seul objet, un grand vide autour, logotype en bas à gauche."),
    ex(s("Écrans numériques", "image", "Formats animés ou fixes, durée et lisibilité sans le son."),
      "Une idée par écran, 15 mots au plus, lisible sans le son. Séries de 3 à 5 écrans terminées par un appel à l'action."),
    ex(s("Signature de fin", "image", "Logo, baseline et contacts qui closent chaque annonce."),
      "Logotype, « Chaque objet à sa place. », puis scoptiva.site."),
  ] },
  { title: "Produit et packaging", family: "terrain", sections: [
    ex(s("Gabarits d'emballage", "image", "Les faces, l'emplacement du logo et des informations."),
      "Pochette de démarrage : face avant avec logotype et « Votre première pièce », dos avec contact et mentions, fond bleu ou écru."),
    ex(s("Étiquettes et mentions", "text", "Mentions obligatoires, code-barres, langues."),
      "Numéro écrit en entier, QR code noir sur blanc avec sa marge, mentions obligatoires au dos, en français."),
    ex(o("Finitions", "image", "Vernis, dorure, papier : ce qui est autorisé."),
      "Mat, une ou deux couleurs, matières durables. Ni dorure ni vernis brillant sur une étiquette à scanner."),
  ] },
  { title: "Points de vente", family: "terrain", sections: [
    ex(s("Façade et enseigne", "image", "Enseigne, dimensions et éclairage."),
      "Logotype blanc sur aplat bleu, sans ombre ni contour. Éclairage uniforme, sans halo."),
    ex(s("Vitrine et PLV", "image", "Vitrine, affiches et présentoirs."),
      "Une affiche, un objet sculptural sur socle, un QR code vers scoptiva.site. Grand vide autour."),
    ex(s("Prix et promotions", "dodont", "L'écriture des prix et le code visuel des promotions."),
      "À faire : « Pro : 30 000 F CFA par an, payé en une fois. Tarif prévu au lancement. » À éviter : « Prix cassé !!! seulement aujourd'hui »."),
    ex(o("Rayons et balisage", "image", "Signalétique de rayon et têtes de gondole."),
      "Nom du rayon en grand, Figtree 600, fond blanc et filet bleu. Un accent jaune pour la nouveauté seulement."),
  ] },
  { title: "Papeterie", family: "terrain", sections: [
    ex(s("Carte de visite", "image", "Recto, verso et informations obligatoires."),
      "Recto : logotype centré sur fond bleu. Verso : nom, fonction, téléphone, contact@scoptiva.site, scoptiva.site."),
    ex(s("En-tête", "image", "Papier à en-tête et enveloppe."),
      "Logotype en haut à gauche, coordonnées et « Édité par GSS, Abidjan » en pied. Enveloppe : logotype seul, en haut à gauche."),
    ex(o("Signature email", "image", "Le modèle et l'ordre des informations."),
      "Prénom et nom, fonction, « Scoptiva », téléphone, scoptiva.site. Puis la signature « Chaque objet à sa place. »"),
    ex(o("Présentations", "file", "Le modèle de présentation à télécharger."),
      "Modèle à fond clair, titres en Figtree, un objet sculptural par partie, une idée par diapositive."),
    ex(o("Devis et factures", "file", "Le modèle et l'emplacement des mentions légales."),
      "Logotype en haut à gauche, montants en F CFA, mentions légales de l'éditeur en pied de page."),
  ] },
  { title: "Digital", family: "terrain", sections: [
    ex(s("Site web", "image", "Les pages types et les règles d'en-tête et de boutons."),
      "Titre en deux temps, sous-titre, deux boutons : « Commencer gratuitement » en plein, « Voir les tarifs » en contour. Largeur utile de 1 024 px."),
    ex(s("App mobile", "image", "Icône d'application, écrans types, écran de lancement."),
      "Icône : le monogramme. Écrans types : pièce, ajout d'un objet, fiche. Au lancement, le tracé du monogramme, sans halo."),
    ex(o("Composants d'interface", "tokens", "Boutons, champs, rayons et ombres."),
      TOKENS_EXAMPLE),
  ] },
  { title: "Réseaux sociaux", family: "terrain", sections: [
    ex(s("Templates posts", "image", "Les gabarits par format et par type de message."),
      "1080 × 1350 px, marge de 80 px, titre de 7 mots au plus, logotype en bas à gauche. Alterner fond bleu et fond clair."),
    ex(s("Stories", "image", "Gabarits verticaux et zones à laisser libres."),
      "1080 × 1920 px. Laisser libres 260 px en haut et 340 px en bas. 15 mots au plus par écran, une seule action."),
    ex(o("Photo de profil et couverture", "image", "Le visuel par réseau et ses dimensions."),
      "Profil : pastille blanche au monogramme bleu. Couverture : fond bleu uni et signature, sans texte près des bords."),
  ] },
  { title: "Ton de voix", family: "terrain", sections: [
    ex(s("Personnalité", "text", "Trois adjectifs, et ce que chacun change dans une phrase."),
      "Précise : « 3 objets à compléter dans le salon ». Calme : « La photo n'est pas partie. Réessayez. » Pédagogue : « Une pièce, puis la suivante. »"),
    ex(s("À faire, à éviter", "dodont", "Une formulation juste, puis celle à éviter."),
      "À faire : « Application d'inventaire de mobilier et d'équipements ». À éviter : « Solution innovante de gestion d'actifs »."),
    ex(o("Vocabulaire", "text", "Les mots de la marque et ceux qu'elle n'emploie pas."),
      "Dire : objet, pièce, site, numéro d'inventaire, à compléter. Ne pas dire : asset, stock, local, 100 % sécurisé, révolutionnaire."),
  ] },
  { title: "Textes d'interface", family: "terrain", sections: [
    ex(s("Boutons et libellés", "dodont", "Un verbe d'action précis, le même mot partout."),
      "À faire : « Photographier un objet ». À éviter : « Démarrer l'expérience »."),
    ex(s("Messages d'erreur", "dodont", "Ce qui s'est passé, puis comment le résoudre."),
      "À faire : « La photo n'est pas partie. Vérifiez le réseau, puis réessayez. » À éviter : « Oups ! Une erreur est survenue. »"),
    ex(o("États vides et confirmations", "text", "Ce que l'on écrit quand il n'y a rien, ou quand c'est fait."),
      "Pièce vide : « Aucun objet dans cette pièce. Commencez par une photo. » Enregistrement : « Objet enregistré. Numéro RHK-2026-0042. »"),
    ex(o("Glossaire", "text", "Les termes du métier et leur définition."),
      "Objet : tout bien inventorié. Pièce : lieu précis dans un site. Site : logement, maison ou bureau. Hors zone attribuée : objet retrouvé ailleurs que sa place."),
  ] },
  { title: "Règles de nommage", family: "terrain", sections: [
    ex(s("Offres et fonctionnalités", "text", "Comment naît un nom, avec des exemples validés."),
      "Un nom courant qui dit la chose : « Étiquette », « Pièce », « Pro ». Pas de mot-valise ni d'anglais inutile."),
    ex(s("Fichiers", "text", "Le format des noms de fichiers : marque, sujet, version."),
      "marque-sujet-version : scoptiva-logotype-bleu.svg, scoptiva-logotype-blanc.png. Minuscules, tirets, sans accent ni espace."),
    ex(o("Campagnes", "text", "Le nom des campagnes et de leurs déclinaisons."),
      "Année, sujet, format : « 2026-premiere-piece-story ». Le même nom pour toutes les déclinaisons."),
  ] },
  { title: "Applications", family: "terrain", sections: [
    ex(s("Signalétique", "image", "Panneaux, plaques et fléchage."),
      "Étiquette d'objet de 25 × 25 ou 50 × 25 mm, repère de pièce de 150 × 75 mm. QR code noir sur blanc, numéro lisible sans téléphone."),
    ex(s("Goodies", "image", "Objets autorisés et marquage."),
      "Carnet à couverture bleue, stylo, sac en toile écrue, badge de 32 mm. Un objet doit servir à inventorier, ranger ou noter."),
    ex(o("Véhicules", "image", "Covering, emplacement du logo et des contacts."),
      "Logotype sur les portières, scoptiva.site à l'arrière. Aplat bleu ou blanc, aucun motif répété."),
    ex(o("Stands et événements", "image", "Stand, kakémono et scène."),
      "Kakémono à fond bleu : signature, un objet sculptural, un QR code. Logo centré ou en bas, jamais répété en motif."),
    ex(o("Badges et tenues", "image", "Badges, uniformes et équipements."),
      "Badge : prénom en grand, rôle dessous, monogramme en haut. Scoptiva ne produit pas de vêtements."),
  ] },

  { title: "Gouvernance", family: "gouvernance", sections: [
    ex(s("Rôles et validation", "text", "Qui propose, qui valide, sous quel délai."),
      "La rédaction propose, la personne responsable de la marque valide sous deux jours ouvrés. Sans réponse, rien n'est publié."),
    ex(s("Checklist avant publication", "text", "Les points à contrôler avant toute diffusion."),
      "La phrase est-elle vraie aujourd'hui ? Le vocabulaire officiel est-il respecté ? Peut-on retirer un adjectif ? Un nouvel utilisateur comprend-il sans aide ?"),
    ex(o("Versions et mises à jour", "text", "L'historique des versions et la fréquence de révision."),
      "Version 1.0 du 28 décembre 2026. Révision chaque trimestre ; chaque changement est daté et expliqué en une ligne."),
    ex(o("Questions fréquentes", "text", "Les cas limites et leur réponse."),
      "« Scoptiva retrouve-t-il un objet volé ? » Non : le QR code identifie un objet, il ne le localise pas. La fiche garde ses photos et son historique."),
  ] },
  { title: "Usage de l'IA", family: "gouvernance", sections: [
    ex(s("Usages autorisés et interdits", "dodont", "Ce que l'IA peut produire pour la marque, et ce qu'elle ne produit jamais."),
      "À faire : brouillons de textes et visuels d'ambiance, relus avant diffusion. À éviter : témoignage, chiffre, écran du produit ou QR code présenté comme scannable."),
    ex(s("Consignes prêtes à copier", "text", "Des consignes types qui reprennent le ton, les couleurs et les interdits."),
      "Écris pour Scoptiva : français, vouvoiement, une idée par phrase, 20 mots au plus, aucun emoji. N'invente aucun chiffre ni témoignage. Couleur principale : #1E3A8A."),
    ex(s("Images de référence", "image", "Les visuels à fournir à l'outil pour rester dans le style de la marque."),
      "Fournir le logotype, la palette, un objet sculptural sur socle et une capture réelle. Ne jamais faire redessiner le logo."),
    ex(s("Relecture humaine", "text", "Qui vérifie, quoi contrôler et avant quelle diffusion."),
      "Une personne nommée vérifie les faits, le vocabulaire, le logo et la représentation des personnes avant toute diffusion."),
  ] },
  { title: "Protocole et partenaires", family: "gouvernance", only: ["institution"], sections: [
    ex(s("Ordre des logos officiels", "image", "Emblèmes, tutelles et partenaires : ordre, taille, espacement."),
      "Exemple : emblème de la tutelle, puis l'institution, puis les partenaires. Même hauteur, un espace égal à la moitié de cette hauteur."),
    ex(s("Mentions des bailleurs", "text", "La phrase exigée par chaque bailleur et où la placer."),
      "« Ce document a été réalisé avec l'appui de [nom du bailleur]. » Reprendre mot pour mot la formule exigée par la convention."),
    ex(o("Emblèmes et drapeaux", "dodont", "Les usages autorisés des symboles nationaux."),
      "À faire : fichier officiel, proportions et couleurs intactes. À éviter : recadrer, recolorer ou poser un emblème sur une photo."),
  ] },
  { title: "Documents officiels", family: "gouvernance", only: ["institution"], sections: [
    ex(s("Rapports", "file", "La couverture, le sommaire et les tableaux types."),
      "Couverture, sommaire, synthèse d'une page, tableaux à en-tête bleu, sources en fin de document."),
    ex(s("Communiqués", "file", "Le modèle, l'ordre des informations et le contact presse."),
      "Titre, date et lieu, l'essentiel en deux phrases, les détails, puis le contact presse : contact@scoptiva.site."),
    ex(o("Langues d'usage", "text", "Langues de publication et règles de traduction."),
      "Français pour tout document officiel. Toute traduction est relue par une personne qui maîtrise la langue ; le nom Scoptiva ne se traduit pas."),
  ] },
  { title: "Kit presse et crédits", family: "gouvernance", only: ["culture"], sections: [
    ex(s("Biographie officielle", "text", "Une version courte et une version longue, datées."),
      "Courte : « Scoptiva est une application d'inventaire de mobilier et d'équipements, éditée par GSS à Abidjan. » Longue (décembre 2026) : « Son nom vient de trois verbes : SCanner, OPTImiser, VAloriser. Elle donne à chaque objet un numéro, une étiquette QR et une place, pour les gestionnaires de logements, les familles et les professionnels. »"),
    ex(s("Photos officielles", "image", "Les portraits à utiliser, avec leur crédit."),
      "Portraits à la lumière du jour, fond dégagé, sans filtre. Crédit sous chaque photo : « Photo : [auteur] »."),
    ex(o("Crédits obligatoires", "text", "Auteurs, producteurs, label : l'ordre et la formulation."),
      "Auteur, puis producteur, puis éditeur. Exemple : « Photo : [auteur]. Édité par GSS. »"),
  ] },
  { title: "Ressources et contact", family: "gouvernance", sections: [
    ex(s("Kit presse", "link", "Le lien vers les logos, photos et textes pour la presse."),
      "Lien vers un dossier unique : logotypes SVG et PNG, présentation courte, captures réelles."),
    ex(s("Contact marque", "text", "À qui écrire pour une question ou une autorisation."),
      "Pour toute question ou autorisation : contact@scoptiva.site. Réponse par e-mail."),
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
