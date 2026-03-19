import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const ChangelogPage = () => {
  usePageMeta({ title: "Changelog — BrandId", description: "Historique des versions de BrandId.", robots: "index, follow" });

  const versions = [
    {
      ver: "5.1", title: "MVP Complet", date: "Mars 2026", badge: "Actuel", badgeClass: "bg-success/10 text-success",
      sections: [
        { label: "Nouveau", pill: "bg-success/10 text-success", items: ["Éditeur de blocs riche (texte, image, vidéo, audio, fichier, code, couleurs)", "Polices Google Fonts + upload TTF/WOFF personnalisé", "Onboarding 4 étapes pour les nouveaux comptes", "Centre de notifications temps réel", "Page publique /p/[token] avec tracking silencieux", "Mode présentation plein écran + navigation clavier", "Cmd+K palette de commandes rapides"] },
        { label: "Améliorations", pill: "bg-info/10 text-info", items: ["Brand Score refondu : sections 70% + assets 30%", "Dashboard : skeletons de chargement + empty states", "Password reset dans le flux d'authentification"] },
      ],
    },
    {
      ver: "5.0", title: "Pain Killers", date: "Février 2026",
      sections: [{ items: ["Live CDN Links permanents par type d'asset", "Analytics visiteurs + heatmap sections", "Comparaison de versions avec slider", "Gestion des expirations d'assets + alertes", "Intégrations Figma, Canva, Google Drive, Slack, Notion"] }],
    },
    {
      ver: "4.0", title: "Viewer Pro", date: "Janvier 2026",
      sections: [{ items: ["Viewer avec sidebar scroll-spy", "Validation sections : Validé / En cours / À corriger", "Commentaires threadés avec résolution", "Publication modulaire avec sélection de chapitres"] }],
    },
    {
      ver: "2.0", title: "Workspace & Collaboration", date: "Novembre 2025", grey: true,
      sections: [{ items: ["Workspace multi-membres avec rôles", "Invitations par email avec token 7 jours", "Dashboard 3 colonnes avec métriques"] }],
    },
    {
      ver: "1.0", title: "Lancement", date: "Octobre 2025", grey: true,
      sections: [{ items: ["Auth Supabase · Wizard création brand book", "Templates : Complet · Essentiel · Minimal · Startup", "Structure chapitres + sections"] }],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Changelog</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Historique des versions</h1>
          <p className="text-[16px] text-muted-foreground max-w-[420px] mx-auto">Toutes les nouveautés, corrections et améliorations depuis le lancement.</p>
        </div>
      </div>
      <section className="py-16">
        <div className="mx-auto max-w-[720px] px-6">
          {versions.map((v, vi) => (
            <div key={v.ver} className="flex gap-5 pb-10 relative">
              {/* Timeline line */}
              {vi < versions.length - 1 && (
                <div className="absolute left-[17px] top-9 bottom-0 w-px bg-border" style={{ borderLeft: "1px dashed hsl(var(--border))" }} />
              )}
              {/* Dot */}
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 ${v.grey ? "bg-secondary text-muted-foreground" : "bg-primary text-primary-foreground"}`}>
                {v.ver}
              </div>
              {/* Body */}
              <div className="flex-1 pt-1.5">
                <div className="flex items-center gap-2.5 mb-2.5 flex-wrap">
                  <h3 className="text-[18px] font-semibold text-foreground">v{v.ver} — {v.title}</h3>
                  {v.badge && <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${v.badgeClass}`}>{v.badge}</span>}
                  <span className="text-[12px] text-muted-foreground">{v.date}</span>
                </div>
                {v.sections.map((s, si) => (
                  <div key={si} className="mb-3">
                    {s.label && <div className={`inline-flex rounded-full px-3 py-1 text-[12px] font-medium mb-2 ${s.pill}`}>{s.label}</div>}
                    <div className="flex flex-col gap-1.5 pl-1 text-[14px] text-foreground">
                      {s.items.map((item) => <div key={item}>→ {item}</div>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default ChangelogPage;
