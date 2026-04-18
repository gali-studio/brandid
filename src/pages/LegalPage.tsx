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
      <section className="titan-container pt-8 md:pt-12 mb-16">
        <div className="titan-card max-w-3xl mx-auto">
          <span className="titan-eyebrow">Documentation légale</span>
          <h1 className="titan-h1 mt-3 mb-3">Mentions Légales</h1>
          <p className="titan-lead mb-10">Conformément aux dispositions légales en vigueur</p>

          <div className="text-[15px] text-[#1A1A18]/85 leading-[1.7] space-y-10">
            <LegalSection title="Éditeur du site">
              <p><strong>Gali Studio</strong><br />Studio de Design Hybride<br />Abidjan, Côte d'Ivoire<br />
                Site web : <a href="https://galistudioci.com" target="_blank" rel="noreferrer" className="text-[#FF6600] hover:underline">galistudioci.com</a><br />
                Email : <a href="mailto:brandid@galistudioci.com" className="text-[#FF6600] hover:underline">brandid@galistudioci.com</a>
              </p>
            </LegalSection>
            <LegalSection title="Responsable de la publication">
              <p>A. E.<br />Chargé RGPD<br /><a href="mailto:dev@galistudioci.com" className="text-[#FF6600] hover:underline">dev@galistudioci.com</a></p>
            </LegalSection>
            <LegalSection title="Hébergement">
              <p><strong>Application web</strong> : Vercel Inc. · San Francisco, CA · vercel.com</p>
              <p><strong>Base de données & Stockage</strong> : Cloud hosting · Singapour</p>
            </LegalSection>
            <LegalSection title="Propriété intellectuelle">
              <p>Tous les éléments de brandid.online sont la propriété exclusive de Gali Studio. Toute reproduction sans autorisation écrite est interdite.</p>
            </LegalSection>
            <LegalSection title="Données personnelles">
              <p>Voir notre <button onClick={() => navigate("/confidentialite")} className="text-[#FF6600] hover:underline cursor-pointer bg-transparent border-none p-0 font-inherit text-inherit">Politique de Confidentialité</button>.</p>
            </LegalSection>
            <LegalSection title="Droit applicable">
              <p>Droit de la République de Côte d'Ivoire. Tribunaux d'Abidjan compétents.</p>
            </LegalSection>
          </div>

          <div className="bg-[#F5F4F2] rounded-2xl p-6 mt-12">
            <h3 className="text-base font-bold text-[#1A1A18] mb-2">Contact juridique</h3>
            <a href="mailto:brandid@galistudioci.com" className="text-[#FF6600] font-semibold text-sm flex items-center gap-2 hover:gap-4 transition-all">
              brandid@galistudioci.com →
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

export default LegalPage;
