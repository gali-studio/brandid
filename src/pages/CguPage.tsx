import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const CguPage = () => {
  usePageMeta({ title: "CGU — BrandId", description: "Conditions Générales d'Utilisation de BrandId.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <section className="py-16">
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Légal</div>
          <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>Conditions Générales d'Utilisation</h1>
          <p className="text-[13px] text-muted-foreground mb-9">Dernière mise à jour : 18 mars 2026</p>

          <Section title="1. Présentation du service">
            <p>BrandId est une plateforme SaaS éditée par <strong>Gali Studio</strong>, studio de design hybride basé à Abidjan, Côte d'Ivoire, accessible à l'adresse <strong>brandid.online</strong>.</p>
            <p>L'utilisation de BrandId implique l'acceptation pleine des présentes CGU.</p>
          </Section>
          <Section title="2. Accès au service">
            <p>BrandId est accessible aux agences créatives, studios, indépendants et freelances souhaitant créer et partager des chartes graphiques numériques. L'Éditeur se réserve le droit de suspendre l'accès à tout utilisateur ne respectant pas ces CGU.</p>
          </Section>
          <Section title="3. Création de compte et responsabilités">
            <ul className="list-disc pl-5 space-y-1">
              <li>Confidentialité de vos identifiants</li>
              <li>Toute activité réalisée depuis votre compte</li>
              <li>Les contenus (textes, images, assets) uploadés dans BrandId</li>
            </ul>
            <p className="mt-2">Vous garantissez détenir tous les droits nécessaires sur les contenus partagés.</p>
          </Section>
          <Section title="4. Propriété intellectuelle">
            <p>Les contenus que vous créez dans BrandId restent votre propriété exclusive. La plateforme BrandId (code, design, interface) est la propriété exclusive de Gali Studio.</p>
          </Section>
          <Section title="5. Conditions financières">
            <p>Les paiements s'effectuent en euros ou en FCFA via CinetPay. L'abonnement est mensuel, sans engagement. Annulable à tout moment depuis vos paramètres. Aucun remboursement pour les périodes entamées, sauf dysfonctionnement technique avéré.</p>
          </Section>
          <Section title="6. Limitation de responsabilité">
            <p>BrandId est fourni "en l'état". L'Éditeur ne saurait être tenu responsable des dommages indirects résultant de l'utilisation du service.</p>
          </Section>
          <Section title="7. Droit applicable">
            <p>Les présentes CGU sont régies par le droit ivoirien. Tout litige sera soumis aux tribunaux d'Abidjan, Côte d'Ivoire.</p>
          </Section>
          <Section title="8. Contact">
            <p>Pour toute question : <a href="mailto:brandid@galistudioci.com" className="text-primary hover:underline">brandid@galistudioci.com</a></p>
          </Section>
        </div>
      </section>
      <Footer />
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-8">
    <h3 className="text-[16px] font-bold text-foreground pb-2 mb-2.5 border-b border-border" style={{ borderBottomWidth: "0.5px" }}>{title}</h3>
    <div className="text-[14px] text-foreground leading-relaxed space-y-2">{children}</div>
  </div>
);

export default CguPage;
