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

      {/* Hero — Titan Pro */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card">
          <span className="titan-eyebrow">Product Tour</span>
          <h1 className="titan-h1 mt-3 mb-4 max-w-3xl">
            Tout ce dont votre marque a besoin
          </h1>
          <p className="titan-lead max-w-xl">
            De la création à la livraison client, BrandId couvre l'ensemble du cycle de vie d'une identité de marque.
          </p>
        </div>
      </section>

      {/* Bento Grid */}
      <section className="titan-container mt-6">
        <div className="titan-card">
          <h2 className="titan-h2 mb-2">Fonctionnalités</h2>
          <p className="titan-lead mb-8 max-w-xl">Tout ce qu'il faut pour livrer un brand book pro.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {features.map((f) => (
              <div key={f.title} className="titan-card-inner">
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="text-sm font-semibold text-[#1A1A18] mb-2">{f.title}</h3>
                <p className="text-xs text-[#6B6967] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blocks editor section */}
      <section className="titan-container mt-6">
        <div className="titan-card">
          <h2 className="titan-h2 mb-2">Blocs de contenu modulaires</h2>
          <p className="titan-lead mb-8 max-w-xl">Composez vos sections avec des blocs riches : texte, image, vidéo, code, couleurs et plus.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {blocks.map(b => (
              <div key={b.name} className="titan-card-inner">
                <div className="text-2xl mb-2">{b.icon}</div>
                <div className="text-sm font-semibold text-[#1A1A18]">{b.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="titan-container mt-6 mb-16">
        <div className="titan-card-dark text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-[-0.02em] mb-6">
            Prêt à créer votre premier brand book ?
          </h2>
          <div className="flex justify-center gap-3 flex-wrap">
            <Link to="/register" className="titan-cta-orange">
              Commencer gratuitement
            </Link>
            <Link to="/pricing" className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur text-white rounded-full px-6 py-2.5 text-sm font-semibold hover:bg-white/15 transition-all">
              Voir les tarifs
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FeaturesPage;
