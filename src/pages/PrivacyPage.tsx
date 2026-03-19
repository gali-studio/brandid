import { useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const PrivacyPage = () => {
  usePageMeta({ title: "Confidentialité — BrandId", description: "Politique de confidentialité de BrandId.", robots: "index, follow" });

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <section className="py-16">
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Légal</div>
          <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>Politique de Confidentialité</h1>
          <p className="text-[13px] text-muted-foreground mb-9">Dernière mise à jour : 18 mars 2026</p>

          <Section title="1. Responsable du traitement">
            <p><strong>Gali Studio</strong>, Abidjan, Côte d'Ivoire — Contact RGPD : <a href="mailto:brandid@galistudioci.com" className="text-primary hover:underline">brandid@galistudioci.com</a></p>
          </Section>
          <Section title="2. Données collectées">
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Compte :</strong> nom, email, mot de passe (haché), nom de l'agence, pays</li>
              <li><strong>Usage :</strong> brand books, sections, assets, connexions</li>
              <li><strong>Navigation :</strong> IP anonymisée, navigateur, pages visitées</li>
              <li><strong>Visiteurs publics :</strong> token anonyme, pays, durée, sections consultées</li>
            </ul>
          </Section>
          <Section title="3. Finalités">
            <ul className="list-disc pl-5 space-y-1">
              <li>Fournir et améliorer le service BrandId</li>
              <li>Gérer votre compte et la facturation</li>
              <li>Envoyer les notifications transactionnelles</li>
              <li>Prévenir la fraude et assurer la sécurité</li>
            </ul>
          </Section>
          <Section title="4. Partage des données">
            <p>Nous ne vendons jamais vos données. Sous-traitants : <strong>Supabase</strong> (BDD), <strong>Resend</strong> (emails), <strong>CinetPay</strong> (paiements).</p>
          </Section>
          <Section title="5. Vos droits">
            <p>Accès · Rectification · Suppression · Portabilité · Opposition. Contact : <a href="mailto:brandid@galistudioci.com" className="text-primary hover:underline">brandid@galistudioci.com</a></p>
          </Section>
          <Section title="6. Sécurité">
            <p>HTTPS/TLS · Hachage des mots de passe · Row Level Security Supabase · Accès restreint au personnel autorisé.</p>
          </Section>
          <Section title="7. Cookies">
            <p>Cookies strictement nécessaires au fonctionnement (session, auth). Aucun cookie publicitaire.</p>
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

export default PrivacyPage;
