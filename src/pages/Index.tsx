import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

/**
 * Titan Pro landing — page bg #EDEDEC, white floating cards (28px),
 * pill buttons, no harsh borders, no shadows.
 * Garde les textes FR existants, applique le nouveau layout.
 */
const Index = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: "BrandId · Pour les Agences, Créatifs & Freelances",
    description:
      "BrandId transforme vos livrables en brand books web interactifs — publiés en un clic, mis à jour en temps réel, consultables partout.",
    robots: "index, follow",
  });

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* ─── HERO ─────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 pt-8 md:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Col gauche — card blanche */}
          <div className="bg-white rounded-[28px] p-8 md:p-10 flex flex-col justify-between min-h-[420px]">
            <div>
              {/* Eyebrow pills */}
              <div className="flex gap-2 mb-6">
                <span className="inline-flex items-center bg-[rgba(0,0,0,0.06)] text-[#6B6967] rounded-full text-[11px] font-medium px-2.5 py-1">
                  AI
                </span>
                <span className="inline-flex items-center bg-[rgba(0,0,0,0.06)] text-[#6B6967] rounded-full text-[11px] font-medium px-2.5 py-1">
                  DS
                </span>
                <span className="inline-flex items-center bg-[rgba(0,0,0,0.06)] text-[#6B6967] rounded-full text-[11px] font-medium px-2.5 py-1">
                  PLAYBOOK
                </span>
              </div>

              <h1 className="text-[32px] md:text-[40px] font-bold leading-[1.05] tracking-[-0.02em] text-[#1A1A18] mb-4">
                Votre brand book
                <br />
                en un lien.
              </h1>

              <p className="text-[#6B6967] text-sm leading-relaxed mb-8 max-w-md">
                BrandId transforme vos livrables en brand books interactifs —
                publiés en un clic, mis à jour en temps réel, consultables partout.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/register")}
                className="inline-flex items-center gap-1.5 bg-[#FF6600] text-white rounded-full px-6 py-2.5 text-sm font-semibold hover:bg-[#E55A00] active:scale-[0.97] transition-all"
              >
                Commencer gratuitement
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate("/fonctionnalites")}
                className="inline-flex items-center gap-1.5 bg-transparent text-[#1A1A18] border-[0.5px] border-[rgba(0,0,0,0.10)] rounded-full px-6 py-2.5 text-sm font-medium hover:border-[rgba(0,0,0,0.16)] hover:bg-[rgba(0,0,0,0.02)] transition-colors"
              >
                Voir les fonctionnalités
              </button>
            </div>
          </div>

          {/* Col droite — card grise avec preview */}
          <div className="bg-[#F5F4F2] rounded-[28px] p-8 md:p-10 flex flex-col justify-between min-h-[420px]">
            <span className="section-num">PREVIEW</span>

            {/* Prompt animé */}
            <div className="flex flex-col gap-3">
              <div
                className="bg-white rounded-full px-6 py-3 flex items-center gap-2.5"
                style={{ border: "0.5px solid rgba(0,0,0,0.08)" }}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#9E9A97]" />
                <span className="text-[11px] tracking-[0.06em] uppercase text-[#1A1A18] font-medium">
                  Créer un brand book
                </span>
                <ArrowRight className="w-4 h-4 ml-auto text-[#6B6967]" />
              </div>

              <div
                className="bg-white rounded-2xl p-4"
                style={{ border: "0.5px solid rgba(0,0,0,0.06)" }}
              >
                <div className="text-[10px] uppercase tracking-wide text-[#9E9A97] mb-2">
                  Palette générée
                </div>
                <div className="flex gap-2">
                  {["#FF6600", "#1A1A18", "#5A4136", "#E5E2E1"].map((c) => (
                    <div
                      key={c}
                      className="w-10 h-10 rounded-xl"
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>

              <div
                className="bg-white rounded-2xl p-4"
                style={{ border: "0.5px solid rgba(0,0,0,0.06)" }}
              >
                <div className="text-[10px] uppercase tracking-wide text-[#9E9A97] mb-1">
                  Brand Score
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-[#FF6600]">87</span>
                  <span className="text-xs text-[#6B6967]">/ 100</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[#9E9A97] mt-6">
              Aperçu d'un brand book généré en moins d'une heure.
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION FEATURES ─────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 mt-6">
        <div className="bg-white rounded-[28px] p-8 md:p-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#1A1A18] mb-2 max-w-2xl">
            Clarté, vitesse et structure pour votre marque.
          </h2>
          <p className="text-[#6B6967] text-sm mb-10 max-w-xl">
            Pensé pour les agences créatives qui veulent livrer plus vite, garder
            l'historique propre, et faire valider sans friction.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                num: "01",
                title: "Livrez plus vite",
                desc:
                  "Templates structurés, score de complétude, validation client en 24h plutôt qu'en 2 semaines.",
              },
              {
                num: "02",
                title: "Restez organisé",
                desc:
                  "Tous vos assets, tokens et pages au même endroit. Versionnés, partageables, toujours à jour.",
              },
              {
                num: "03",
                title: "Tokens sans chaos",
                desc:
                  "Architecture 3 couches (reference, semantic, component). Export CSS, JSON, SCSS en un clic.",
              },
            ].map((f) => (
              <div
                key={f.num}
                className="bg-white rounded-2xl p-6"
                style={{ border: "0.5px solid rgba(0,0,0,0.06)" }}
              >
                <span className="section-num">{f.num}</span>
                <h3 className="text-sm font-semibold text-[#1A1A18] mb-2">{f.title}</h3>
                <p className="text-xs text-[#6B6967] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION ROI ──────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 mt-6">
        <div className="bg-white rounded-[28px] p-8 md:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#1A1A18] mb-2 max-w-xl">
                Économisez 30–40 heures par projet.
              </h2>
              <p className="text-[#6B6967] text-sm max-w-lg">
                Estimation moyenne sur la base de 120+ agences utilisatrices.
              </p>
            </div>
            <span className="text-[9px] uppercase tracking-wide text-[#9E9A97]">
              Calculé sur un tarif de 50€/h
            </span>
          </div>

          {/* Tableau ROI */}
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-wide text-[#9E9A97]">
                  <th className="text-left font-medium py-3 px-2">Tâche</th>
                  <th className="text-left font-medium py-3 px-2">⏱ Temps économisé</th>
                  <th className="text-left font-medium py-3 px-2">💶 Valeur</th>
                  <th className="text-left font-medium py-3 px-2">Sans BrandId</th>
                </tr>
              </thead>
              <tbody className="text-[#6B6967]">
                {[
                  { task: "Brand book manuel", time: "12–15h", value: "600–750€", without: "InDesign + PDF" },
                  { task: "Révisions client", time: "8–12h", value: "400–600€", without: "Mails + screenshots" },
                  { task: "Assets éparpillés", time: "5–8h", value: "250–400€", without: "Drive + Slack" },
                  { task: "Mise à jour marque", time: "5h", value: "250€", without: "Refonte complète PDF" },
                ].map((row, i) => (
                  <tr
                    key={row.task}
                    className={i > 0 ? "border-t-[0.5px] border-[rgba(0,0,0,0.06)]" : ""}
                  >
                    <td className="py-3 px-2 text-[#1A1A18] font-medium">{row.task}</td>
                    <td className="py-3 px-2">{row.time}</td>
                    <td className="py-3 px-2 text-[#FF6600] font-semibold">{row.value}</td>
                    <td className="py-3 px-2 text-xs text-[#9E9A97]">{row.without}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-8">
            <button
              onClick={() => navigate("/register")}
              className="inline-flex items-center gap-1.5 bg-[#FF6600] text-white rounded-full px-6 py-2.5 text-sm font-semibold hover:bg-[#E55A00] active:scale-[0.97] transition-all"
            >
              Commencer gratuitement
            </button>
            <span className="text-xs text-[#6B6967]">
              Économie totale : <strong className="text-[#1A1A18]">30–40h par projet</strong>
            </span>
          </div>
        </div>
      </section>

      {/* ─── WHO IT'S FOR ─────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 mt-6">
        <div className="bg-white rounded-[28px] p-8 md:p-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#1A1A18] mb-2">
            Pour qui ?
          </h2>
          <p className="text-[#6B6967] text-sm mb-10 max-w-xl">
            BrandId s'adresse aux équipes créatives qui veulent professionnaliser
            la livraison de marque sans complexifier leur workflow.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Agences créatives",
                desc:
                  "Multipliez les projets clients sans démultiplier les fichiers. Une URL par marque, mises à jour en temps réel.",
                dots: 1,
              },
              {
                title: "Freelances & DAM",
                desc:
                  "Livrez des chartes premium sans InDesign. Centralisez assets, tokens et guidelines en un seul endroit.",
                dots: 2,
              },
              {
                title: "Équipes design",
                desc:
                  "Gardez votre design system propre. Tokens versionnés, score de cohérence, validation par section.",
                dots: 4,
              },
            ].map((p) => (
              <div key={p.title}>
                <div className="w-10 h-10 rounded-full bg-[rgba(0,0,0,0.04)] mb-4 flex items-center justify-center gap-1">
                  {Array.from({ length: p.dots }).map((_, i) => (
                    <span
                      key={i}
                      className="w-1 h-1 rounded-full bg-[#6B6967]"
                    />
                  ))}
                </div>
                <h3 className="text-sm font-semibold text-[#1A1A18] mb-2">{p.title}</h3>
                <p className="text-xs text-[#6B6967] leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRICING ──────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card sombre — Pro */}
          <div className="bg-[#1E1E1C] rounded-[28px] p-8 md:p-10 text-white flex flex-col">
            <h3 className="text-xl font-bold mb-2">BrandId Pro</h3>
            <p className="text-white/55 text-sm mb-6">
              Pour les agences qui veulent livrer pro et scaler sans friction.
            </p>

            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-[48px] font-bold leading-none">10€</span>
              <span className="text-white/55 text-sm">/ mois</span>
            </div>

            <div className="h-px bg-white/10 my-2" />

            <div className="flex flex-col gap-3 my-6">
              {[
                { label: "PLAN", value: "Toutes les fonctionnalités Pro" },
                { label: "LIMITE", value: "Brand books illimités" },
                { label: "BONUS", value: "CDN Links + Analytics" },
              ].map((it) => (
                <div key={it.label} className="flex items-baseline gap-3 text-sm">
                  <span className="text-[10px] uppercase tracking-wide text-white/45 w-14 shrink-0">
                    {it.label}
                  </span>
                  <span className="text-white">{it.value}</span>
                </div>
              ))}
            </div>

            <div className="h-px bg-white/10 my-2" />

            <ul className="flex flex-col gap-2.5 my-6 text-xs text-white/70">
              <li>✓ Membres illimités</li>
              <li>✓ CDN Links permanents</li>
              <li>✓ Analytics & heatmaps</li>
              <li>✓ Présentation mode plein écran</li>
            </ul>

            <button
              onClick={() => navigate("/pricing")}
              className="mt-auto w-full inline-flex items-center justify-center gap-1.5 bg-[#FF6600] text-white rounded-full px-6 py-2.5 text-sm font-semibold hover:bg-[#E55A00] active:scale-[0.97] transition-all"
            >
              Passer au Pro
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card blanche — Gratuit */}
          <div className="bg-white rounded-[28px] p-8 md:p-10 flex flex-col">
            <h3 className="text-xl font-bold text-[#1A1A18] mb-2">Gratuit</h3>
            <p className="text-[#6B6967] text-sm mb-6">
              Pour découvrir BrandId et créer vos premiers brand books.
            </p>

            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-[48px] font-bold leading-none text-[#1A1A18]">0€</span>
              <span className="text-[#6B6967] text-sm">/ mois</span>
            </div>

            <div className="h-px bg-[rgba(0,0,0,0.06)] my-2" />

            <ul className="flex flex-col gap-2.5 my-6 text-xs text-[#6B6967]">
              <li>✓ 2 brand books</li>
              <li>✓ 2 membres</li>
              <li>✓ Page publique partageable</li>
              <li className="text-[#9E9A97]">✗ CDN Links</li>
              <li className="text-[#9E9A97]">✗ Analytics</li>
            </ul>

            <button
              onClick={() => navigate("/register")}
              className="mt-auto w-full inline-flex items-center justify-center gap-1.5 bg-transparent text-[#1A1A18] border-[0.5px] border-[rgba(0,0,0,0.10)] rounded-full px-6 py-2.5 text-sm font-medium hover:border-[rgba(0,0,0,0.16)] hover:bg-[rgba(0,0,0,0.02)] transition-colors"
            >
              Démarrer gratuitement
            </button>

            <p className="text-[11px] text-[#9E9A97] mt-4 text-center">
              Sans carte bancaire · Setup en 1 minute
            </p>
          </div>
        </div>
      </section>

      {/* ─── CTA FINAL pleine largeur ─────────────── */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 mt-6 mb-16">
        <button
          onClick={() => navigate("/register")}
          className="block w-full bg-[#1A1A18] text-white rounded-full px-10 py-5 text-base font-semibold hover:opacity-88 transition-opacity"
        >
          Créer votre brand book gratuitement
        </button>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
