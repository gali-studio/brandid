import { useState } from "react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const sidebar = [
  { cat: "Getting Started", items: [{ id: "intro", label: "Introduction" }, { id: "quickstart", label: "Quick Start" }, { id: "setup", label: "Setup Workflow" }] },
  { cat: "Core Concepts", items: [{ id: "brandbooks", label: "Brand Books" }, { id: "sections", label: "Sections & Blocs" }, { id: "assets", label: "Assets Hub" }] },
  { cat: "Developers", items: [{ id: "cdn", label: "CDN Links" }, { id: "score", label: "Brand Score" }, { id: "api", label: "API (Studio)" }] },
];

const DocumentationPage = () => {
  usePageMeta({ title: "Documentation — BrandId", description: "Guides et référence pour utiliser BrandId.", robots: "index, follow" });
  const [active, setActive] = useState("intro");

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      <div className="flex min-h-screen pt-20">
        {/* Sidebar glassy */}
        <div className="hidden md:flex w-72 bg-surface-container-low/70 backdrop-blur-[24px] sticky top-20 h-[calc(100vh-5rem)] px-8 py-12 overflow-y-auto flex-col gap-6">
          {sidebar.map((sec) => (
            <div key={sec.cat}>
              <div className="text-[10px] uppercase tracking-[0.05em] font-bold text-on-surface-variant/50 mb-4">{sec.cat}</div>
              <div className="flex flex-col gap-1">
                {sec.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActive(item.id)}
                    className={`relative text-left px-4 py-2.5 rounded-xl text-sm transition-colors ${
                      active === item.id
                        ? "bg-surface-container-highest text-primary font-semibold before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-1 before:h-5 before:bg-primary before:rounded-r-full"
                        : "text-foreground/60 hover:bg-surface-container-high"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 max-w-5xl px-8 md:px-20 py-16">
          <div className="text-xs text-foreground/40 mb-6">Documentation / {sidebar.flatMap(s => s.items).find(i => i.id === active)?.label}</div>

          {active === "intro" && (
            <>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-[-0.02em] mb-8 text-foreground">Bienvenue dans BrandId.</h1>
              <p className="text-xl md:text-2xl text-foreground/60 leading-[1.6] max-w-3xl mb-16">
                La plateforme de brand books en ligne pensée pour les agences créatives, studios et freelances.
              </p>

              <div className="grid md:grid-cols-3 gap-12 mb-16">
                <div className="md:col-span-2">
                  <h2 className="text-2xl font-bold tracking-[-0.02em] mb-4 text-foreground">Ce que vous pouvez faire</h2>
                  <p className="text-foreground/60 leading-[1.6]">
                    Créez des brand books interactifs, centralisez vos assets, partagez via un lien public et obtenez un Brand Score automatique.
                  </p>
                  <div className="bg-surface-container-low rounded-xl p-8 mt-8">
                    <h4 className="text-sm uppercase tracking-[0.05em] text-primary mb-4 font-bold">Pro Tip</h4>
                    <p className="text-sm text-foreground/60 leading-[1.6]">Commencez par choisir un template, puis remplissez chaque section une par une. Le Brand Score s'actualise automatiquement.</p>
                  </div>
                </div>
                <div className="bg-surface-container-highest rounded-xl p-6">
                  <h4 className="text-xs font-bold uppercase tracking-[0.05em] text-foreground/50 mb-4">Sur cette page</h4>
                  <div className="flex flex-col gap-2 text-sm text-foreground/60">
                    <span>Ce que vous pouvez faire</span>
                    <span>Guide de démarrage</span>
                    <span>Exemple de code</span>
                  </div>
                </div>
              </div>

              {/* Steps */}
              <div className="flex flex-col gap-10 mb-16">
                {[
                  { n: "1", title: "Créez votre compte", desc: "Inscrivez-vous gratuitement sur brandid.online/register" },
                  { n: "2", title: "Créez un projet", desc: "Cliquez '+ Nouveau projet' et choisissez un template" },
                  { n: "3", title: "Remplissez vos sections", desc: "Ajoutez du contenu bloc par bloc dans chaque section" },
                  { n: "4", title: "Publiez et partagez", desc: "Cliquez 'Publier' et envoyez le lien à votre client" },
                ].map((s) => (
                  <div key={s.n} className="flex gap-8 group">
                    <div className="w-12 h-12 rounded-full bg-primary/10 ring-1 ring-primary/20 flex items-center justify-center text-primary font-bold shrink-0 group-hover:bg-primary group-hover:text-on-primary group-hover:ring-0 transition-colors">
                      {s.n}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-foreground mb-1">{s.title}</h3>
                      <p className="text-foreground/60 leading-[1.6]">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Code block */}
              <div className="bg-inverse-surface rounded-xl shadow-2xl overflow-hidden mb-16">
                <div className="bg-[#2a2a2a] flex items-center justify-between px-6 py-3">
                  <span className="font-mono text-foreground/40 uppercase tracking-[0.05em] text-xs">JavaScript</span>
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-error/20" />
                    <div className="w-3 h-3 rounded-full bg-primary-container/20" />
                    <div className="w-3 h-3 rounded-full bg-success/20" />
                  </div>
                </div>
                <pre className="p-8 font-mono text-sm leading-[1.6] text-[#D4D4D4]">
                  <span className="text-primary-container">const</span> <span className="text-[#88c0d0]">brandBook</span> = <span className="text-primary-container">await</span> fetch(<span className="text-[#CE9178]">'/api/v1/brand-books'</span>){"\n"}
                  <span className="text-primary-container">const</span> <span className="text-[#88c0d0]">data</span> = <span className="text-primary-container">await</span> brandBook.json()
                </pre>
              </div>

              {/* Nav */}
              <div className="mt-20 flex justify-between items-center">
                <div />
                <button onClick={() => setActive("quickstart")} className="text-sm font-bold text-primary-container hover:gap-4 transition-all flex items-center gap-2">
                  Quick Start →
                </button>
              </div>
            </>
          )}

          {active !== "intro" && (
            <div>
              <h1 className="text-5xl font-extrabold tracking-[-0.02em] mb-8 text-foreground">
                {sidebar.flatMap(s => s.items).find(i => i.id === active)?.label}
              </h1>
              <p className="text-foreground/60 leading-[1.6]">Contenu en cours de rédaction. Revenez bientôt.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default DocumentationPage;
