import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const ChangelogPage = () => {
  usePageMeta({ title: "Changelog — BrandId", description: "Historique des versions de BrandId.", robots: "index, follow" });

  const versions = [
    {
      ver: "5.1", title: "Le MVP Complet", date: "Mars 2026", current: true,
      nouveau: ["Éditeur de blocs riche (texte, image, vidéo, audio, fichier, code, couleurs)", "Polices Google Fonts + upload TTF/WOFF personnalisé", "Onboarding 4 étapes pour les nouveaux comptes", "Centre de notifications temps réel", "Page publique /p/[token] avec tracking silencieux", "Mode présentation plein écran + navigation clavier", "Cmd+K palette de commandes rapides"],
      améliorations: ["Brand Score refondu : sections 70% + assets 30%", "Dashboard : skeletons de chargement + empty states", "Password reset dans le flux d'authentification"],
    },
    {
      ver: "5.0", title: "Pain Killers", date: "Février 2026",
      nouveau: ["Live CDN Links permanents par type d'asset", "Analytics visiteurs + heatmap sections", "Comparaison de versions avec slider", "Gestion des expirations d'assets + alertes", "Intégrations Figma, Canva, Google Drive, Slack, Notion"],
    },
    {
      ver: "4.0", title: "Viewer Pro", date: "Janvier 2026",
      nouveau: ["Viewer avec sidebar scroll-spy", "Validation sections : Validé / En cours / À corriger", "Commentaires threadés avec résolution", "Publication modulaire avec sélection de chapitres"],
    },
    {
      ver: "2.0", title: "Workspace & Collaboration", date: "Novembre 2025",
      nouveau: ["Workspace multi-membres avec rôles", "Invitations par email avec token 7 jours", "Dashboard 3 colonnes avec métriques"],
    },
    {
      ver: "1.0", title: "Lancement", date: "Octobre 2025",
      nouveau: ["Auth Supabase · Wizard création brand book", "Templates : Complet · Essentiel · Minimal · Startup", "Structure chapitres + sections"],
    },
  ];

  return (
    <div className="min-h-screen bg-surface">
      <PublicNavbar />

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-8 pt-40 pb-20">
        <div className="text-primary-container text-sm font-bold uppercase tracking-[0.05em] mb-4">Evolution</div>
        <h1 className="text-6xl md:text-8xl font-extrabold tracking-[-0.02em] leading-[0.9] text-foreground">
          Product<br />Updates.
        </h1>
      </div>

      {/* Timeline */}
      <div className="relative px-8 max-w-7xl mx-auto pb-32">
        {/* Central line */}
        <div className="absolute left-4 md:left-1/2 w-[2px] bg-surface-container-high top-0 bottom-0" />

        <div className="space-y-24">
          {versions.map((v, vi) => (
            <div key={v.ver} className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 relative">
              {/* Dot */}
              <div className="absolute left-4 md:left-1/2 -translate-x-1/2 z-10">
                <div className={`w-4 h-4 rounded-full ${v.current ? "bg-primary-container animate-pulse" : "bg-surface-container-high"}`} />
              </div>

              {/* Date side */}
              <div className={`${vi % 2 === 0 ? "md:text-right" : "md:order-2"} pt-2 pl-10 md:pl-0`}>
                <div className="flex items-center gap-3 md:justify-end">
                  <span className="text-sm font-bold text-foreground">v{v.ver}</span>
                  {v.current && <span className="bg-primary-container text-on-primary text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-[0.05em]">Current</span>}
                </div>
                <div className="text-sm text-secondary mt-1">{v.date}</div>
              </div>

              {/* Content card */}
              <div className={`${vi % 2 === 0 ? "" : "md:order-1"} pl-10 md:pl-0`}>
                <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
                  <h3 className="text-xl font-bold text-foreground mb-4">{v.title}</h3>
                  {v.nouveau && (
                    <div className="mb-4">
                      <div className="text-primary-container text-xs font-bold uppercase tracking-[0.05em] mb-2">✨ Nouveau</div>
                      <div className="flex flex-col gap-2">
                        {v.nouveau.map(item => <div key={item} className="text-sm text-foreground/80 leading-[1.6]">→ {item}</div>)}
                      </div>
                    </div>
                  )}
                  {v.améliorations && (
                    <div>
                      <div className="text-info text-xs font-bold uppercase tracking-[0.05em] mb-2">⚡ Améliorations</div>
                      <div className="flex flex-col gap-2">
                        {v.améliorations.map(item => <div key={item} className="text-sm text-foreground/80 leading-[1.6]">→ {item}</div>)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ChangelogPage;
