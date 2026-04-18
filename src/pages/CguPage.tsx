import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const CguPage = () => {
  usePageMeta({ title: "CGU — BrandId", description: "Conditions Générales d'Utilisation de BrandId.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />
      <div className="max-w-[720px] mx-auto pt-40 pb-20 px-6">
        <div className="inline-block bg-surface-container-low rounded-[14px] text-[10px] font-bold tracking-[0.1em] uppercase text-foreground/50 px-3 py-1 mb-6">
          Legal Documentation
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-[-0.02em] leading-[0.95] mb-8 text-foreground">Conditions Générales d'Utilisation</h1>
        <div className="flex items-center gap-4 text-sm text-foreground/60 mb-16">
          <span className="w-8 h-px bg-primary-container inline-block" />
          Dernière mise à jour : 18 mars 2026
        </div>

        <div className="text-lg text-foreground/80 leading-[1.6] space-y-12">
          <LegalSection title="1. Présentation du service">
            <p>BrandId est une plateforme SaaS éditée par <strong>Gali Studio</strong>, studio de design hybride basé à Abidjan, Côte d'Ivoire, accessible à l'adresse <strong>brandid.online</strong>.</p>
            <p>L'utilisation de BrandId implique l'acceptation pleine des présentes CGU.</p>
          </LegalSection>
          <LegalSection title="2. Accès au service">
            <p>BrandId est accessible aux agences créatives, studios, indépendants et freelances souhaitant créer et partager des chartes graphiques numériques.</p>
          </LegalSection>
          <LegalSection title="3. Création de compte et responsabilités">
            <ul className="list-none space-y-2 pl-0">
              <li className="before:content-['—'] before:text-primary-container before:mr-2">Confidentialité de vos identifiants</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2">Toute activité réalisée depuis votre compte</li>
              <li className="before:content-['—'] before:text-primary-container before:mr-2">Les contenus uploadés dans BrandId</li>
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
            <p>Pour toute question : <a href="mailto:brandid@galistudioci.com" className="text-primary-container hover:underline">brandid@galistudioci.com</a></p>
          </LegalSection>
        </div>

        <div className="bg-surface-container-low rounded-xl p-10 mt-20">
          <h3 className="text-lg font-bold text-foreground mb-2">Des questions sur ces conditions ?</h3>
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

export default CguPage;
