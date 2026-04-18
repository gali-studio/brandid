import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const CguPage = () => {
  usePageMeta({ title: "CGU — BrandId", description: "Conditions Générales d'Utilisation de BrandId.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />
      <section className="titan-container pt-8 md:pt-12 mb-16">
        <div className="titan-card max-w-3xl mx-auto">
          <span className="titan-eyebrow">Documentation légale</span>
          <h1 className="titan-h1 mt-3 mb-3">Conditions Générales d'Utilisation</h1>
          <p className="titan-lead mb-10">Dernière mise à jour : 18 mars 2026</p>

          <div className="text-[15px] text-[#1A1A18]/85 leading-[1.7] space-y-10">
            <LegalSection title="1. Présentation du service">
              <p>BrandId est une plateforme SaaS éditée par <strong>Gali Studio</strong>, studio de design hybride basé à Abidjan, Côte d'Ivoire, accessible à l'adresse <strong>brandid.online</strong>.</p>
              <p>L'utilisation de BrandId implique l'acceptation pleine des présentes CGU.</p>
            </LegalSection>
            <LegalSection title="2. Accès au service">
              <p>BrandId est accessible aux agences créatives, studios, indépendants et freelances souhaitant créer et partager des chartes graphiques numériques.</p>
            </LegalSection>
            <LegalSection title="3. Création de compte et responsabilités">
              <ul className="list-none space-y-2 pl-0">
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2">Confidentialité de vos identifiants</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2">Toute activité réalisée depuis votre compte</li>
                <li className="before:content-['—'] before:text-[#FF6600] before:mr-2">Les contenus uploadés dans BrandId</li>
              </ul>
            </LegalSection>
            <LegalSection title="4. Propriété intellectuelle">
              <p>Les contenus que vous créez dans BrandId restent votre propriété exclusive. La plateforme BrandId est la propriété exclusive de Gali Studio.</p>
            </LegalSection>
            <LegalSection title="5. Conditions financières">
              <p>Les paiements s'effectuent en euros ou en FCFA via CinetPay. L'abonnement est mensuel, sans engagement. Annulable à tout moment depuis vos paramètres.</p>
            </LegalSection>
            <LegalSection title="6. Limitation de responsabilité">
              <p>BrandId est fourni "en l'état". L'Éditeur ne saurait être tenu responsable des dommages indirects résultant de l'utilisation du service.</p>
            </LegalSection>
            <LegalSection title="7. Droit applicable">
              <p>Les présentes CGU sont régies par le droit ivoirien. Tout litige sera soumis aux tribunaux d'Abidjan.</p>
            </LegalSection>
            <LegalSection title="8. Contact">
              <p>Pour toute question : <a href="mailto:brandid@galistudioci.com" className="text-[#FF6600] hover:underline">brandid@galistudioci.com</a></p>
            </LegalSection>
          </div>

          <div className="bg-[#F5F4F2] rounded-2xl p-6 mt-12">
            <h3 className="text-base font-bold text-[#1A1A18] mb-2">Des questions sur ces conditions ?</h3>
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

export default CguPage;
