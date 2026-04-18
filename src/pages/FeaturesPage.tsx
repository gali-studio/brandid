import { Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const FeaturesPage = () => {
  usePageMeta({ title: "Fonctionnalités — BrandId", description: "Tout ce dont votre agence a besoin pour créer des brand books professionnels.", robots: "index, follow" });

  const features = [
    { icon: "👁", label: "visibility", title: "Viewer", desc: "Brand book interactif, navigation fluide." },
    { icon: "📦", label: "inventory_2", title: "Assets Hub", desc: "Tous vos fichiers centralisés et versionnés." },
    { icon: "🔗", label: "link", title: "CDN Links", desc: "URL permanente par asset sur edge network." },
    { icon: "✓", label: "verified", title: "Validation client", desc: "Approbation intégrée, commentaires threadés." },
    { icon: "📊", label: "monitoring", title: "Brand Score", desc: "Score de cohérence de marque automatique." },
    { icon: "📈", label: "bar_chart", title: "Analytics", desc: "Heatmap sections + visiteurs + pays." },
    { icon: "🎬", label: "present_to_all", title: "Mode présentation", desc: "Slides plein écran pour les réunions client." },
    { icon: "🔔", label: "notifications_active", title: "Notifications", desc: "Alertes temps réel : upload, validation, commentaires." },
    { icon: "🌍", label: "public", title: "Page publique", desc: "URL /p/[token] sans compte requis." },
  ];

  const blocks = [
    { icon: "📝", name: "Texte riche" },
    { icon: "🖼", name: "Image" },
    { icon: "🎬", name: "Vidéo" },
    { icon: "🎵", name: "Audio" },
    { icon: "📄", name: "Fichier" },
    { icon: "💻", name: "Code" },
    { icon: "🎨", name: "Couleurs" },
    { icon: "🔤", name: "Typographie" },
  ];

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* Hero asymétrique */}
      <div className="max-w-7xl mx-auto px-8 pt-32 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-end">
          <div className="md:col-span-2">
            <div className="text-primary text-xs font-bold uppercase tracking-[0.05em] mb-6">Product Tour</div>
            <h1 className="text-6xl md:text-8xl font-black tracking-[-0.02em] leading-[0.9] text-foreground">
              Tout ce dont<br />votre marque<br />a besoin
            </h1>
          </div>
          <p className="text-lg text-secondary leading-[1.6] max-w-sm">
            De la création à la livraison client, BrandId couvre l'ensemble du cycle de vie d'une identité de marque.
          </p>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="max-w-7xl mx-auto px-8 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="group bg-surface-container-low rounded-xl p-8 hover:bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-surface-container-highest mb-6 flex items-center justify-center text-2xl group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-foreground/60 leading-[1.6]">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Blocks editor section */}
      <section className="py-32 max-w-7xl mx-auto px-8">
        <div className="flex flex-col md:flex-row gap-16 items-start">
          <div className="md:w-1/3 md:sticky md:top-32">
            <h2 className="text-4xl font-black tracking-[-0.02em] mb-6 text-foreground">Blocs de contenu modulaires</h2>
            <p className="text-foreground/60 leading-[1.6] mb-4">Composez vos sections avec des blocs riches : texte, image, vidéo, code, couleurs et plus.</p>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm"><span className="text-primary-container">✓</span> Drag & drop natif</div>
              <div className="flex items-center gap-2 text-sm"><span className="text-primary-container">✓</span> Sauvegarde automatique</div>
            </div>
          </div>
          <div className="md:w-2/3 grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-4">
              {blocks.slice(0, 4).map(b => (
                <div key={b.name} className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
                  <div className="text-primary-container text-2xl mb-2">{b.icon}</div>
                  <div className="text-sm font-bold text-foreground">{b.name}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-4 pt-12">
              {blocks.slice(4).map(b => (
                <div key={b.name} className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
                  <div className="text-primary-container text-2xl mb-2">{b.icon}</div>
                  <div className="text-sm font-bold text-foreground">{b.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA sombre */}
      <div className="max-w-7xl mx-auto px-8 mb-40">
        <div className="bg-inverse-surface rounded-3xl p-12 md:p-24 text-center">
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-[-0.02em] mb-8">
            Prêt à créer votre premier brand book ?
          </h2>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link to="/register" className="bg-gradient-to-br from-primary to-primary-container text-on-primary px-8 py-4 rounded-[14px] font-bold active:scale-95 transition-transform duration-200">
              Commencer gratuitement
            </Link>
            <Link to="/pricing" className="bg-white/10 backdrop-blur text-white px-8 py-4 rounded-[14px] font-bold">
              Voir les tarifs
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default FeaturesPage;
