import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const PrivacyPage = () => {
  usePageMeta({ title: "Confidentialité — BrandId", description: "Politique de confidentialité de BrandId.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />
      <section className="titan-container pt-8 md:pt-12 mb-16">
        <div className="titan-card max-w-3xl mx-auto">
          <span className="titan-eyebrow">Documentation légale</span>
          <h1 className="titan-h1 mt-3 mb-3">Politique de Confidentialité</h1>
          <p className="titan-lead mb-10">Dernière mise à jour : 18 mars 2026</p>

          <div className="text-[15px] text-[#1A1A18]/85 leading-[1.7] space-y-10">
            <LegalSection title="1. Responsable du traitement">
              <p><strong>Gali Studio</strong>, Abidjan, Côte d'Ivoire — Contact RGPD : <a href="mailto:brandid@galistudioci.com" className="text-[#FF6600] hover:underline">brandid@galistudioci.com</a></p>
            </LegalSection>
            <LegalSection title="2. Données collectées">
              <ul className="list-none space-y-2 pl-0">
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2"><strong>Compte :</strong> nom, email, mot de passe (haché), nom de l'agence, pays</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2"><strong>Usage :</strong> brand books, sections, assets, connexions</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2"><strong>Navigation :</strong> IP anonymisée, navigateur, pages visitées</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2"><strong>Visiteurs publics :</strong> token anonyme, pays, durée, sections consultées</li>
              </ul>
            </LegalSection>
            <LegalSection title="3. Finalités">
              <ul className="list-none space-y-2 pl-0">
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2">Fournir et améliorer le service BrandId</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2">Gérer votre compte et la facturation</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2">Envoyer les notifications transactionnelles</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2">Prévenir la fraude et assurer la sécurité</li>
              </ul>
            </LegalSection>
            <LegalSection title="4. Partage des données">
              <p>Nous ne vendons jamais vos données. Sous-traitants : hébergement cloud, emails transactionnels, paiements CinetPay.</p>
            </LegalSection>
            <LegalSection title="5. Vos droits">
              <p>Accès · Rectification · Suppression · Portabilité · Opposition. Contact : <a href="mailto:brandid@galistudioci.com" className="text-[#FF6600] hover:underline">brandid@galistudioci.com</a></p>
            </LegalSection>
            <LegalSection title="6. Sécurité">
              <p>HTTPS/TLS · Hachage des mots de passe · Row Level Security · Accès restreint au personnel autorisé.</p>
            </LegalSection>
            <LegalSection title="7. Cookies">
              <p>Cookies strictement nécessaires au fonctionnement (session, auth). Aucun cookie publicitaire.</p>
            </LegalSection>
          </div>

          <div className="bg-[#F5F4F2] rounded-2xl p-6 mt-12">
            <h3 className="text-base font-bold text-[#1A1A18] mb-2">Des questions sur vos données ?</h3>
            <a href="mailto:brandid@galistudioci.com" className="text-[#FF6600] font-semibold text-sm flex items-center gap-2 hover:gap-4 transition-all">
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
    <h2 className="font-bold text-lg tracking-[-0.02em] text-[#1A1A18] mt-10 mb-4">{title}</h2>
    <div className="space-y-3 text-sm text-[#6B6967] leading-relaxed">{children}</div>
  </div>
);

export default PrivacyPage;
