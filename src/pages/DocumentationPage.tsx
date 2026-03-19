import { useState } from "react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const docSections = [
  { cat: "Démarrage", items: [{ id: "intro", label: "Introduction" }, { id: "installation", label: "Installation" }, { id: "supabase", label: "Configurer Supabase" }] },
  { cat: "Brand Books", items: [{ id: "create", label: "Créer un brand book" }, { id: "sections", label: "Sections & blocs" }, { id: "assets", label: "Gérer les assets" }] },
  { cat: "Partage", items: [{ id: "share", label: "Partager avec un client" }, { id: "cdn", label: "Live CDN Links" }] },
  { cat: "Référence", items: [{ id: "score", label: "Brand Score" }, { id: "api", label: "API (Studio)" }] },
];

const docContent: Record<string, JSX.Element> = {
  intro: (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Démarrage</div>
      <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>Bienvenue dans BrandId</h1>
      <hr className="border-border my-7" style={{ borderTopWidth: "0.5px" }} />
      <p className="text-[14px] text-foreground leading-relaxed mb-4">BrandId est la plateforme de brand books en ligne pensée pour les agences créatives, studios et freelances.</p>
      <h3 className="text-[16px] font-bold text-foreground mb-2.5 pb-2 border-b border-border" style={{ borderBottomWidth: "0.5px" }}>Ce que vous pouvez faire</h3>
      <div className="flex flex-col gap-2 text-[14px] text-foreground mb-6">
        <div><span className="text-primary">→</span> Créer des brand books interactifs structurés en chapitres</div>
        <div><span className="text-primary">→</span> Centraliser vos assets dans un DAM intégré</div>
        <div><span className="text-primary">→</span> Partager via un lien public ou protégé par mot de passe</div>
        <div><span className="text-primary">→</span> Obtenir un Brand Score automatique de complétude</div>
        <div><span className="text-primary">→</span> Suivre les visites et l'engagement de vos clients</div>
      </div>
      <h3 className="text-[16px] font-bold text-foreground mb-4 pb-2 border-b border-border" style={{ borderBottomWidth: "0.5px" }}>Guide de démarrage rapide</h3>
      {[
        { n: "1", title: "Créez votre compte", desc: "Inscrivez-vous gratuitement sur brandid.online/register" },
        { n: "2", title: "Créez un projet", desc: "Cliquez '+ Nouveau projet' et choisissez un template" },
        { n: "3", title: "Remplissez vos sections", desc: "Ajoutez du contenu bloc par bloc dans chaque section" },
        { n: "4", title: "Publiez et partagez", desc: "Cliquez 'Publier' et envoyez le lien à votre client" },
      ].map((s) => (
        <div key={s.n} className="flex gap-4 mb-6">
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[13px] font-bold shrink-0 mt-0.5">{s.n}</div>
          <div><h4 className="text-[15px] font-semibold text-foreground mb-1">{s.title}</h4><p className="text-[14px] text-muted-foreground">{s.desc}</p></div>
        </div>
      ))}
    </div>
  ),
  score: (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Référence</div>
      <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>Brand Score</h1>
      <hr className="border-border my-7" style={{ borderTopWidth: "0.5px" }} />
      <div className="bg-[#1E1E1E] rounded-[10px] p-5 font-mono text-[13px] text-[#D4D4D4] mb-4">
        score = min(100, avg(poids[status]) × 70 + min(30, nbAssets × 4))<br />
        <span className="text-[#6A9955]">// approved=1.0 · in_review=0.5 · needs_changes=0.2 · pending=0</span>
      </div>
      <div className="flex flex-col gap-2 text-[14px] mt-4">
        <div className="flex items-center gap-3"><div className="w-11 font-bold text-success">85+</div><div className="text-foreground">Excellent — Charte complète et validée</div></div>
        <div className="flex items-center gap-3"><div className="w-11 font-bold text-success">70+</div><div className="text-foreground">Bien — Quelques sections à compléter</div></div>
        <div className="flex items-center gap-3"><div className="w-11 font-bold text-warning">50+</div><div className="text-foreground">Moyen — Travail en cours</div></div>
        <div className="flex items-center gap-3"><div className="w-11 font-bold text-error">&lt;30</div><div className="text-foreground">À compléter — Brand book vide</div></div>
      </div>
    </div>
  ),
  api: (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Référence</div>
      <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>API BrandId</h1>
      <hr className="border-border my-7" style={{ borderTopWidth: "0.5px" }} />
      <div className="bg-[#1E1E1E] rounded-[10px] p-5 font-mono text-[13px] text-[#D4D4D4] mb-4">
        Authorization: Bearer <span className="text-[#CE9178]">YOUR_API_KEY</span>
      </div>
      <div className="flex flex-col gap-2 mt-3.5 text-[13px]">
        {[
          { method: "GET", color: "text-success", path: "/api/v1/brand-books" },
          { method: "POST", color: "text-primary", path: "/api/v1/brand-books" },
          { method: "GET", color: "text-success", path: "/api/v1/brand-books/:id/assets" },
          { method: "POST", color: "text-primary", path: "/api/v1/assets/upload" },
        ].map((e) => (
          <div key={e.path + e.method} className="bg-muted border border-border rounded-lg p-2.5 font-mono" style={{ borderWidth: "0.5px" }}>
            <span className={e.color}>{e.method}</span> {e.path}
          </div>
        ))}
      </div>
      <div className="bg-accent border border-brand-border rounded-[10px] p-3.5 mt-4 text-[14px] text-accent-foreground">
        ✦ API disponible uniquement sur le plan <strong>Studio</strong>
      </div>
    </div>
  ),
};

// Simple placeholder for other doc pages
const placeholderContent = (cat: string, title: string) => (
  <div>
    <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">{cat}</div>
    <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>{title}</h1>
    <hr className="border-border my-7" style={{ borderTopWidth: "0.5px" }} />
    <p className="text-[14px] text-muted-foreground">Contenu en cours de rédaction. Revenez bientôt.</p>
  </div>
);

docContent.installation = placeholderContent("Démarrage", "Installation");
docContent.supabase = placeholderContent("Démarrage", "Configurer Supabase");
docContent.create = placeholderContent("Brand Books", "Créer un brand book");
docContent.sections = placeholderContent("Brand Books", "Sections & blocs");
docContent.assets = placeholderContent("Brand Books", "Gérer les assets");
docContent.share = (
  <div>
    <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Partage</div>
    <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>Partager avec un client</h1>
    <hr className="border-border my-7" style={{ borderTopWidth: "0.5px" }} />
    <p className="text-[14px] text-foreground leading-relaxed mb-4">La page publique est accessible sans compte. Votre client consulte le brand book directement dans son navigateur.</p>
    <h3 className="text-[16px] font-bold text-foreground mb-3 mt-5">Options</h3>
    <div className="flex flex-col gap-2.5">
      {[
        { title: "Lien public simple", desc: "brandid.online/p/[token] — accessible à tous." },
        { title: "Lien protégé par mot de passe", desc: "Le client saisit un mot de passe avant d'accéder." },
        { title: "Invitation membre", desc: "Email d'invitation → accès avec rôle Viewer." },
      ].map((o) => (
        <div key={o.title} className="bg-card border border-border rounded-[14px] p-3.5" style={{ borderWidth: "0.5px" }}>
          <h4 className="text-[15px] font-semibold text-foreground mb-1">{o.title}</h4>
          <p className="text-[13px] text-muted-foreground">{o.desc}</p>
        </div>
      ))}
    </div>
    <div className="bg-[#1E1E1E] rounded-[10px] p-5 font-mono text-[13px] text-[#D4D4D4] mt-5">
      https://brandid.online/p/<span className="text-primary">a8f3c9e2d1b0</span>
    </div>
  </div>
);
docContent.cdn = (
  <div>
    <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Partage</div>
    <h1 className="text-[30px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.02em" }}>Live CDN Links</h1>
    <hr className="border-border my-7" style={{ borderTopWidth: "0.5px" }} />
    <p className="text-[14px] text-foreground leading-relaxed mb-4">URLs permanentes pointant toujours vers la version actuelle d'un asset.</p>
    <div className="bg-[#1E1E1E] rounded-[10px] p-5 font-mono text-[13px] text-[#D4D4D4] mb-4">
      cdn.brandid.online/<span className="text-primary">gali-studio</span>/logo.svg<br />
      <span className="text-[#6A9955]"># Résout vers l'asset is_current = TRUE</span>
    </div>
    <div className="bg-accent border border-brand-border rounded-[10px] p-3.5 text-[14px] text-accent-foreground">
      ✦ Disponible à partir du plan <strong>Pro</strong>
    </div>
  </div>
);

const DocumentationPage = () => {
  usePageMeta({ title: "Documentation — BrandId", description: "Guides et référence pour utiliser BrandId.", robots: "index, follow" });
  const [activeDoc, setActiveDoc] = useState("intro");

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <section className="py-0">
        <div className="mx-auto max-w-[1080px] px-6 flex min-h-[calc(100vh-56px-220px)]">
          {/* Sidebar */}
          <div className="hidden md:block w-[220px] shrink-0 border-r border-border sticky top-14 self-start py-8 pr-4" style={{ borderRightWidth: "0.5px" }}>
            {docSections.map((sec) => (
              <div key={sec.cat}>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-3 pt-3 pb-1 mt-1">{sec.cat}</div>
                {sec.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveDoc(item.id)}
                    className={`block w-full text-left px-3 py-[7px] text-[13px] rounded-md transition-colors ${activeDoc === item.id ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:bg-accent/50"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
          {/* Content */}
          <div className="flex-1 max-w-[760px] py-8 pl-0 md:pl-10">
            {docContent[activeDoc] || placeholderContent("", activeDoc)}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default DocumentationPage;
