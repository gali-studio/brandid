import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const CguPage = () => {
  usePageMeta({ title: "CGU · BrandID", description: "Conditions d'utilisation", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-page">
      <PublicNavbar />
      <section className="titan-container pt-8 md:pt-12 mb-16">
        <div className="titan-card max-w-3xl mx-auto">
          <span className="titan-eyebrow">Documentation légale</span>
          <h1 className="titan-h1 mt-3 mb-3">Conditions d'utilisation</h1>
          <p className="titan-lead mb-10">Version du 1er janvier 2027</p>

          <div className="text-body text-ink/85 leading-[1.7] space-y-10">
            <LegalSection title="1. Présentation du service">
              <p>BrandID est une plateforme SaaS accessible à l'adresse <strong>brandid.online</strong>, dédiée à la création et au partage de brand books numériques.</p>
              <p>L'utilisation de BrandID implique l'acceptation pleine des présentes CGU.</p>
            </LegalSection>
            <LegalSection title="2. Accès au service">
              <p>BrandID est accessible aux agences créatives, studios, indépendants et freelances souhaitant créer et partager des chartes graphiques numériques.</p>
            </LegalSection>
            <LegalSection title="3. Création de compte et responsabilités">
              <ul className="list-none space-y-2 pl-0">
                <li className="before:content-['—'] before:text-brand-ink before:mr-2">Confidentialité de vos identifiants</li>
                <li className="before:content-['—'] before:text-brand-ink before:mr-2">Toute activité réalisée depuis votre compte</li>
                <li className="before:content-['—'] before:text-brand-ink before:mr-2">Les contenus uploadés dans BrandID</li>
              </ul>
            </LegalSection>
            <LegalSection title="4. Propriété intellectuelle">
              <p>Les contenus que vous créez dans BrandID restent votre propriété exclusive. La plateforme BrandID est la propriété exclusive de son éditeur.</p>
            </LegalSection>
            <LegalSection title="5. Conditions financières">
              <p>La création d'un brand book, sa modification et sa revue par le client sont gratuites.</p>
              <p>Une licence annuelle par marque est nécessaire pour publier le brand book en un lien, permettre au client de télécharger les fichiers et imprimer le brand book sans la mention « Brouillon ». Sans licence, le client peut consulter, valider et commenter.</p>
              <p>La licence coûte 35 000 F CFA par marque et par an. Des packs sont proposés pour 5 marques (150 000 F CFA) et 15 marques (360 000 F CFA) ; au-delà, le tarif est établi sur devis. Les prix sont tout compris.</p>
              <p>À l'échéance de la licence, le lien public reste en ligne 15 jours. Sans renouvellement, il affiche ensuite une page d'expiration avec le nom de l'agence et, si elle l'a renseigné, son email de contact. Le contenu du brand book est conservé.</p>
              <p>Pendant la bêta, la licence est accordée sur invitation, sans paiement. Aucun paiement en ligne n'est proposé à ce jour. Au lancement, le paiement se fera en ligne par mobile money en Côte d'Ivoire et sur facture dans les autres pays. Les conditions de paiement et de renouvellement seront complétées ici avant l'ouverture des ventes.</p>
            </LegalSection>
            <LegalSection title="6. Suppression du compte">
              <p>Vous pouvez demander la suppression de votre compte depuis les réglages. Il est effacé 30 jours après, avec ses marques et ses fichiers, sauf si vous vous reconnectez avant. Les traces de paiement sont conservées pour la comptabilité.</p>
            </LegalSection>
            <LegalSection title="7. Limitation de responsabilité">
              <p>BrandID est fourni "en l'état". L'Éditeur ne saurait être tenu responsable des dommages indirects résultant de l'utilisation du service.</p>
            </LegalSection>
            <LegalSection title="8. Droit applicable">
              <p>Les présentes CGU sont régies par le droit applicable au siège de l'éditeur.</p>
            </LegalSection>
            <LegalSection title="9. Contact">
              <p>Pour toute question : <a href="mailto:legal@brandid.online" className="text-brand-ink hover:underline">legal@brandid.online</a></p>
            </LegalSection>
          </div>

          <div className="bg-inset rounded-2xl p-6 mt-12">
            <h3 className="text-base font-bold text-ink mb-2">Des questions sur ces conditions ?</h3>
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

const LegalSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h2 className="font-bold text-lg tracking-[-0.02em] text-ink mt-10 mb-4">{title}</h2>
    <div className="space-y-3 text-sm text-ink-soft leading-relaxed">{children}</div>
  </div>
);

export default CguPage;
