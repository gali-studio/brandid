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

  const filteredFaqs = faqs.filter((f) => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Centre d'aide</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Comment pouvons-nous vous aider ?</h1>
          <div className="bg-card border border-border rounded-[10px] px-4 py-3 flex items-center gap-2.5 max-w-[440px] mx-auto mt-5" style={{ borderWidth: "0.5px" }}>
            <span className="text-[16px] text-muted-foreground">🔍</span>
            <input
              type="text"
              placeholder="Rechercher dans la documentation…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-none outline-none text-[14px] text-foreground w-full bg-transparent"
            />
          </div>
        </div>
      </div>
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          {/* 3 cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
            <div onClick={() => navigate("/documentation")} className="bg-card border border-border rounded-[14px] p-6 cursor-pointer hover:border-primary transition-colors" style={{ borderWidth: "0.5px" }}>
              <div className="text-[28px] mb-3">📚</div>
              <h3 className="text-[18px] font-semibold text-foreground mb-2">Documentation</h3>
              <p className="text-[14px] text-muted-foreground">Guides pas à pas pour créer et gérer vos brand books.</p>
              <div className="mt-3 text-[13px] text-primary font-semibold">Lire la documentation →</div>
            </div>
            <a href="mailto:brandid@galistudioci.com" className="bg-card border border-border rounded-[14px] p-6 cursor-pointer hover:border-primary transition-colors no-underline" style={{ borderWidth: "0.5px" }}>
              <div className="text-[28px] mb-3">✉</div>
              <h3 className="text-[18px] font-semibold text-foreground mb-2">Support par email</h3>
              <p className="text-[14px] text-muted-foreground">Notre équipe répond en moins de 24h (jours ouvrés).</p>
              <div className="mt-3 text-[13px] text-primary font-semibold">brandid@galistudioci.com →</div>
            </a>
            <div onClick={() => toast.info("Bientôt disponible !")} className="bg-card border border-border rounded-[14px] p-6 cursor-pointer hover:border-primary transition-colors" style={{ borderWidth: "0.5px" }}>
              <div className="text-[28px] mb-3">💬</div>
              <h3 className="text-[18px] font-semibold text-foreground mb-2">Communauté</h3>
              <p className="text-[14px] text-muted-foreground">Échangez avec d'autres agences utilisatrices de BrandId.</p>
              <div className="mt-3 text-[13px] text-primary font-semibold">Rejoindre →</div>
            </div>
          </div>

          {/* FAQ */}
          <h2 className="text-[28px] font-bold text-foreground mb-6" style={{ letterSpacing: "-0.02em" }}>Questions fréquentes</h2>
          <div className="max-w-[680px]">
            {filteredFaqs.map((f, i) => (
              <div key={i} className="border-b border-border" style={{ borderBottomWidth: "0.5px" }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between py-4 text-left text-[14px] font-semibold text-foreground gap-4"
                >
                  {f.q}
                  <span className="text-[20px] text-muted-foreground min-w-[20px] text-center">{openFaq === i ? "×" : "+"}</span>
                </button>
                {openFaq === i && (
                  <div className="pb-4 text-[14px] text-muted-foreground leading-relaxed">{f.a}</div>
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
