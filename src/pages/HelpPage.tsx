import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { toast } from "sonner";

const faqs = [
  { q: "Comment créer un brand book ?", a: "Cliquez sur '+ Nouveau projet' depuis votre dashboard, remplissez les 4 étapes du wizard et cliquez 'Créer le projet BrandId'." },
  { q: "Comment partager avec un client ?", a: "Dans le viewer, cliquez 'Publier', choisissez les chapitres à inclure, activez le lien public. Copiez l'URL /p/[token] et partagez-la." },
  { q: "Mon client peut-il modifier ?", a: "Non. Votre client consulte, commente et valide les sections ; seul le créateur modifie le brand book." },
  { q: "Comment fonctionne le Brand Score ?", a: "Le Brand Score (0-100) mesure la complétude : 70% basés sur les statuts de validation, 30% sur le nombre d'assets. Il se recalcule automatiquement." },
  { q: "Je ne reçois pas l'email de confirmation.", a: "Vérifiez votre dossier spam. Si le problème persiste, contactez product@brandid.online avec votre adresse email." },
  { q: "Combien coûte BrandId ?", a: "La création est gratuite. Une licence annuelle par marque est demandée au moment de la publication ; les tarifs en FCFA, tout compris, seront communiqués au lancement. Pendant la bêta privée, l'accès se fait sur invitation : écrivez à contact@brandid.online." },
  { q: "Puis-je utiliser pour plusieurs clients ?", a: "Oui. Chaque brand book est indépendant ; la licence s'applique par marque publiée." },
  { q: "Quels moyens de paiement ?", a: "Le paiement des licences ouvrira au lancement, en FCFA, par mobile money et carte bancaire." },
];

const HelpPage = () => {
  usePageMeta({ title: "Aide — BrandId", description: "Centre d'aide BrandId.", robots: "index, follow" });
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const filtered = faqs.filter(f => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* Hero */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card text-center">
          <span className="titan-eyebrow">Centre d'aide</span>
          <h1 className="titan-h1 mt-3 mb-6">Comment pouvons-nous vous aider ?</h1>
          <div className="max-w-xl mx-auto relative">
            <div className="bg-[#F5F4F2] rounded-full pl-12 pr-4 py-3 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#FF6600]/30 transition-all" style={{ border: "0.5px solid rgba(0,0,0,0.06)" }}>
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9E9A97]">🔍</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher dans la documentation…"
                className="w-full bg-transparent border-none outline-none text-sm text-[#1A1A18]"
              />
              <kbd className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9E9A97] text-xs">⌘K</kbd>
            </div>
          </div>
        </div>
      </section>

      {/* 3 cards */}
      <section className="titan-container mt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div onClick={() => navigate("/documentation")} className="titan-card cursor-pointer hover:bg-[#F5F4F2] transition-all">
            <div className="text-[#FF6600] text-3xl mb-3">📚</div>
            <h3 className="text-base font-bold text-[#1A1A18] mb-2">Documentation</h3>
            <p className="text-xs text-[#6B6967] leading-relaxed">Guides pas à pas pour créer et gérer vos brand books.</p>
          </div>
          <a href="mailto:product@brandid.online" className="titan-card hover:bg-[#F5F4F2] transition-all no-underline">
            <div className="text-[#FF6600] text-3xl mb-3">✉️</div>
            <h3 className="text-base font-bold text-[#1A1A18] mb-2">Support par email</h3>
            <p className="text-xs text-[#6B6967] leading-relaxed">Notre équipe répond en moins de 24h (jours ouvrés).</p>
          </a>
          <div onClick={() => toast.info("Bientôt disponible !")} className="titan-card cursor-pointer hover:bg-[#F5F4F2] transition-all">
            <div className="text-[#FF6600] text-3xl mb-3">💬</div>
            <h3 className="text-base font-bold text-[#1A1A18] mb-2">Communauté</h3>
            <p className="text-xs text-[#6B6967] leading-relaxed">Échangez avec d'autres agences utilisatrices de BrandId.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="titan-container mt-6 mb-16">
        <div className="titan-card">
          <h2 className="titan-h2 mb-6">Questions fréquentes</h2>
          <div className="flex flex-col gap-2">
            {filtered.map((f, i) => (
              <div key={i} className="rounded-2xl hover:bg-[#F5F4F2] transition-colors">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-4 py-4 text-left text-sm font-semibold text-[#1A1A18] gap-4"
                >
                  {f.q}
                  <span className="text-[#9E9A97] text-lg min-w-[20px] text-center transition-transform" style={{ transform: openFaq === i ? "rotate(180deg)" : "" }}>▾</span>
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-sm text-[#6B6967] leading-relaxed">{f.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HelpPage;
