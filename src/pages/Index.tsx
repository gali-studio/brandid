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
    <div className="min-h-screen bg-background">
      <PublicNavbar />

      {/* ─── HERO ─── */}
      <section className="bg-card border-b border-border" style={{ padding: "80px 0 72px", textAlign: "center", borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[560px] px-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-foreground border border-brand-border px-3.5 py-1 text-[12px] font-semibold mb-5">
            ✦ Déjà adopté par des agences exigeantes · 4,9/5
          </div>
          <h1 className="text-[42px] font-bold leading-[1.1] text-foreground mb-4" style={{ letterSpacing: "-0.03em" }}>
            Votre charte graphique.<br />En un lien.<br />Approuvée en <span className="text-primary">24h.</span>
          </h1>
          <p className="text-[16px] text-muted-foreground max-w-[520px] mx-auto mb-8">
            BrandId transforme vos livrables en brand books web interactifs — publiés en un clic, mis à jour en temps réel, consultables partout.
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            <Link to="/register" className="inline-flex items-center gap-1.5 px-7 py-3.5 bg-primary text-primary-foreground rounded-[10px] text-[15px] font-semibold hover:opacity-90 transition-opacity">
              ✦ Commencer gratuitement →
            </Link>
            <Link to="/fonctionnalites" className="inline-flex items-center gap-1.5 px-7 py-3.5 bg-transparent text-foreground border border-border rounded-[10px] text-[15px] font-medium hover:border-primary hover:text-primary transition-colors" style={{ borderWidth: "0.5px" }}>
              Voir les fonctionnalités →
            </Link>
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">Gratuit · Sans carte bancaire · Sans engagement</p>

          {/* MOCKUP */}
          <div className="mt-12 bg-foreground rounded-2xl p-[18px] max-w-[860px] mx-auto border border-muted-foreground/20" style={{ borderWidth: "0.5px" }}>
            <div className="grid rounded-[10px] overflow-hidden" style={{ gridTemplateColumns: "210px 1fr", minHeight: 280 }}>
              {/* Sidebar mockup */}
              <div className="bg-card p-3.5 border-r border-border hidden sm:block">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">Chapitres</div>
                <div className="flex flex-col gap-0.5">
                  {[
                    { name: "Identité", color: "hsl(var(--primary))", active: true },
                    { name: "Logo", color: "#7C3AED" },
                    { name: "Couleurs", color: "#0891B2" },
                    { name: "Typographie", color: "hsl(var(--success))" },
                    { name: "Ton de voix", color: "hsl(var(--warning))" },
                  ].map((ch) => (
                    <div key={ch.name} className={`flex items-center gap-2 px-2.5 py-[7px] rounded-[7px] text-[12px] ${ch.active ? "bg-accent font-semibold text-accent-foreground" : "text-muted-foreground"}`}>
                      <span className="w-[7px] h-[7px] rounded-full shrink-0" style={{ background: ch.color }} />
                      {ch.name}
                    </div>
                  ))}
                </div>
                <div className="mt-3.5 pt-3 border-t border-border">
                  <div className="text-[10px] text-muted-foreground mb-1">Brand Score</div>
                  <div className="text-[22px] font-bold text-primary">87/100</div>
                  <div className="h-[5px] bg-secondary rounded-sm mt-1.5 overflow-hidden">
                    <div className="h-full bg-primary rounded-sm" style={{ width: "87%" }} />
                  </div>
                </div>
              </div>
              {/* Content mockup */}
              <div className="bg-muted p-5">
                <div className="flex justify-between items-center mb-3.5">
                  <div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-accent text-accent-foreground px-2 py-0.5 text-[10px] font-semibold mb-1.5">● Identité</div>
                    <div className="text-[17px] font-semibold text-foreground">Positionnement stratégique</div>
                  </div>
                  <div className="inline-flex items-center rounded-full bg-success/10 text-success px-2 py-0.5 text-[11px] font-medium">✓ Validé</div>
                </div>
                <div className="bg-card border border-border rounded-[10px] p-3.5 mb-2.5" style={{ borderWidth: "0.5px" }}>
                  <div className="text-[12px] font-semibold mb-1.5 text-foreground">Mission & Vision</div>
                  <div className="text-[12px] text-muted-foreground leading-relaxed">Permettre à chaque agence africaine de livrer des chartes graphiques professionnelles, accessibles et durables.</div>
                </div>
                <div className="bg-card border border-border rounded-[10px] p-3.5" style={{ borderWidth: "0.5px" }}>
                  <div className="text-[12px] font-semibold mb-2 text-foreground">Palette de couleurs</div>
                  <div className="flex gap-1.5">
                    {["hsl(var(--primary))", "#0A0A0A", "#374151", "#F9FAFB"].map((c, i) => (
                      <div key={i} className="w-[30px] h-[30px] rounded-md" style={{ background: c, border: i === 3 ? "1px solid hsl(var(--border))" : "none" }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SOCIAL PROOF ─── */}
      <section className="bg-secondary border-y border-border py-6" style={{ borderWidth: "0.5px" }}>
        <div className="flex justify-center gap-12 flex-wrap">
          {[
            { val: "120+", label: "Agences inscrites", orange: true },
            { val: "2 400", label: "Brand books créés" },
            { val: "18 500", label: "Liens partagés" },
            { val: "4,9/5", label: "Note clients", green: true },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className={`text-[26px] font-bold ${s.orange ? "text-primary" : s.green ? "text-success" : "text-foreground"}`}>{s.val}</div>
              <div className="text-[12px] text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES 3 COL ─── */}
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1080px] px-6 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Pourquoi BrandId</div>
          <h2 className="text-[28px] font-bold text-foreground max-w-[520px] mx-auto mb-10" style={{ letterSpacing: "-0.02em" }}>
            Tout ce dont une agence professionnelle a besoin
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: "🔗", bg: "bg-accent", title: "Un brand book en ligne, toujours à jour", desc: "Centralisez votre charte graphique digitale dans une URL unique et permanente. Modifiez vos assets en temps réel — le lien reste identique." },
              { icon: "📊", bg: "bg-purple-soft", title: "Score de complétude en temps réel", desc: "Optimisez votre brand book grâce à un score automatique de qualité. Identifiez instantanément les sections manquantes." },
              { icon: "✓", bg: "bg-success/10", title: "Validation client rapide et centralisée", desc: "Accélérez vos livraisons : commentaires par section, statuts en temps réel, historique clair. Réduisez les allers-retours." },
            ].map((f) => (
              <div key={f.title} className="bg-card border border-border rounded-[14px] p-6 text-left" style={{ borderWidth: "0.5px" }}>
                <div className={`w-11 h-11 rounded-xl ${f.bg} flex items-center justify-center text-[20px] mb-3.5`}>{f.icon}</div>
                <h3 className="text-[18px] font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-[14px] text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURE VIEWER ─── */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
            {/* Left mockup */}
            <div className="bg-card border border-border rounded-[14px] p-5" style={{ borderWidth: "0.5px" }}>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Aperçu · GALI STUDIO</div>
              <div className="flex flex-col gap-[7px]">
                {[
                  { name: "Identité", color: "hsl(var(--primary))", status: "✓ Validé", statusClass: "bg-success/10 text-success" },
                  { name: "Logo", color: "#7C3AED", status: "En cours", statusClass: "bg-warning/10 text-warning", active: true },
                  { name: "Typographie", color: "hsl(var(--success))", status: "À corriger", statusClass: "bg-error/10 text-error" },
                ].map((r) => (
                  <div key={r.name} className={`flex items-center justify-between px-3 py-2.5 rounded-lg ${r.active ? "bg-accent border border-brand-border" : "bg-muted"}`} style={{ borderWidth: r.active ? "0.5px" : 0 }}>
                    <div className="flex items-center gap-2">
                      <span className="w-[7px] h-[7px] rounded-full" style={{ background: r.color }} />
                      <span className={`text-[13px] ${r.active ? "text-accent-foreground font-semibold" : "text-foreground"}`}>{r.name}</span>
                    </div>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${r.statusClass}`}>{r.status}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3.5 pt-3 border-t border-border flex items-center justify-between">
                <span className="text-[12px] text-muted-foreground">Brand Score</span>
                <span className="text-[18px] font-bold text-primary">87/100</span>
              </div>
              <div className="h-[5px] bg-secondary rounded-sm mt-1.5 overflow-hidden">
                <div className="h-full bg-primary rounded-sm" style={{ width: "87%" }} />
              </div>
            </div>
            {/* Right text */}
            <div>
              <div className="inline-flex rounded-full bg-accent text-accent-foreground border border-brand-border px-3 py-1 text-[12px] font-medium mb-4">Viewer éditorial</div>
              <h2 className="text-[28px] font-bold text-foreground mb-3" style={{ letterSpacing: "-0.02em" }}>Une expérience de brand book premium</h2>
              <p className="text-[15px] text-muted-foreground leading-relaxed mb-5">
                Offrez un brand book interactif avec navigation fluide, contenus structurés, lecture intuitive. Transformez vos chartes en outils de référence.
              </p>
              <div className="flex flex-col gap-2.5">
                {["Navigation par chapitres avec scroll-spy", "Brand Score calculé en temps réel (0 → 100)", "Validation section par section avec commentaires", "Mode présentation plein écran"].map((t) => (
                  <div key={t} className="flex items-center gap-2.5 text-[14px] text-muted-foreground">
                    <span className="w-5 h-5 min-w-[20px] rounded-full bg-success/10 flex items-center justify-center text-[11px] text-success">✓</span>
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FEATURE ASSETS ─── */}
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
            <div>
              <div className="inline-flex rounded-full bg-purple-soft text-[#5B21B6] px-3 py-1 text-[12px] font-medium mb-4">Assets Hub · DAM intégré</div>
              <h2 className="text-[28px] font-bold text-foreground mb-3" style={{ letterSpacing: "-0.02em" }}>Gestion d'assets centralisée et sécurisée</h2>
              <p className="text-[15px] text-muted-foreground leading-relaxed mb-5">
                Regroupez tous vos fichiers dans un DAM intégré : logos, typographies, palettes, vidéos, guidelines PDF. Versionning automatique.
              </p>
              <div className="flex flex-col gap-2.5">
                {["Upload tous formats (SVG, PNG, AI, PDF, MP4, ZIP…)", "Versionning automatique des assets", "Live CDN Links — l'URL ne change jamais", "Expiration et alertes de renouvellement"].map((t) => (
                  <div key={t} className="flex items-center gap-2.5 text-[14px] text-muted-foreground">
                    <span className="w-5 h-5 min-w-[20px] rounded-full bg-success/10 flex items-center justify-center text-[11px] text-success">✓</span>
                    {t}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { icon: "🎨", name: "Logo couleur", badge: "SVG v3", badgeClass: "bg-success/10 text-success" },
                { icon: "⬜", name: "Logo blanc", badge: "PNG v2", badgeClass: "bg-success/10 text-success", dark: true },
                { icon: "🔤", name: "Police", badge: "WOFF2", badgeClass: "bg-purple-soft text-[#5B21B6]" },
                { icon: "🎨", name: "Palette", badge: "ASE", badgeClass: "bg-warning/10 text-warning" },
                { icon: "⚠", name: "Bannière", badge: "Expire J+3", badgeClass: "bg-error/10 text-error" },
                { icon: "📄", name: "Guidelines", badge: "PDF v1", badgeClass: "bg-info/10 text-info" },
              ].map((a) => (
                <div key={a.name} className="bg-card border border-border rounded-[14px] p-3.5 text-center" style={{ borderWidth: "0.5px" }}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-[16px] mx-auto mb-2 ${a.dark ? "bg-foreground" : "bg-accent"}`}>{a.icon}</div>
                  <div className="text-[12px] font-semibold text-foreground">{a.name}</div>
                  <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-semibold ${a.badgeClass}`}>{a.badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── FEATURE CDN ─── */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
            {/* Code mockup */}
            <div className="bg-[#1E1E1E] rounded-[14px] p-6 font-mono">
              <div className="flex gap-1.5 mb-4">
                <div className="w-[11px] h-[11px] rounded-full bg-[#FF5F57]" />
                <div className="w-[11px] h-[11px] rounded-full bg-[#FEBC2E]" />
                <div className="w-[11px] h-[11px] rounded-full bg-[#28C840]" />
              </div>
              <div className="text-[11px] text-muted-foreground mb-1.5"># URL permanente</div>
              <div className="text-[13px] text-[#D4D4D4]">cdn.brandid.online/<span className="text-primary">gali-studio</span>/logo.svg</div>
              <div className="text-[12px] text-[#6A9955] mt-1.5">→ résout vers logo_v3.svg automatiquement</div>
              <div className="mt-3.5 p-2.5 bg-[#2D2D2D] rounded-lg border-l-[3px] border-success">
                <div className="text-[12px] text-[#D4D4D4]">✓ Synchronisé en temps réel</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">logo_orange_v3.svg · 24 Ko · Remplacé il y a 2j</div>
              </div>
              <div className="mt-2.5 p-2.5 bg-[#2D2D2D] rounded-lg">
                <div className="text-[11px] text-muted-foreground mb-1.5">Utilisé depuis</div>
                <div className="flex gap-1.5 flex-wrap">
                  {["figma.com", "canva.com", "webflow.io"].map((d) => (
                    <span key={d} className="px-2 py-0.5 bg-[#333] text-[#D4D4D4] rounded text-[11px]">{d}</span>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <div className="inline-flex rounded-full bg-accent text-accent-foreground border border-brand-border px-3 py-1 text-[12px] font-medium mb-4">Live CDN Links ✦ Pro</div>
              <h2 className="text-[28px] font-bold text-foreground mb-3" style={{ letterSpacing: "-0.02em" }}>URLs dynamiques pour vos assets</h2>
              <p className="text-[15px] text-muted-foreground leading-relaxed mb-5">
                Chaque asset dispose d'une URL permanente. Remplacez un fichier sans casser les liens : vos designers, développeurs et outils restent synchronisés.
              </p>
              <div className="flex flex-col gap-2.5">
                {["URL permanente par type d'asset", "Mise à jour automatique dès qu'un asset est remplacé", "Compatible Figma · Canva · Webflow · code"].map((t) => (
                  <div key={t} className="flex items-center gap-2.5 text-[14px] text-muted-foreground">
                    <span className="w-5 h-5 min-w-[20px] rounded-full bg-accent flex items-center justify-center text-[11px] text-accent-foreground">✓</span>
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ROI ─── */}
      <section className="bg-foreground py-16 text-center">
        <div className="mx-auto max-w-[1080px] px-6">
          <h2 className="text-[34px] font-bold text-primary-foreground max-w-[600px] mx-auto mb-2.5" style={{ letterSpacing: "-0.02em" }}>
            Un brand book qui crée de la valeur business
          </h2>
          <p className="text-[15px] text-muted-foreground max-w-[560px] mx-auto mb-3">Un brand book professionnel en ligne permet de :</p>
          <div className="inline-flex flex-col items-start gap-2 mx-auto mb-10 text-left">
            {["Réduire les cycles de validation", "Améliorer la collaboration client", "Augmenter la perception de valeur de vos prestations", "Standardiser vos livrables à grande échelle"].map((t) => (
              <div key={t} className="flex items-center gap-2.5 text-[14px] text-[#D1D5DB]">
                <span className="text-primary">→</span>{t}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 max-w-[840px] mx-auto mb-10" style={{ gap: 1 }}>
            {[
              { val: "−67%", title: "de temps perdu en allers-retours", desc: "Centralisation des feedbacks, validation plus rapide.", radius: "rounded-[14px] md:rounded-r-none" },
              { val: "×3", title: "en productivité projet", desc: "Passez d'une charte PDF à un brand book digital en quelques heures.", radius: "" },
              { val: "24h", title: "de délai moyen de validation", desc: "Les clients commentent directement, section par section.", radius: "rounded-[14px] md:rounded-l-none" },
            ].map((m) => (
              <div key={m.val} className={`bg-[#111827] p-7 text-left ${m.radius}`} style={{ border: "0.5px solid #1F2937" }}>
                <div className="text-[38px] font-bold text-primary mb-1.5">{m.val}</div>
                <div className="text-[15px] font-semibold text-primary-foreground mb-1.5">{m.title}</div>
                <p className="text-[13px] text-muted-foreground">{m.desc}</p>
              </div>
            ))}
          </div>
          <Link to="/register" className="inline-flex items-center gap-1.5 px-7 py-3.5 bg-primary text-primary-foreground rounded-[10px] text-[15px] font-semibold hover:opacity-90 transition-opacity">
            Commencer gratuitement →
          </Link>
          <p className="text-[12px] text-muted-foreground mt-2.5">120+ agences · 0 carte bancaire requise</p>
        </div>
      </section>

      {/* ─── PRICING RÉSUMÉ ─── */}
      <section className="bg-card py-16 text-center">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Tarifs</div>
          <h2 className="text-[28px] font-bold text-foreground mb-3" style={{ letterSpacing: "-0.02em" }}>Tarification simple et transparente</h2>
          <p className="text-[15px] text-muted-foreground max-w-[440px] mx-auto mb-8">Sans engagement, payez par mois, annulez à tout moment.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[900px] mx-auto items-start mb-6">
            {/* Starter */}
            <div className="bg-card border border-border rounded-[14px] p-6 text-left" style={{ borderWidth: "0.5px" }}>
              <div className="inline-flex rounded-full bg-secondary text-foreground border border-border px-3 py-1 text-[12px] font-medium mb-2.5" style={{ borderWidth: "0.5px" }}>Gratuit</div>
              <div className="text-[34px] font-bold text-foreground mb-0.5">0 €</div>
              <p className="text-[12px] text-muted-foreground">pour toujours</p>
              <hr className="border-border my-3.5" style={{ borderTopWidth: "0.5px" }} />
              <div className="flex flex-col gap-2 text-[13px] text-foreground mb-4">
                <div>✓ 2 brand books</div><div>✓ 2 membres</div><div>✓ Assets Hub illimité</div><div>✓ Page publique</div>
              </div>
              <button onClick={() => navigate("/register")} className="w-full py-2.5 bg-secondary text-foreground rounded-lg text-[13px] font-semibold hover:bg-secondary/80 transition-colors">
                Commencer gratuitement
              </button>
            </div>
            {/* Pro */}
            <div className="bg-foreground border-2 border-primary rounded-[14px] p-6 text-left relative" style={{ transform: "scale(1.04)" }}>
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground rounded-full px-3.5 py-1 text-[11px] font-bold whitespace-nowrap">Populaire ✦</div>
              <div className="inline-flex rounded-full bg-[#1F2937] text-primary px-3 py-1 text-[12px] font-medium mb-2.5">Pro</div>
              <div className="text-[34px] font-bold text-primary-foreground mb-0.5">10 €</div>
              <p className="text-[12px] text-muted-foreground">/mois</p>
              <hr className="border-[#1F2937] my-3.5" style={{ borderTopWidth: "0.5px" }} />
              <div className="flex flex-col gap-2 text-[13px] text-[#D1D5DB] mb-4">
                <div>✓ Brand books illimités</div><div>✓ 5 membres</div><div>✓ Live CDN Links</div><div>✓ Analytics</div>
              </div>
              <button onClick={() => navigate("/register?plan=pro")} className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg text-[13px] font-bold hover:opacity-90 transition-opacity">
                Passer au Pro →
              </button>
            </div>
            {/* Studio */}
            <div className="bg-card border border-border rounded-[14px] p-6 text-left" style={{ borderWidth: "0.5px" }}>
              <div className="inline-flex rounded-full bg-purple-soft text-[#5B21B6] px-3 py-1 text-[12px] font-medium mb-2.5">Studio</div>
              <div className="text-[34px] font-bold text-foreground mb-0.5">22 €</div>
              <p className="text-[12px] text-muted-foreground">/mois</p>
              <hr className="border-border my-3.5" style={{ borderTopWidth: "0.5px" }} />
              <div className="flex flex-col gap-2 text-[13px] text-foreground mb-4">
                <div>✓ Tout Pro inclus</div><div>✓ Membres illimités</div><div>✓ Marque blanche</div><div>✓ API + Webhooks</div>
              </div>
              <button onClick={() => navigate("/pricing")} className="w-full py-2.5 bg-secondary text-foreground rounded-lg text-[13px] font-semibold hover:bg-secondary/80 transition-colors">
                Voir le plan Studio →
              </button>
            </div>
          </div>
          <button onClick={() => navigate("/pricing")} className="text-[13px] text-primary font-semibold bg-transparent border-none cursor-pointer">
            Voir la comparaison détaillée →
          </button>
        </div>
      </section>

      {/* ─── CTA FINAL ─── */}
      <section className="bg-muted border-t border-border py-16 text-center" style={{ borderTopWidth: "0.5px" }}>
        <div className="mx-auto max-w-[560px] px-6">
          {/* Avatars */}
          <div className="flex justify-center mb-3">
            {[
              { initials: "GE", bg: "bg-primary" },
              { initials: "AM", bg: "bg-[#7C3AED]" },
              { initials: "KD", bg: "bg-[#0891B2]" },
              { initials: "FT", bg: "bg-success" },
            ].map((a, i) => (
              <div key={a.initials} className={`w-[38px] h-[38px] rounded-full ${a.bg} flex items-center justify-center text-primary-foreground text-[13px] font-bold`} style={{ marginLeft: i > 0 ? -10 : 0, zIndex: 4 - i }}>
                {a.initials}
              </div>
            ))}
          </div>
          <div className="text-[#F59E0B] text-[15px] mb-1">★★★★★</div>
          <p className="text-[13px] text-muted-foreground">Déjà adopté par des agences exigeantes · 4,9/5</p>
          <h2 className="text-[32px] font-bold text-foreground mt-5 mb-3" style={{ letterSpacing: "-0.02em" }}>Adoptez BrandId dès aujourd'hui</h2>
          <p className="text-[15px] text-muted-foreground max-w-[460px] mx-auto mb-6">
            Créez votre premier brand book en ligne en moins d'une heure : choisissez un template, importez vos assets, publiez. Votre système de marque est prêt.
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            <Link to="/register" className="inline-flex items-center gap-1.5 px-7 py-3.5 bg-primary text-primary-foreground rounded-[10px] text-[15px] font-semibold hover:opacity-90 transition-opacity">
              ✦ Commencer gratuitement →
            </Link>
            <Link to="/login" className="inline-flex items-center gap-1.5 px-7 py-3.5 bg-transparent text-foreground border border-border rounded-[10px] text-[15px] font-medium hover:border-primary hover:text-primary transition-colors" style={{ borderWidth: "0.5px" }}>
              Se connecter
            </Link>
          </div>
          <p className="text-[12px] text-muted-foreground mt-3.5">Gratuit pour toujours · Sans carte bancaire · Sans engagement</p>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
