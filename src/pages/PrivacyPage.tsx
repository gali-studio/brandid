import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const PrivacyPage = () => {
  usePageMeta({ title: "Confidentialité — BrandId", description: "Politique de confidentialité de BrandId.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />
      <div className="max-w-[720px] mx-auto pt-40 pb-20 px-6">
        <div className="inline-block bg-surface-container-low rounded-[14px] text-[10px] font-bold tracking-[0.1em] uppercase text-foreground/50 px-3 py-1 mb-6">
          Legal Documentation
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-[-0.02em] leading-[0.95] mb-8 text-foreground">Politique de Confidentialité</h1>
        <div className="flex items-center gap-4 text-sm text-foreground/60 mb-16">
          <span className="w-8 h-px bg-primary-container inline-block" />
          Dernière mise à jour : 18 mars 2026
        </div>

        <div className="text-lg text-foreground/80 leading-[1.6] space-y-12">
          <LegalSection title="1. Responsable du traitement">
            <p><strong>Gali Studio</strong>, Abidjan, Côte d'Ivoire — Contact RGPD : <a href="mailto:brandid@galistudioci.com" className="text-primary-container hover:underline">brandid@galistudioci.com</a></p>
          </LegalSection>
          <LegalSection title="2. Données collectées">
            <ul className="list-none space-y-2 pl-0">
              <li className="before:content-['—'] before:text-primary-container before:mr-2"><strong>Compte :</strong> nom, email, mot de passe (haché), nom de l'agence, pays</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2"><strong>Usage :</strong> brand books, sections, assets, connexions</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2"><strong>Navigation :</strong> IP anonymisée, navigateur, pages visitées</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2"><strong>Visiteurs publics :</strong> token anonyme, pays, durée, sections consultées</li>
            </ul>
          </LegalSection>
          <LegalSection title="3. Finalités">
            <ul className="list-none space-y-2 pl-0">
              <li className="before:content-['—'] before:text-primary-container before:mr-2">Fournir et améliorer le service BrandId</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2">Gérer votre compte et la facturation</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2">Envoyer les notifications transactionnelles</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2">Prévenir la fraude et assurer la sécurité</li>
            </ul>
          </LegalSection>
          <LegalSection title="4. Partage des données">
            <p>Nous ne vendons jamais vos données. Sous-traitants : hébergement cloud, emails transactionnels, paiements CinetPay.</p>
          </LegalSection>
          <LegalSection title="5. Vos droits">
            <p>Accès · Rectification · Suppression · Portabilité · Opposition. Contact : <a href="mailto:brandid@galistudioci.com" className="text-primary-container hover:underline">brandid@galistudioci.com</a></p>
          </LegalSection>
          <LegalSection title="6. Sécurité">
            <p>HTTPS/TLS · Hachage des mots de passe · Row Level Security · Accès restreint au personnel autorisé.</p>
          </LegalSection>
          <LegalSection title="7. Cookies">
            <p>Cookies strictement nécessaires au fonctionnement (session, auth). Aucun cookie publicitaire.</p>
          </LegalSection>
        </div>

        <div className="bg-surface-container-low rounded-xl p-10 mt-20">
          <h3 className="text-lg font-bold text-foreground mb-2">Des questions sur vos données ?</h3>
          <a href="mailto:brandid@galistudioci.com" className="text-primary-container font-bold text-sm flex items-center gap-2 hover:gap-4 transition-all">
            Contactez-nous →
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
};

const LegalSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h2 className="font-bold text-2xl tracking-[-0.02em] text-foreground mt-16 mb-6">{title}</h2>
    <div className="space-y-3">{children}</div>
  </div>
);

export default PrivacyPage;
