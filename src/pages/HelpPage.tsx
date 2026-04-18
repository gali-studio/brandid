import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { toast } from "sonner";

const faqs = [
  { q: "Comment créer un brand book ?", a: "Cliquez sur '+ Nouveau projet' depuis votre dashboard, remplissez les 4 étapes du wizard et cliquez 'Créer le projet BrandId'." },
  { q: "Comment partager avec un client ?", a: "Dans le viewer, cliquez 'Publier', choisissez les chapitres à inclure, activez le lien public. Copiez l'URL /p/[token] et partagez-la." },
  { q: "Mon client peut-il modifier ?", a: "Non, sauf si vous lui attribuez le rôle 'Éditeur'. Le rôle 'Viewer' permet uniquement la consultation et les commentaires." },
  { q: "Comment fonctionne le Brand Score ?", a: "Le Brand Score (0-100) mesure la complétude : 70% basés sur les statuts de validation, 30% sur le nombre d'assets. Il se recalcule automatiquement." },
  { q: "Je ne reçois pas l'email de confirmation.", a: "Vérifiez votre dossier spam. Si le problème persiste, contactez brandid@galistudioci.com avec votre adresse email." },
  { q: "Comment annuler mon abonnement ?", a: "Paramètres → Billing → Annuler l'abonnement. L'accès reste actif jusqu'à la fin de la période payée." },
  { q: "Puis-je utiliser pour plusieurs clients ?", a: "Oui. Chaque brand book est indépendant. Le plan Gratuit inclut 2 brand books, les plans Pro et Studio n'ont pas de limite." },
  { q: "Quels moyens de paiement ?", a: "Carte bancaire, Wave, Orange Money, MTN MoMo via CinetPay. Paiement en euros ou FCFA." },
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
      <div className="text-center max-w-7xl mx-auto px-8 pt-32 mb-20">
        <h1 className="text-5xl font-extrabold tracking-[-0.02em] text-foreground mb-8">Comment pouvons-nous vous aider ?</h1>
        <div className="max-w-xl mx-auto mt-8 relative">
          <div className="bg-surface-container-low rounded-xl pl-12 pr-4 py-4 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/30 transition-all">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40">🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher dans la documentation…"
              className="w-full bg-transparent border-none outline-none text-sm text-foreground"
            />
            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 text-xs">⌘K</kbd>
          </div>
        </div>
      </div>

      {/* 3 cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto px-8 mb-16">
        <div onClick={() => navigate("/documentation")} className="bg-surface-container-low rounded-xl p-8 hover:bg-surface-container-lowest transition-all cursor-pointer">
          <div className="text-primary text-3xl mb-4">📚</div>
          <h3 className="text-lg font-bold text-foreground mb-2">Documentation</h3>
          <p className="text-sm text-foreground/60">Guides pas à pas pour créer et gérer vos brand books.</p>
        </div>
        <a href="mailto:brandid@galistudioci.com" className="bg-surface-container-low rounded-xl p-8 hover:bg-surface-container-lowest transition-all no-underline">
          <div className="text-primary text-3xl mb-4">✉️</div>
          <h3 className="text-lg font-bold text-foreground mb-2">Support par email</h3>
          <p className="text-sm text-foreground/60">Notre équipe répond en moins de 24h (jours ouvrés).</p>
        </a>
        <div onClick={() => toast.info("Bientôt disponible !")} className="bg-surface-container-low rounded-xl p-8 hover:bg-surface-container-lowest transition-all cursor-pointer">
          <div className="text-primary text-3xl mb-4">💬</div>
          <h3 className="text-lg font-bold text-foreground mb-2">Communauté</h3>
          <p className="text-sm text-foreground/60">Échangez avec d'autres agences utilisatrices de BrandId.</p>
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-7xl mx-auto px-8 pb-32">
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
          <h2 className="text-2xl font-bold text-foreground mb-8 tracking-[-0.02em]">Questions fréquentes</h2>
          <div className="flex flex-col gap-3">
            {filtered.map((f, i) => (
              <div
                key={i}
                className="rounded-xl hover:bg-surface-container-high transition-colors"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-4 py-4 text-left text-sm font-semibold text-foreground gap-4"
                >
                  {f.q}
                  <span className="text-xl text-foreground/40 min-w-[20px] text-center transition-transform" style={{ transform: openFaq === i ? "rotate(180deg)" : "" }}>
                    ▾
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-sm text-foreground/60 leading-[1.6]">{f.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default HelpPage;
