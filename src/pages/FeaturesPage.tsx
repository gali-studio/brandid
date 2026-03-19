import { Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";

const FeaturesPage = () => {
  usePageMeta({ title: "Fonctionnalités — BrandId", description: "Tout ce dont votre agence a besoin pour créer des brand books professionnels.", robots: "index, follow" });

  const features = [
    { icon: "📖", title: "Viewer éditorial", desc: "Brand book interactif structuré en chapitres et sections. Navigation fluide, scroll-spy, lecture immersive." },
    { icon: "📦", title: "Assets Hub", desc: "DAM intégré pour centraliser tous vos fichiers : logos SVG, polices, palettes, vidéos, guidelines PDF." },
    { icon: "🔗", title: "Live CDN Links", desc: "URL permanente par asset. Quand vous remplacez un fichier, l'URL reste identique." },
    { icon: "✓", title: "Validation client", desc: "Commentaires threadés par section. Statuts : Validé, En cours, À corriger." },
    { icon: "📊", title: "Brand Score", desc: "Score de complétude (0→100) calculé automatiquement. Pondération sections 70% + assets 30%." },
    { icon: "📈", title: "Analytics", desc: "Suivi des visites, temps passé par section, pays d'accès, appareils." },
    { icon: "🎬", title: "Mode présentation", desc: "Plein écran avec navigation clavier (← →). Parfait pour les réunions client." },
    { icon: "🔔", title: "Notifications", desc: "Centre de notifications en temps réel : commentaires, validations, uploads, invitations." },
    { icon: "🌍", title: "Page publique", desc: "Brand book accessible via lien public sans compte requis. Protection par mot de passe optionnelle." },
  ];

  const blocks = [
    { icon: "🔤", name: "Texte riche", desc: "Gras · Italique · Couleur · Taille" },
    { icon: "🖼", name: "Image", desc: "JPG · PNG · WEBP · GIF · SVG" },
    { icon: "🎬", name: "Vidéo", desc: "MP4 · MOV · YouTube · Vimeo" },
    { icon: "🎵", name: "Audio", desc: "MP3 · WAV · OGG · M4A" },
    { icon: "📎", name: "Fichier", desc: "PDF · AI · FIG · ZIP · DOCX" },
    { icon: "💻", name: "Code", desc: "JSX · HTML · CSS · JSON · 22 langages" },
    { icon: "🎨", name: "Couleurs", desc: "HEX · RGB · CMJN · Pantone" },
    { icon: "🔤", name: "Polices", desc: "Google Fonts + upload TTF/WOFF" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      {/* Hero */}
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Fonctionnalités</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Tout ce dont votre agence a besoin</h1>
          <p className="text-[16px] text-muted-foreground max-w-[460px] mx-auto">De la création à la livraison client, BrandId couvre l'ensemble du cycle de vie d'une identité de marque.</p>
        </div>
      </div>
      {/* Features grid */}
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="bg-card border border-border rounded-[14px] p-6" style={{ borderWidth: "0.5px" }}>
                <div className="text-[28px] mb-3">{f.icon}</div>
                <h3 className="text-[18px] font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-[14px] text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Blocks */}
      <section className="py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Éditeur de contenu</div>
          <h2 className="text-[28px] font-bold text-foreground mb-7" style={{ letterSpacing: "-0.02em" }}>Blocs riches par section</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {blocks.map((b) => (
              <div key={b.name} className="bg-card border border-border rounded-[10px] p-3.5" style={{ borderWidth: "0.5px" }}>
                <div className="text-[18px] mb-1.5">{b.icon}</div>
                <div className="text-[13px] font-semibold text-foreground mb-1">{b.name}</div>
                <div className="text-[12px] text-muted-foreground">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* CTA */}
      <section className="bg-foreground py-16 text-center">
        <div className="mx-auto max-w-[560px] px-6">
          <h2 className="text-[30px] font-bold text-primary-foreground mb-3" style={{ letterSpacing: "-0.02em" }}>Prêt à créer votre premier brand book ?</h2>
          <p className="text-muted-foreground text-[14px] mb-6">Gratuit · 2 brand books · Aucune carte bancaire</p>
          <Link to="/register" className="inline-flex items-center px-7 py-3 bg-primary text-primary-foreground rounded-[10px] text-[15px] font-semibold hover:opacity-90 transition-opacity">
            Commencer gratuitement →
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default FeaturesPage;
