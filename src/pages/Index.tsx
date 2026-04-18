import { useNavigate } from "react-router-dom";
import { ArrowRight, Edit3, Share2, CheckCircle2, Check, X } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

/**
 * Titan Pro landing — refonte 11 sections (atlassian.design inspired).
 * bg #EDEDEC, white floating cards rounded-[28px], pill buttons,
 * orange #FF6600 CTA only.
 */
const Index = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: "BrandId · Pour les Agences, Créatifs & Freelances",
    description:
      "BrandId transforme vos livrables en brand books web interactifs — publiés en un clic, mis à jour en temps réel, consultables partout.",
    robots: "index, follow",
  });

  const ctaPrimary =
    "inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#FF5A1F] to-[#FFA94D] text-white shadow-[0_8px_24px_-8px_rgba(255,90,31,0.55)] rounded-full px-7 py-3 text-sm font-semibold hover:from-[#F04B14] hover:to-[#FF9933] active:scale-[0.97] transition-all";
  const ctaGhost =
    "inline-flex items-center justify-center gap-1.5 bg-white text-[#1A1A18] border border-[rgba(0,0,0,0.12)] rounded-full px-7 py-3 text-sm font-semibold hover:border-[rgba(0,0,0,0.24)] hover:bg-[#F5F4F2] transition-colors";

  const avatarColors = ["#E8F4FF", "#FFF4E8", "#F0FFE8", "#FFE8F4", "#F4E8FF"];
  const avatarInitials = ["AK", "JM", "ST", "ND", "RP"];

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* ─── 2. HERO ────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 pt-16 md:pt-20 pb-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Col gauche */}
          <div className="lg:col-span-7">
            <span className="inline-block bg-[rgba(255,102,0,0.08)] text-[#FF6600] rounded-full px-3 py-1 text-xs font-medium mb-6">
              Pour les Agences, Créatifs & Freelances
            </span>

            <h1 className="text-[44px] md:text-[56px] lg:text-[64px] font-bold leading-[0.95] tracking-[-0.03em] text-[#1A1A18] mb-6">
              Votre brand book.
              <br />
              En un lien.
            </h1>

            <p className="text-base md:text-lg text-[#6B6967] leading-relaxed max-w-md mb-10">
              BrandId transforme vos livrables en brand books interactifs —
              publiés en un clic, mis à jour en temps réel, consultables partout.
            </p>

            <div className="flex flex-wrap gap-3">
              <button onClick={() => navigate("/register")} className={ctaPrimary}>
                Commencer gratuitement
                <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={() => navigate("/fonctionnalites")} className={ctaGhost}>
                Voir les fonctionnalités
              </button>
            </div>

            <div className="flex items-center gap-3 mt-10">
              <div className="flex -space-x-2">
                {avatarInitials.map((init, i) => (
                  <div
                    key={init}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-semibold text-[#1A1A18] ring-2 ring-[#EDEDEC]"
                    style={{ background: avatarColors[i] }}
                  >
                    {init}
                  </div>
                ))}
              </div>
              <span className="text-sm text-[#6B6967]">Adopté par 120+ agences</span>
            </div>
          </div>

          {/* Col droite — browser mockup */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-[28px] overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.08)]">
              {/* Browser bar */}
              <div className="bg-[#F5F4F2] px-5 py-3 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FFBD2E]" />
                  <span className="w-2 h-2 rounded-full bg-[#FF6159]" />
                  <span className="w-2 h-2 rounded-full bg-[#28C941]" />
                </div>
                <div className="bg-white rounded-full px-4 py-1.5 flex-1 text-[11px] text-[#9E9A97] font-mono truncate">
                  brandid.online/brand/gali-studio
                </div>
              </div>

              {/* Viewer simulé */}
              <div className="flex h-[380px]">
                {/* Sidebar */}
                <div className="w-48 bg-[#F5F4F2] p-4 flex flex-col">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#FF6600] flex items-center justify-center text-white text-xs font-bold">
                      C
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#1A1A18] leading-tight">
                        Celestino
                      </div>
                      <div className="text-[10px] text-[#9E9A97]">Tabac & Lifestyle</div>
                    </div>
                  </div>

                  <div className="text-[10px] uppercase tracking-wider text-[#9E9A97] mt-4 mb-2">
                    Chapitres
                  </div>

                  <div className="flex flex-col gap-1">
                    {[
                      { color: "#FF6600", label: "Identité", active: true },
                      { color: "#7C3AED", label: "Logo" },
                      { color: "#0891B2", label: "Couleurs" },
                      { color: "#16A34A", label: "Typographie" },
                      { color: "#F59E0B", label: "Ton de voix" },
                    ].map((c) => (
                      <div
                        key={c.label}
                        className={`flex items-center gap-2 py-1.5 px-2 rounded-lg text-xs ${
                          c.active
                            ? "bg-white text-[#1A1A18] font-medium"
                            : "text-[#6B6967]"
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ background: c.color }}
                        />
                        {c.label}
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto">
                    <div className="text-[10px] text-[#9E9A97]">Brand Score</div>
                    <div className="text-2xl font-bold text-[#FF6600] leading-none mb-1.5">
                      87
                    </div>
                    <div className="h-1.5 bg-[rgba(0,0,0,0.08)] rounded-full overflow-hidden">
                      <div className="h-full bg-[#FF6600] rounded-full" style={{ width: "87%" }} />
                    </div>
                  </div>
                </div>

                {/* Contenu */}
                <div className="flex-1 bg-white p-5">
                  <div className="text-[9px] uppercase tracking-wider text-[#9E9A97] mb-2">
                    Identité visuelle
                  </div>
                  <h3 className="text-xl font-bold text-[#1A1A18] mb-1">Couleurs</h3>
                  <span className="inline-block bg-[rgba(34,197,94,0.1)] text-[#16a34a] text-[10px] rounded-full px-2 py-0.5 mb-4">
                    Approuvé
                  </span>

                  <div className="text-[10px] font-semibold text-[#1A1A18] mb-2">
                    Design Tokens
                  </div>
                  <div className="flex gap-2 mb-3">
                    {["#FF6600", "#1A1A18", "#EDEDEC", "#6B6967"].map((c) => (
                      <div key={c} className="flex flex-col items-center gap-1">
                        <div
                          className="w-7 h-7 rounded-full"
                          style={{ background: c }}
                        />
                        <span className="text-[8px] text-[#9E9A97] font-mono">{c}</span>
                      </div>
                    ))}
                  </div>

                  <div className="h-px bg-[rgba(0,0,0,0.06)] my-3" />

                  <div className="text-[10px] font-semibold text-[#1A1A18] mb-1">
                    Typographie
                  </div>
                  <div className="text-xl font-bold text-[#1A1A18] leading-tight">
                    Geist · 400/600/800
                  </div>
                  <div className="text-[10px] text-[#9E9A97] font-mono mt-1">
                    font-family: 'Geist', sans-serif
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. STATS ROW ──────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[rgba(0,0,0,0.06)] rounded-[28px] overflow-hidden">
          {[
            { value: "120+", label: "Agences" },
            { value: "2 400", label: "Brand books" },
            { value: "18 500", label: "Liens partagés" },
            { value: "4,9/5", label: "Note moyenne" },
          ].map((s) => (
            <div key={s.label} className="bg-white px-6 md:px-10 py-8">
              <div className="text-3xl md:text-4xl font-bold text-[#1A1A18] tracking-tight">
                {s.value}
              </div>
              <div className="text-sm text-[#9E9A97] mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 4. FONDATIONS VISUELLES ───────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A18] tracking-tight max-w-lg">
            Tout ce qu'un brand book professionnel doit contenir.
          </h2>
          <button
            onClick={() => navigate("/fonctionnalites")}
            className="text-sm text-[#FF6600] font-medium hover:underline"
          >
            Voir toutes les fonctionnalités →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1 — Couleurs */}
          <div className="bg-white rounded-[24px] p-6">
            <div className="h-36 bg-[#F5F4F2] rounded-xl mb-5 p-4 flex flex-wrap gap-2 content-center">
              {["#FF6600", "#1A1A18", "#7C3AED", "#0891B2", "#16A34A", "#F59E0B", "#EC4899", "#6B6967"].map(
                (c) => (
                  <div key={c} className="w-8 h-8 rounded-full" style={{ background: c }} />
                ),
              )}
            </div>
            <h3 className="text-base font-semibold text-[#1A1A18] mb-1">Couleurs & Tokens</h3>
            <p className="text-sm text-[#9E9A97]">Palette, contraste WCAG, export CSS/JSON</p>
          </div>

          {/* Card 2 — Typographie */}
          <div className="bg-white rounded-[24px] p-6">
            <div className="h-36 bg-[#F5F4F2] rounded-xl mb-5 p-4 flex flex-col justify-center">
              <span className="text-5xl font-bold text-[#1A1A18] leading-none">Aa</span>
              <span className="text-xs text-[#9E9A97] mt-2">Geist · Inter · Playfair</span>
            </div>
            <h3 className="text-base font-semibold text-[#1A1A18] mb-1">Typographie</h3>
            <p className="text-sm text-[#9E9A97]">Scale, specimen, CSS snippet</p>
          </div>

          {/* Card 3 — Iconographie */}
          <div className="bg-white rounded-[24px] p-6">
            <div className="h-36 bg-[#F5F4F2] rounded-xl mb-5 p-4 grid grid-cols-4 gap-2 content-center">
              {Array.from({ length: 16 }).map((_, i) => {
                const ops = [1, 0.4, 0.15, 1, 0.4, 1, 0.15, 0.4, 1, 0.4, 0.15, 1, 0.4, 1, 0.15, 1];
                return (
                  <div
                    key={i}
                    className="w-3.5 h-3.5 rounded-full bg-[#1A1A18]"
                    style={{ opacity: ops[i] }}
                  />
                );
              })}
            </div>
            <h3 className="text-base font-semibold text-[#1A1A18] mb-1">Iconographie</h3>
            <p className="text-sm text-[#9E9A97]">Bibliothèque SVG, export, règles d'usage</p>
          </div>

          {/* Card 4 — Composants */}
          <div className="bg-white rounded-[24px] p-6">
            <div className="h-36 bg-[#F5F4F2] rounded-xl mb-5 p-4 flex flex-col gap-2 justify-center">
              <div className="bg-[#FF6600] rounded-full h-8 w-28 text-white text-xs flex items-center justify-center font-medium">
                Bouton primaire
              </div>
              <div className="bg-white border border-[rgba(0,0,0,0.1)] rounded-full h-7 w-full px-3 text-xs text-[#9E9A97] flex items-center">
                Champ de saisie...
              </div>
              <span className="bg-[rgba(34,197,94,0.1)] text-[#16a34a] rounded-full px-3 h-5 text-[10px] inline-flex items-center w-fit">
                Approuvé
              </span>
            </div>
            <h3 className="text-base font-semibold text-[#1A1A18] mb-1">Composants</h3>
            <p className="text-sm text-[#9E9A97]">Do/Don't, variants, status badges</p>
          </div>
        </div>
      </section>

      {/* ─── 5. WHAT'S NEW ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="bg-white rounded-[28px] px-6 md:px-10 py-16">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-[#1A1A18] tracking-tight">
              Dernières fonctionnalités
            </h2>
            <button
              onClick={() => navigate("/changelog")}
              className="text-sm text-[#FF6600] font-medium hover:underline"
            >
              Voir le changelog →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                pill: "NOUVEAU",
                pillBg: "rgba(139,92,246,0.1)",
                pillColor: "#7c3aed",
                title: "Design Tokens 3 couches",
                desc: "Reference, Semantic, Component. Export CSS et JSON Style Dictionary.",
                version: "v5.1 · Avril 2026",
              },
              {
                pill: "AMÉLIORÉ",
                pillBg: "rgba(255,102,0,0.1)",
                pillColor: "#FF6600",
                title: "Partage client en 1 clic",
                desc: "Page publique sans compte. Validation de sections inline.",
                version: "v5.0 · Mars 2026",
              },
              {
                pill: "LIVRÉ",
                pillBg: "rgba(22,163,74,0.1)",
                pillColor: "#16a34a",
                title: "Blocs Do/Don't",
                desc: "Documentez l'usage correct de vos éléments visuels.",
                version: "v4.8 · Février 2026",
              },
            ].map((c) => (
              <div key={c.title} className="bg-[#F5F4F2] rounded-[20px] p-6">
                <span
                  className="inline-block rounded-full text-xs px-2 py-0.5 mb-4 font-medium"
                  style={{ background: c.pillBg, color: c.pillColor }}
                >
                  {c.pill}
                </span>
                <h3 className="text-base font-semibold text-[#1A1A18] mb-2">{c.title}</h3>
                <p className="text-sm text-[#9E9A97] leading-relaxed">{c.desc}</p>
                <div className="text-xs text-[#9E9A97] mt-4">{c.version}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 6. WORKFLOW ───────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-[#1A1A18] tracking-tight mb-4">
          De la création à la validation client
        </h2>
        <p className="text-center text-base md:text-lg text-[#9E9A97] max-w-xl mx-auto mb-16">
          Pensé pour les agences créatives qui veulent livrer plus vite, garder
          l'historique propre, et faire valider sans friction.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {[
            {
              num: "01",
              icon: <Edit3 className="w-5 h-5" />,
              title: "Créez votre brand book",
              desc: "Choisissez un template, remplissez vos chapitres (couleurs, typo, composants, tone of voice) en quelques minutes.",
            },
            {
              num: "02",
              icon: <Share2 className="w-5 h-5" />,
              title: "Publiez en un lien",
              desc: "Un lien unique brandid.online/p/[token]. Votre client accède sans créer de compte.",
            },
            {
              num: "03",
              icon: <CheckCircle2 className="w-5 h-5" />,
              title: "Validez ensemble",
              desc: "Le client approuve chaque section. Vous suivez les validations en temps réel. Brand Score automatique.",
            },
          ].map((s) => (
            <div
              key={s.num}
              className="bg-white rounded-[24px] p-8 relative overflow-hidden"
            >
              <span className="absolute top-2 right-4 text-[80px] font-bold text-[rgba(0,0,0,0.04)] leading-none">
                {s.num}
              </span>
              <div className="w-11 h-11 rounded-full bg-[rgba(255,102,0,0.08)] mb-5 flex items-center justify-center text-[#FF6600] relative">
                {s.icon}
              </div>
              <h3 className="text-lg font-semibold text-[#1A1A18] mb-2 relative">
                {s.title}
              </h3>
              <p className="text-sm text-[#9E9A97] leading-relaxed relative">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 7. TÉMOIGNAGE ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="bg-white rounded-[28px] px-6 md:px-12 lg:px-16 py-12 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <img
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80"
                className="rounded-[20px] h-[400px] w-full object-cover"
                alt="Équipe créative en réunion"
                loading="lazy"
              />
            </div>
            <div>
              <div className="text-6xl text-[rgba(0,0,0,0.06)] font-serif leading-none mb-4">
                «
              </div>
              <p className="text-lg md:text-xl font-medium text-[#1A1A18] leading-relaxed mb-8">
                BrandId nous a permis de livrer des chartes graphiques
                professionnelles à nos clients en 2 fois moins de temps.
                La validation en ligne a transformé notre workflow.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#E8F4FF] text-[#1A1A18] font-bold flex items-center justify-center">
                  AK
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#1A1A18]">Amina Koné</div>
                  <div className="text-xs text-[#9E9A97]">
                    Directrice créative · Studio AK · Abidjan
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 8. POUR QUI ───────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-[#1A1A18] tracking-tight mb-4">
          Conçu pour les professionnels du créatif
        </h2>
        <p className="text-center text-base text-[#9E9A97] max-w-xl mx-auto mb-16">
          BrandId s'adresse aux équipes créatives qui veulent professionnaliser
          la livraison de marque sans complexifier leur workflow.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: "01",
              img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80",
              alt: "Agence créative",
              title: "Agences créatives",
              desc: "Livrez des chartes graphiques professionnelles, gérez plusieurs clients, facturez plus vite.",
            },
            {
              num: "02",
              img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
              alt: "Freelance designer",
              title: "Freelances & DAM",
              desc: "Un espace professionnel pour présenter votre travail et obtenir les validations.",
            },
            {
              num: "03",
              img: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=600&q=80",
              alt: "Équipe design",
              title: "Équipes design",
              desc: "Centralisez vos design tokens, composants et guidelines dans un seul outil accessible.",
            },
          ].map((p) => (
            <div key={p.num} className="bg-white rounded-[24px] overflow-hidden">
              <img src={p.img} className="h-48 w-full object-cover" alt={p.alt} loading="lazy" />
              <div className="p-8">
                <div className="text-xs text-[#9E9A97] mb-3">{p.num}</div>
                <h3 className="text-lg font-semibold text-[#1A1A18] mb-2">{p.title}</h3>
                <p className="text-sm text-[#9E9A97] leading-relaxed">{p.desc}</p>
                <button
                  onClick={() => navigate("/fonctionnalites")}
                  className="text-sm text-[#FF6600] font-medium mt-6 block hover:underline"
                >
                  En savoir plus →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── 9. PRICING ────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-[#1A1A18] tracking-tight mb-4">
          Un prix simple. Sans surprise.
        </h2>
        <p className="text-center text-base text-[#9E9A97] max-w-xl mx-auto mb-12">
          Commencez gratuitement. Passez au Pro quand vous êtes prêt à scaler.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Plan Gratuit */}
          <div className="bg-white rounded-[28px] p-10">
            <div className="text-sm uppercase tracking-wide text-[#9E9A97] mb-4">Gratuit</div>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-bold text-[#1A1A18]">0€</span>
              <span className="text-sm text-[#9E9A97]">/mois</span>
            </div>
            <div className="h-px bg-[rgba(0,0,0,0.06)] my-8" />
            <ul className="flex flex-col gap-3 text-sm text-[#6B6967]">
              {[
                "2 brand books",
                "2 membres par workspace",
                "Page publique partageable",
                "Brand Score automatique",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#16a34a] shrink-0" />
                  {f}
                </li>
              ))}
              {["CDN Links", "Analytics"].map((f) => (
                <li key={f} className="flex items-center gap-2 opacity-50">
                  <X className="w-4 h-4 text-[#9E9A97] shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => navigate("/register")}
              className={`${ctaGhost} mt-8 w-full`}
            >
              Commencer gratuitement
            </button>
          </div>

          {/* Plan Pro */}
          <div className="bg-[#1A1A18] rounded-[28px] p-10 relative overflow-hidden">
            <span className="absolute top-6 right-6 bg-[rgba(255,102,0,0.15)] text-[#FF6600] rounded-full text-xs px-3 py-1 font-medium">
              Recommandé
            </span>
            <div className="text-sm uppercase tracking-wide text-white/50 mb-4">Pro</div>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-bold text-white">10€</span>
              <span className="text-sm text-white/50">/mois · ou 6€ annuel</span>
            </div>
            <div className="h-px bg-white/10 my-8" />
            <ul className="flex flex-col gap-3 text-sm text-white/80">
              {[
                "Brand books illimités",
                "Membres illimités",
                "CDN Links permanents",
                "Analytics & heatmaps",
                "Export CSS / JSON tokens",
                "Blocs composants & patterns",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4ade80] shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => navigate("/pricing")}
              className={`${ctaPrimary} mt-8 w-full`}
            >
              Passer au Pro →
            </button>
          </div>
        </div>
      </section>

      {/* ─── 10. CTA FINAL ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 pb-20">
        <div className="bg-white rounded-[28px] px-6 md:px-20 py-16 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-[#1A1A18] tracking-tight mb-4 leading-[1.05]">
            Créez votre premier brand book en 5 minutes.
          </h2>
          <p className="text-base md:text-lg text-[#9E9A97] mb-10">
            Gratuit · Sans carte bancaire · Sans installation
          </p>
          <button
            onClick={() => navigate("/register")}
            className={`${ctaPrimary} px-10 py-4 text-base`}
          >
            Commencer gratuitement
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
