import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const PrivacyPage = () => {
  usePageMeta({ title: "Confidentialité · BrandID", description: "Politique de confidentialité de BrandID.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-page">
      <PublicNavbar />
      <section className="titan-container pt-8 md:pt-12 mb-16">
        <div className="titan-card max-w-3xl mx-auto">
          <span className="titan-eyebrow">Documentation légale</span>
          <h1 className="titan-h1 mt-3 mb-3">Politique de Confidentialité</h1>
          <p className="titan-lead mb-10">Version du 1er janvier 2027</p>

          <div className="text-body text-ink/85 leading-[1.7] space-y-10">
            <LegalSection title="En bref">
              <List items={[
                "Nous collectons ce qu'il faut pour faire fonctionner BrandID, rien pour la publicité.",
                "Nous ne vendons pas vos données.",
                "Vos données sont hébergées en Europe, donc hors de Côte d'Ivoire et de l'espace CEDEAO.",
                <>Pour consulter, corriger ou effacer vos données, écrivez à <Mail />.</>,
              ]} />
            </LegalSection>

            <LegalSection title="1. Qui est responsable de vos données">
              <p><strong>GSS</strong>, qui édite BrandID. Contact : <Mail />. L'identité complète du responsable vous est communiquée sur demande à cette adresse.</p>
              <p>Quand une agence dépose dans un brand book des données sur d'autres personnes, ou invite un client à relire, c'est elle qui décide de cet usage. Nous traitons alors ces données pour son compte.</p>
              <p>Cette politique applique la loi ivoirienne n° 2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel.</p>
            </LegalSection>

            <LegalSection title="2. Les données que nous traitons, et pourquoi">
              <h3 className="font-semibold text-ink">Vous avez un compte</h3>
              <List items={[
                "Nom ou nom d'agence, email et mot de passe chiffré de façon irréversible : créer et protéger votre compte.",
                "Si vous choisissez « Continuer avec Google » : le nom, l'email et la photo de profil transmis par Google.",
                "Vos marques, textes, fichiers, commentaires et l'historique des modifications : fournir le service.",
                "Votre licence de publication : ouvrir et suivre vos droits.",
                "Si vous payez une licence : montant, date, référence et, pour une facture, le nom à facturer et le pays : encaisser et tenir la comptabilité.",
              ]} />
              <h3 className="pt-2 font-semibold text-ink">Vous relisez un brand book à la demande d'une agence</h3>
              <List items={[
                "Votre nom et votre email, saisis par l'agence : créer votre lien personnel et vous identifier auprès d'elle.",
                "Vos commentaires et vos validations, avec leur date : les transmettre à l'agence. Elle seule y a accès, avec notre équipe lorsque l'assistance l'exige.",
              ]} />
              <h3 className="pt-2 font-semibold text-ink">Vous consultez un brand book publié</h3>
              <List items={[
                "Aucun compte ni aucun nom ne vous est demandé, et votre lecture n'est pas suivie section par section.",
                "Si le brand book a un mot de passe : une empreinte de votre adresse IP, pour limiter les essais frauduleux.",
              ]} />
              <h3 className="pt-2 font-semibold text-ink">Toute visite du site</h3>
              <List items={[
                "Notre hébergeur produit des statistiques de trafic, par exemple le nombre de requêtes et les pays d'origine.",
                "Il traite aussi les données techniques nécessaires à l'affichage et à la sécurité, dont l'adresse IP.",
              ]} />
              <p>Le nom et l'email sont indispensables pour ouvrir un compte ou envoyer une revue. Le reste dépend de ce que vous déposez. N'ajoutez pas de données sensibles (santé, opinions, origine) dans un brand book.</p>
            </LegalSection>

            <LegalSection title="3. Qui y a accès">
              <List items={[
                "Vous, et les personnes à qui vous envoyez un lien.",
                "L'équipe de GSS, seulement pour l'assistance, la sécurité et la gestion des accès.",
                <><strong>Cloudflare</strong> : hébergement et protection de l'application web.</>,
                <><strong>Supabase</strong> : base de données, fichiers et connexion, avec ses propres prestataires techniques.</>,
                <><strong>Resend</strong> : envoi des emails de connexion, de licence et de réponses des clients. Resend reçoit votre email, le nom de la marque et, selon le message, le nom du relecteur, le titre des sections concernées, le montant et la référence du paiement.</>,
                <><strong>Google</strong> : si vous vous connectez avec Google, ou si un brand book affiche une police Google Fonts ou une vidéo YouTube.</>,
                <><strong>Vimeo</strong> : si un brand book contient une vidéo Vimeo.</>,
                <><strong>Zoho</strong> : factures des licences réglées sur facture.</>,
                <><strong>Jèko</strong>, avec l'établissement de paiement <strong>Julaya</strong> : paiement en ligne par mobile money, à son ouverture.</>,
                "Les autorités, lorsque la loi nous y oblige.",
              ]} />
              <p>Google et Vimeo reçoivent alors votre adresse IP et appliquent leurs propres règles.</p>
            </LegalSection>

            <LegalSection title="4. Où elles sont hébergées">
              <p>La base de données et les fichiers sont hébergés en Europe. Certains prestataires cités ci-dessus peuvent traiter des données dans d'autres pays, dont les États-Unis. Il s'agit d'un transfert hors de l'espace CEDEAO au sens de la loi n° 2013-450.</p>
            </LegalSection>

            <LegalSection title="5. Combien de temps nous les gardons">
              <List items={[
                "Compte, marques et fichiers : jusqu'à leur suppression. Vous pouvez supprimer votre compte depuis les réglages : nous effaçons tout 30 jours après, sauf si vous vous reconnectez entre-temps. Les traces de paiement sont conservées pour la comptabilité.",
                "Nom et email d'un relecteur : effacés 12 mois après la fin de son lien. Ses commentaires restent dans le brand book, sans son nom.",
                "Empreintes d'adresse IP et journaux de sécurité de la revue : 30 jours.",
                "Journal d'envoi des emails : 12 mois.",
                "Factures et pièces comptables : la durée imposée par la loi.",
              ]} />
              <p>Une donnée effacée peut subsister quelque temps dans les sauvegardes de notre hébergeur, jusqu'à leur renouvellement.</p>
            </LegalSection>

            <LegalSection title="6. Comment nous les protégeons">
              <List items={[
                "Échanges chiffrés (HTTPS) et mots de passe jamais conservés en clair.",
                "Chaque agence n'accède qu'à ses propres marques. Cette séparation est contrôlée dans la base de données et testée automatiquement.",
                "Les liens de revue sont personnels, valables 30 jours et désactivables à tout moment.",
              ]} />
              <p><strong>À savoir :</strong> toute personne qui possède l'adresse exacte d'un fichier déposé dans BrandID peut l'ouvrir, même si le brand book est protégé par un mot de passe. N'y déposez pas de document confidentiel.</p>
            </LegalSection>

            <LegalSection title="7. Vos droits">
              <p>Vous pouvez demander à :</p>
              <List items={[
                "savoir si nous traitons vos données, et en recevoir une copie ;",
                "les faire corriger, compléter ou effacer ;",
                "vous opposer à un traitement pour un motif légitime ;",
                "les récupérer dans un format électronique courant.",
              ]} />
              <p>Écrivez à <Mail />. Nous pourrons vous demander de confirmer votre identité, et nous répondons sous 30 jours. Si vous avez relu un brand book, vous pouvez aussi vous adresser à l'agence qui vous a invité.</p>
              <p>En cas de désaccord, vous pouvez saisir l'Autorité de protection des données à caractère personnel de Côte d'Ivoire, l'ARTCI.</p>
            </LegalSection>

            <LegalSection title="8. Cookies et mémoire du navigateur">
              <p>BrandID enregistre dans votre navigateur ce qui est nécessaire à son fonctionnement : votre session de connexion, la langue, le thème d'affichage, les messages déjà lus et l'accès à un brand book protégé. Aucun cookie publicitaire. Le détail figure sur la page <a href="/cookies" className="text-brand-ink hover:underline">Cookies</a>.</p>
            </LegalSection>

            <LegalSection title="9. Changements">
              <p>Si cette politique change de façon importante, nous prévenons les titulaires d'un compte avant son application. La date de la version figure en haut de cette page.</p>
            </LegalSection>
          </div>

          <div className="bg-inset rounded-2xl p-6 mt-12">
            <h3 className="text-base font-bold text-ink mb-2">Des questions sur vos données ?</h3>
            <a href="mailto:legal@brandid.online" className="text-brand-ink font-semibold text-sm flex items-center gap-2 hover:gap-4 transition-all">
              Contactez-nous →
            </a>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

const Mail = () => (
  <a href="mailto:legal@brandid.online" className="text-brand-ink hover:underline">legal@brandid.online</a>
);

const List = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="list-disc space-y-2 pl-5">
    {items.map((item, i) => <li key={i}>{item}</li>)}
  </ul>
);

const LegalSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h2 className="font-bold text-lg tracking-[-0.02em] text-ink mt-10 mb-4">{title}</h2>
    <div className="space-y-3 text-sm text-ink-soft leading-relaxed">{children}</div>
  </div>
);

export default PrivacyPage;
