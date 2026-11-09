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
              <p>Le site <strong>brandid.online</strong> est édité par <strong>GALI STUDIO SARL</strong>, société à responsabilité limitée de droit OHADA au capital de 1 000 000 FCFA.</p>
              <p>
                Siège social : Riviera Palmeraie, rue Ministre, lot 385, îlot 45, Cocody, Abidjan, Côte d'Ivoire<br />
                RCCM : CI-ABJ-03-2022-B12-06857<br />
                IDU : CI-2022-0039069 T<br />
                Téléphone : +225 07 87 85 73 40<br />
                Email : <a href="mailto:product@brandid.online" className="text-[#FF6600] hover:underline">product@brandid.online</a>
              </p>
              <p>BrandId est une marque de GALI STUDIO SARL.</p>
            </LegalSection>
            <LegalSection title="Directeur de la publication">
              <p>Gauthier Ekoue-Bla, gérant de GALI STUDIO SARL.</p>
            </LegalSection>
            <LegalSection title="Hébergement">
              <p><strong>Application web</strong> : Lovable Hosting</p>
              <p><strong>Base de données et fichiers</strong> : Supabase, région Europe</p>
            </LegalSection>
            <LegalSection title="Propriété intellectuelle">
              <p>La marque BrandId, le site et ses éléments (textes, interfaces, logos, code) sont la propriété de GALI STUDIO SARL. Toute reproduction sans autorisation écrite est interdite.</p>
              <p>Les contenus publiés par les utilisateurs dans leurs brand books (logos, chartes, fichiers) restent la propriété de leurs auteurs ou de leurs clients.</p>
            </LegalSection>
            <LegalSection title="Données personnelles">
              <p>Le traitement des données personnelles est décrit dans la <button onClick={() => navigate("/confidentialite")} className="text-[#FF6600] hover:underline cursor-pointer bg-transparent border-none p-0 font-inherit text-inherit">Politique de confidentialité</button>, conformément à la loi ivoirienne n° 2013-450 relative à la protection des données à caractère personnel.</p>
            </LegalSection>
            <LegalSection title="Droit applicable">
              <p>Les présentes mentions sont régies par le droit ivoirien.</p>
            </LegalSection>
          </div>

          <div className="bg-[#F5F4F2] rounded-2xl p-6 mt-12">
            <h3 className="text-base font-bold text-[#1A1A18] mb-2">Contact juridique</h3>
            <a href="mailto:product@brandid.online" className="text-[#FF6600] font-semibold text-sm flex items-center gap-2 hover:gap-4 transition-all">
              product@brandid.online →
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
