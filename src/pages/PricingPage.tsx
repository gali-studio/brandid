import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ArrowRight, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PricingJsonLd } from "@/components/shared/PricingJsonLd";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";

const PricingPage = () => {
  const navigate = useNavigate();
  const [billing, setBilling] = useState<"m" | "a">("m");

  usePageMeta({
    title: "Tarifs — BrandId",
    description: "Comparez les plans Starter, Pro et Studio de BrandId. Tarification simple et transparente.",
    robots: "index, follow",
  });

  const proPrice = billing === "m" ? "10 €" : "6 €";
  const proPeriod = billing === "m" ? "/mois" : "/mois · facturé annuellement";
  const studioPrice = billing === "m" ? "22 €" : "18 €";
  const studioPeriod = billing === "m" ? "/mois" : "/mois · facturé annuellement";

  return (
    <div className="min-h-screen bg-background">
      <PricingJsonLd />
      <PublicNavbar />

      {/* Hero */}
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Tarifs</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Tarification simple et transparente</h1>
          <p className="text-[16px] text-muted-foreground max-w-[460px] mx-auto">Sans engagement, payez par mois, annulez à tout moment.</p>
          {/* Billing toggle */}
          <div className="inline-flex gap-1 bg-secondary rounded-full p-1 mt-6">
            <button
              onClick={() => setBilling("m")}
              className={cn("px-[18px] py-1.5 rounded-full text-[13px] font-semibold transition-colors", billing === "m" ? "bg-foreground text-background" : "text-muted-foreground")}
            >
              Mensuel
            </button>
            <button
              onClick={() => setBilling("a")}
              className={cn("px-[18px] py-1.5 rounded-full text-[13px] transition-colors flex items-center gap-1.5", billing === "a" ? "bg-foreground text-background font-semibold" : "text-muted-foreground")}
            >
              Annuel <span className="bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 text-[10px] font-bold">Économies</span>
            </button>
          </div>
        </div>
      </div>

      {/* Plans */}
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[900px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            {/* Starter */}
            <div className="bg-card border border-border rounded-[14px] p-6" style={{ borderWidth: "0.5px" }}>
              <div className="inline-flex rounded-full bg-secondary text-foreground border border-border px-3 py-1 text-[12px] font-medium mb-3" style={{ borderWidth: "0.5px" }}>Gratuit pour toujours</div>
              <div className="text-[38px] font-bold text-foreground mb-0.5">0 €</div>
              <p className="text-[12px] text-muted-foreground">pour toujours</p>
              <hr className="border-border my-4" style={{ borderTopWidth: "0.5px" }} />
              <div className="flex flex-col gap-2.5 text-[14px] text-foreground mb-5">
                <div className="flex gap-2"><span className="text-success font-bold">✓</span>2 brand books</div>
                <div className="flex gap-2"><span className="text-success font-bold">✓</span>2 membres par workspace</div>
                <div className="flex gap-2"><span className="text-success font-bold">✓</span>Assets Hub illimité</div>
                <div className="flex gap-2"><span className="text-success font-bold">✓</span>Page publique partageable</div>
                <div className="flex gap-2"><span className="text-success font-bold">✓</span>Brand Score automatique</div>
                <div className="flex gap-2"><span className="text-border">✗</span><span className="text-muted-foreground">Live CDN Links</span></div>
                <div className="flex gap-2"><span className="text-border">✗</span><span className="text-muted-foreground">Analytics</span></div>
              </div>
              <button onClick={() => navigate("/register")} className="w-full py-3 bg-secondary text-foreground rounded-[10px] text-[14px] font-semibold hover:bg-secondary/80 transition-colors">
                Commencer gratuitement
              </button>
            </div>

            {/* Pro */}
            <div className="bg-foreground border-2 border-primary rounded-[14px] p-6 relative" style={{ transform: "scale(1.04)" }}>
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground rounded-full px-3.5 py-1 text-[11px] font-bold whitespace-nowrap">Le plus populaire ✦</div>
              <div className="inline-flex rounded-full bg-[#1F2937] text-primary px-3 py-1 text-[12px] font-medium mb-3">Plan Pro</div>
              <div className="text-[38px] font-bold text-primary-foreground mb-0.5">{proPrice}</div>
              <p className="text-[12px] text-muted-foreground">{proPeriod}</p>
              <hr className="border-[#1F2937] my-4" style={{ borderTopWidth: "0.5px" }} />
              <div className="flex flex-col gap-2.5 text-[14px] text-[#D1D5DB] mb-5">
                <div className="flex gap-2"><span className="text-primary font-bold">✓</span>Brand books illimités</div>
                <div className="flex gap-2"><span className="text-primary font-bold">✓</span>5 membres par workspace</div>
                <div className="flex gap-2"><span className="text-primary font-bold">✓</span>Live CDN Links permanents</div>
                <div className="flex gap-2"><span className="text-primary font-bold">✓</span>Analytics visiteurs + heatmap</div>
                <div className="flex gap-2"><span className="text-primary font-bold">✓</span>Mode présentation plein écran</div>
                <div className="flex gap-2"><span className="text-primary font-bold">✓</span>Comparaison de versions</div>
              </div>
              <button onClick={() => navigate("/register?plan=pro")} className="w-full py-3 bg-primary text-primary-foreground rounded-[10px] text-[14px] font-bold hover:opacity-90 transition-opacity">
                Passer au Pro →
              </button>
            </div>

            {/* Studio */}
            <div className="bg-card border border-border rounded-[14px] p-6" style={{ borderWidth: "0.5px" }}>
              <div className="inline-flex rounded-full bg-purple-soft text-[#5B21B6] px-3 py-1 text-[12px] font-medium mb-3">Plan Studio</div>
              <div className="text-[38px] font-bold text-foreground mb-0.5">{studioPrice}</div>
              <p className="text-[12px] text-muted-foreground">{studioPeriod}</p>
              <hr className="border-border my-4" style={{ borderTopWidth: "0.5px" }} />
              <div className="flex flex-col gap-2.5 text-[14px] text-foreground mb-5">
                <div className="flex gap-2"><span className="text-[#7C3AED] font-bold">✓</span>Tout Pro inclus</div>
                <div className="flex gap-2"><span className="text-[#7C3AED] font-bold">✓</span>Membres illimités</div>
                <div className="flex gap-2"><span className="text-[#7C3AED] font-bold">✓</span>Marque blanche</div>
                <div className="flex gap-2"><span className="text-[#7C3AED] font-bold">✓</span>API + Webhooks</div>
                <div className="flex gap-2"><span className="text-[#7C3AED] font-bold">✓</span>Intégrations Figma · Canva · Slack</div>
                <div className="flex gap-2"><span className="text-[#7C3AED] font-bold">✓</span>Support prioritaire</div>
              </div>
              <button onClick={() => window.location.href = "mailto:brandid@galistudioci.com"} className="w-full py-3 bg-secondary text-foreground rounded-[10px] text-[14px] font-semibold hover:bg-secondary/80 transition-colors">
                Contacter l'équipe →
              </button>
            </div>
          </div>
          <p className="text-center text-[13px] text-muted-foreground mt-6">💳 Carte bancaire · Wave · Orange Money · MTN MoMo — via CinetPay</p>
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <h2 className="text-[28px] font-bold text-foreground text-center mb-7" style={{ letterSpacing: "-0.02em" }}>Comparaison détaillée</h2>
          <div className="bg-card border border-border rounded-[14px] overflow-hidden" style={{ borderWidth: "0.5px" }}>
            <table className="w-full text-[14px]" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border-b border-border bg-muted" style={{ width: "40%", borderBottomWidth: "0.5px" }}>Fonctionnalité</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border-b border-border bg-muted" style={{ borderBottomWidth: "0.5px" }}>Gratuit</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border-b border-border bg-muted" style={{ borderBottomWidth: "0.5px" }}>Pro</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border-b border-border bg-muted" style={{ borderBottomWidth: "0.5px" }}>Studio</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feat: "Brand books", free: "2", pro: "Illimités", studio: "Illimités", bold: true },
                  { feat: "Membres", free: "2", pro: "5", studio: "Illimités", bold: true },
                  { feat: "Assets Hub", free: "✓", pro: "✓", studio: "✓" },
                  { feat: "Page publique partageable", free: "✓", pro: "✓", studio: "✓" },
                  { feat: "Brand Score automatique", free: "✓", pro: "✓", studio: "✓" },
                  { feat: "Commentaires & validation", free: "✓", pro: "✓", studio: "✓" },
                  { feat: "Éditeur de blocs riche", free: "✓", pro: "✓", studio: "✓" },
                  { feat: "Live CDN Links", free: "—", pro: "✓", studio: "✓" },
                  { feat: "Analytics visiteurs + heatmap", free: "—", pro: "✓", studio: "✓" },
                  { feat: "Mode présentation", free: "—", pro: "✓", studio: "✓" },
                  { feat: "Comparaison de versions", free: "—", pro: "✓", studio: "✓" },
                  { feat: "Marque blanche", free: "—", pro: "—", studio: "✓" },
                  { feat: "API + Webhooks", free: "—", pro: "—", studio: "✓" },
                  { feat: "Intégrations Figma · Canva · Slack", free: "—", pro: "—", studio: "✓" },
                ].map((r, i) => (
                  <tr key={r.feat}>
                    <td className={cn("px-4 py-3 border-b border-secondary text-foreground", r.bold && "font-semibold")} style={{ borderBottomWidth: "0.5px" }}>{r.feat}</td>
                    <td className="px-4 py-3 border-b border-secondary" style={{ borderBottomWidth: "0.5px" }}>
                      {r.free === "✓" ? <span className="text-success font-bold">✓</span> : r.free === "—" ? <span className="text-border">—</span> : <span className="text-foreground">{r.free}</span>}
                    </td>
                    <td className="px-4 py-3 border-b border-secondary" style={{ borderBottomWidth: "0.5px" }}>
                      {r.pro === "✓" ? <span className="text-success font-bold">✓</span> : r.pro === "—" ? <span className="text-border">—</span> : <span className="text-foreground">{r.pro}</span>}
                    </td>
                    <td className="px-4 py-3 border-b border-secondary" style={{ borderBottomWidth: "0.5px" }}>
                      {r.studio === "✓" ? <span className="text-success font-bold">✓</span> : r.studio === "—" ? <span className="text-border">—</span> : <span className="text-foreground">{r.studio}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="bg-card border-t border-border py-12 text-center" style={{ borderTopWidth: "0.5px" }}>
        <div className="mx-auto max-w-[400px] px-6">
          <h2 className="text-[20px] font-bold text-foreground mb-2">Des questions ?</h2>
          <p className="text-[13px] text-muted-foreground mb-5">Notre équipe est à votre disposition.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="mailto:brandid@galistudioci.com" className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-secondary text-foreground border border-border rounded-[10px] text-[13px] font-medium hover:border-primary transition-colors" style={{ borderWidth: "0.5px" }}>
              <Mail className="h-3.5 w-3.5" /> Nous contacter
            </a>
            <Link to="/register" className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary text-primary-foreground rounded-[10px] text-[13px] font-semibold hover:opacity-90 transition-opacity">
              Commencer gratuitement <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PricingPage;
