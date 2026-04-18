import { useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const LegalPage = () => {
  usePageMeta({ title: "Mentions Légales — BrandId", description: "Mentions légales de BrandId.", robots: "index, follow" });
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />
      <div className="max-w-[720px] mx-auto pt-40 pb-20 px-6">
        <div className="inline-block bg-surface-container-low rounded-[14px] text-[10px] font-bold tracking-[0.1em] uppercase text-foreground/50 px-3 py-1 mb-6">
          Legal Documentation
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-[-0.02em] leading-[0.95] mb-8 text-foreground">Mentions Légales</h1>
        <div className="flex items-center gap-4 text-sm text-foreground/60 mb-16">
          <span className="w-8 h-px bg-primary-container inline-block" />
          Conformément aux dispositions légales en vigueur
        </div>

        <div className="text-lg text-foreground/80 leading-[1.6] space-y-12">
          <LegalSection title="Éditeur du site">
            <p><strong>Gali Studio</strong><br />Studio de Design Hybride<br />Abidjan, Côte d'Ivoire<br />
              Site web : <a href="https://galistudioci.com" target="_blank" rel="noreferrer" className="text-primary-container hover:underline">galistudioci.com</a><br />
              Email : <a href="mailto:brandid@galistudioci.com" className="text-primary-container hover:underline">brandid@galistudioci.com</a>
            </p>
          </LegalSection>
          <LegalSection title="Responsable de la publication">
            <p>A. E.<br />Chargé RGPD<br /><a href="mailto:dev@galistudioci.com" className="text-primary-container hover:underline">dev@galistudioci.com</a></p>
          </LegalSection>
          <LegalSection title="Hébergement">
            <p><strong>Application web</strong> : Vercel Inc. · San Francisco, CA · vercel.com</p>
            <p><strong>Base de données & Stockage</strong> : Cloud hosting · Singapour</p>
          </LegalSection>
          <LegalSection title="Propriété intellectuelle">
            <p>Tous les éléments de brandid.online sont la propriété exclusive de Gali Studio. Toute reproduction sans autorisation écrite est interdite.</p>
          </LegalSection>
          <LegalSection title="Données personnelles">
            <p>Voir notre <button onClick={() => navigate("/confidentialite")} className="text-primary-container hover:underline cursor-pointer bg-transparent border-none p-0 font-inherit text-inherit">Politique de Confidentialité</button>.</p>
          </LegalSection>
          <LegalSection title="Droit applicable">
            <p>Droit de la République de Côte d'Ivoire. Tribunaux d'Abidjan compétents.</p>
          </LegalSection>
        </div>

        <div className="bg-surface-container-low rounded-xl p-10 mt-20">
          <h3 className="text-lg font-bold text-foreground mb-2">Contact juridique</h3>
          <a href="mailto:brandid@galistudioci.com" className="text-primary-container font-bold text-sm flex items-center gap-2 hover:gap-4 transition-all">
            brandid@galistudioci.com →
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

export default LegalPage;
