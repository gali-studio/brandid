import { Link, useNavigate } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const Index = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: "BrandId · Pour les Agences, Créatifs & Freelances",
    description: "BrandId transforme vos livrables en brand books web interactifs — publiés en un clic, mis à jour en temps réel, consultables partout.",
    robots: "index, follow",
  });

  return (
    <div className="min-h-screen bg-surface">
      <PublicNavbar />

      {/* ─── SECTION 1 — HERO ─── */}
      <section className="bg-surface pt-32 pb-32">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Left */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full mb-8">
              <span className="text-xs font-bold uppercase tracking-[0.05em] text-on-surface-variant">Adopté par 120+ agences</span>
            </div>

            <h1 className="text-6xl md:text-7xl font-extrabold tracking-[-0.02em] leading-[1.05] mb-8 text-foreground">
              Votre brand book{" "}
              <span className="text-primary-container">en un lien.</span>
              <br />
              Approuvé en 24h.
            </h1>

            <p className="text-xl text-on-surface-variant leading-[1.6] mb-10 max-w-lg">
              BrandId transforme vos livrables en brand books interactifs — publiés en un clic, consultables partout.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="bg-gradient-to-br from-primary to-primary-container text-on-primary px-8 py-4 rounded-[14px] font-bold shadow-lg active:scale-95 transition-transform duration-200"
              >
                Commencer gratuitement
              </Link>
              <Link
                to="/fonctionnalites"
                className="bg-surface-container-highest text-foreground px-8 py-4 rounded-[14px] font-bold transition-colors hover:bg-surface-container-high"
              >
                Voir les fonctionnalités
              </Link>
            </div>
          </div>

          {/* Right — Mockup */}
          <div className="lg:col-span-6 relative">
            <div className="bg-surface-container-lowest rounded-2xl shadow-[0_12px_40px_rgba(28,27,27,0.08)] overflow-hidden">
              {/* Browser bar */}
              <div className="bg-surface-container-low px-4 py-3 rounded-t-2xl flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-foreground/20" />
                  <div className="w-3 h-3 rounded-full bg-foreground/20" />
                  <div className="w-3 h-3 rounded-full bg-foreground/20" />
                </div>
                <div className="flex-1 bg-surface-container-highest rounded-lg px-3 py-1 text-[10px] text-foreground/40">brandid.online/brand/gali-studio</div>
              </div>
              {/* Viewer mockup */}
              <div className="flex h-[400px]">
                <div className="w-[200px] bg-surface-container-low p-4 hidden sm:block">
                  <div className="text-[10px] font-bold uppercase tracking-[0.05em] text-foreground/40 mb-3">Chapitres</div>
                  {["Identité", "Logo", "Couleurs", "Typographie", "Ton de voix"].map((ch, i) => (
                    <div key={ch} className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs mb-1 ${i === 0 ? "bg-surface-container-lowest font-semibold text-foreground" : "text-foreground/50"}`}>
                      <span className="w-2 h-2 rounded-full" style={{ background: ["#ff6600", "#7C3AED", "#0891B2", "#16A34A", "#D97706"][i] }} />
                      {ch}
                    </div>
                  ))}
                  <div className="mt-4 pt-3">
                    <div className="text-[10px] text-foreground/40 mb-1">Brand Score</div>
                    <div className="text-2xl font-extrabold text-primary-container">87</div>
                    <div className="h-1 bg-surface-container-high rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-primary-container rounded-full" style={{ width: "87%" }} />
                    </div>
                  </div>
                </div>
                <div className="flex-1 bg-surface p-6">
                  <div className="inline-flex items-center gap-1.5 bg-primary-container/10 text-primary-container px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.05em] mb-3">
                    Identité
                  </div>
                  <div className="text-lg font-bold text-foreground mb-4">Positionnement stratégique</div>
                  <div className="bg-surface-container-lowest rounded-xl p-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)] mb-3">
                    <div className="text-xs font-semibold mb-1.5">Mission & Vision</div>
                    <div className="text-xs text-foreground/60 leading-[1.6]">Permettre à chaque agence africaine de livrer des chartes graphiques professionnelles.</div>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl p-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
                    <div className="text-xs font-semibold mb-2">Palette de couleurs</div>
                    <div className="flex gap-2">
                      {["#FF6600", "#1c1b1b", "#5a4136", "#e5e2e1"].map((c) => (
                        <div key={c} className="w-8 h-8 rounded-lg" style={{ background: c }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-6 -right-6 bg-surface-container-lowest rounded-2xl shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-container text-on-primary rounded-full flex items-center justify-center text-lg">✓</div>
              <div>
                <div className="text-foreground font-bold text-xs">Approuvé par le client</div>
                <div className="text-on-surface-variant text-[10px]">il y a 2h</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2 — SOCIAL PROOF ─── */}
      <section className="bg-surface-container-low py-24">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-12">
          {[
            { val: "120+", label: "Agences" },
            { val: "2 400", label: "Brand books" },
            { val: "18 500", label: "Liens" },
            { val: "4,9/5", label: "Note" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-4xl font-extrabold tracking-[-0.02em] text-foreground">{s.val}</div>
              <div className="text-sm font-bold uppercase tracking-[0.05em] text-on-surface-variant mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── SECTION 3 — FEATURES BENTO ─── */}
      <section className="bg-surface py-32">
        <div className="max-w-7xl mx-auto px-8">
          <h2 className="text-4xl font-extrabold tracking-[-0.02em] mb-16 max-w-xl text-foreground">
            Des fonctionnalités conçues pour la précision créative.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: "🖥", title: "Brand book digital", desc: "Viewer interactif, navigation fluide, lecture immersive. Chaque chapitre est une expérience." },
              { icon: "✓", title: "Score de complétude", desc: "Score automatique 0→100. Identifiez les sections manquantes en un coup d'œil." },
              { icon: "⚡", title: "Validation client rapide", desc: "Commentaires par section, statuts temps réel. Approuvé en 24h, pas en 2 semaines." },
            ].map((f) => (
              <div key={f.title} className="group bg-surface-container-lowest rounded-xl p-10 hover:bg-white transition-all duration-300 shadow-[0_12px_40px_rgba(28,27,27,0.04)] h-[420px] flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-primary-container/10 text-primary-container rounded-xl flex items-center justify-center mb-8 text-2xl group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{f.title}</h3>
                  <p className="text-sm text-foreground/60 leading-[1.6]">{f.desc}</p>
                </div>
                {/* Decorative element */}
                <div className="h-2 w-16 bg-surface-container-high rounded-full mt-8 group-hover:bg-primary-container/20 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 4 — ROI ─── */}
      <section className="bg-inverse-surface py-32">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <h2 className="text-5xl font-extrabold tracking-[-0.02em] text-white leading-tight">
            Des métriques réelles pour les Agences, Créatifs & Freelances
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { val: "-67%", label: "Temps en allers-retours" },
              { val: "×3", label: "Productivité projet" },
            ].map((m) => (
              <div key={m.val} className="bg-white/5 rounded-2xl p-8">
                <div className="text-5xl font-black text-primary-container tracking-[-0.02em]">{m.val}</div>
                <div className="text-sm font-bold uppercase tracking-[0.05em] text-white/60 mt-2">{m.label}</div>
              </div>
            ))}
            <div className="md:col-span-2 bg-white/5 rounded-2xl p-8">
              <div className="text-5xl font-black text-primary-container tracking-[-0.02em]">24h</div>
              <div className="text-sm font-bold uppercase tracking-[0.05em] text-white/60 mt-2">Délai moyen de validation client</div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5 — CTA FINAL ─── */}
      <section className="bg-surface-container-low py-32">
        <div className="max-w-7xl mx-auto px-8">
          <div className="bg-surface-container-lowest rounded-[2.5rem] p-16 text-center shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
            {/* Avatars */}
            <div className="flex justify-center -space-x-4 mb-4">
              {[
                { initials: "GE", bg: "bg-primary-container" },
                { initials: "AM", bg: "bg-[#7C3AED]" },
                { initials: "KD", bg: "bg-[#0891B2]" },
                { initials: "FT", bg: "bg-success" },
              ].map((a, i) => (
                <div key={a.initials} className={`w-10 h-10 rounded-full ${a.bg} flex items-center justify-center text-on-primary text-xs font-bold ring-2 ring-surface-container-lowest`} style={{ zIndex: 4 - i }}>
                  {a.initials}
                </div>
              ))}
            </div>
            <div className="text-primary-container text-lg mb-2">★★★★★</div>
            <h2 className="text-5xl font-extrabold tracking-[-0.02em] mt-8 text-foreground">Adoptez BrandId dès aujourd'hui</h2>
            <p className="text-foreground/60 text-lg max-w-xl mx-auto mt-4 mb-10 leading-[1.6]">
              Créez votre premier brand book en ligne en moins d'une heure.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Link
                to="/register"
                className="bg-foreground text-surface px-10 py-5 rounded-2xl font-bold active:scale-95 transition-transform duration-200"
              >
                Commencer gratuitement
              </Link>
              <Link
                to="/login"
                className="bg-white text-foreground px-10 py-5 rounded-2xl font-bold ring-1 ring-foreground/[0.08]"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
