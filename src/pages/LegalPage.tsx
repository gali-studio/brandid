import { useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const LegalPage = () => {
  usePageMeta({ title: "Mentions Légales — BrandId", description: "Mentions légales de BrandId.", robots: "index, follow" });
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <section className="py-16">
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Légal</div>
          <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>Mentions Légales</h1>
          <p className="text-[13px] text-muted-foreground mb-9">Conformément aux dispositions légales en vigueur</p>

          <Section title="Éditeur du site">
            <p><strong>Gali Studio</strong><br />Studio de Design Hybride<br />Abidjan, Côte d'Ivoire<br />
              Site web : <a href="https://galistudioci.com" target="_blank" rel="noreferrer" className="text-primary hover:underline">galistudioci.com</a><br />
              Email : <a href="mailto:brandid@galistudioci.com" className="text-primary hover:underline">brandid@galistudioci.com</a>
            </p>
          </Section>
          <Section title="Responsable de la publication">
            <p>A. E.<br />Chargé RGPD<br /><a href="mailto:dev@galistudioci.com" className="text-primary hover:underline">dev@galistudioci.com</a></p>
          </Section>
          <Section title="Hébergement">
            <p><strong>Application web</strong> : Vercel Inc. · San Francisco, CA · vercel.com</p>
            <p><strong>Base de données & Stockage</strong> : Supabase Inc. · Singapour · supabase.com</p>
          </Section>
          <Section title="Propriété intellectuelle">
            <p>Tous les éléments de brandid.online sont la propriété exclusive de Gali Studio. Toute reproduction sans autorisation écrite est interdite.</p>
          </Section>
          <Section title="Données personnelles">
            <p>Voir notre <button onClick={() => navigate("/confidentialite")} className="text-primary hover:underline cursor-pointer bg-transparent border-none p-0 font-inherit text-inherit">Politique de Confidentialité</button>. Contact : <a href="mailto:brandid@galistudioci.com" className="text-primary hover:underline">brandid@galistudioci.com</a></p>
          </Section>
          <Section title="Droit applicable">
            <p>Droit de la République de Côte d'Ivoire. Tribunaux d'Abidjan compétents.</p>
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

export default LegalPage;
