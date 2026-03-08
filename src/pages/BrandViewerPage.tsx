import { useParams, Link } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import ScoreBar from "@/components/shared/ScoreBar";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Share2,
  Download,
  Eye,
  Palette,
  Type,
  Image,
  FileText,
  Layout,
} from "lucide-react";

const sections = [
  { id: "logo", label: "Logo", icon: Image },
  { id: "colors", label: "Couleurs", icon: Palette },
  { id: "typography", label: "Typographie", icon: Type },
  { id: "imagery", label: "Imagerie", icon: Image },
  { id: "guidelines", label: "Guidelines", icon: FileText },
  { id: "templates", label: "Templates", icon: Layout },
];

const colorPalette = [
  { name: "Primary", hex: "#E8A838" },
  { name: "Secondary", hex: "#1E293B" },
  { name: "Accent", hex: "#3B82F6" },
  { name: "Success", hex: "#22C55E" },
  { name: "Background", hex: "#0F172A" },
];

const BrandViewerPage = () => {
  const { slug } = useParams();

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-card/50 p-5 sticky top-14 h-[calc(100vh-3.5rem)]">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>

          <div className="mb-6">
            <h2 className="font-display text-lg font-bold text-foreground capitalize">{slug?.replace("-", " ") || "Marque"}</h2>
            <div className="mt-2">
              <StatusBadge status="published" />
            </div>
            <div className="mt-3">
              <ScoreBar score={92} />
            </div>
          </div>

          <nav className="space-y-1 flex-1">
            {sections.map((s) => (
              <button
                key={s.id}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              >
                <s.icon className="h-4 w-4" />
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 px-6 py-8 lg:px-12 max-w-4xl">
          <div className="flex items-center justify-between mb-8 animate-slideUp">
            <h1 className="font-display text-2xl font-bold text-foreground capitalize">
              {slug?.replace("-", " ") || "Marque"}
            </h1>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Eye className="h-4 w-4" /> Prévisualiser
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Share2 className="h-4 w-4" /> Partager
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" /> Exporter
              </Button>
            </div>
          </div>

          {/* Logo Section */}
          <section className="mb-12 animate-slideUp" id="logo">
            <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Image className="h-5 w-5 text-primary" /> Logo
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-center rounded-xl border border-border bg-card p-12">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary">
                  <span className="font-display text-3xl font-bold text-primary-foreground">A</span>
                </div>
              </div>
              <div className="flex items-center justify-center rounded-xl border border-border bg-secondary p-12">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-foreground/20">
                  <span className="font-display text-3xl font-bold text-foreground">A</span>
                </div>
              </div>
            </div>
          </section>

          {/* Colors Section */}
          <section className="mb-12 animate-slideUp" id="colors">
            <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" /> Couleurs
            </h2>
            <div className="grid grid-cols-5 gap-3">
              {colorPalette.map((c) => (
                <div key={c.hex} className="group cursor-pointer">
                  <div
                    className="aspect-square rounded-xl border border-border transition-transform group-hover:scale-105"
                    style={{ backgroundColor: c.hex }}
                  />
                  <p className="mt-2 text-xs font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground uppercase">{c.hex}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Typography Section */}
          <section className="mb-12 animate-slideUp" id="typography">
            <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Type className="h-5 w-5 text-primary" /> Typographie
            </h2>
            <div className="space-y-6 rounded-xl border border-border bg-card p-6">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Display — Space Grotesk</p>
                <p className="font-display text-4xl font-bold text-foreground">Aa Bb Cc Dd</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Body — DM Sans</p>
                <p className="font-body text-2xl text-foreground">Aa Bb Cc Dd</p>
              </div>
              <div className="grid grid-cols-4 gap-4 pt-4 border-t border-border">
                {["Bold", "Semibold", "Medium", "Regular"].map((w) => (
                  <div key={w}>
                    <p className="text-xs text-muted-foreground">{w}</p>
                    <p className="font-display text-lg text-foreground" style={{ fontWeight: w === "Bold" ? 700 : w === "Semibold" ? 600 : w === "Medium" ? 500 : 400 }}>
                      Brandid
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default BrandViewerPage;
