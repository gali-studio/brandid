import { useParams } from "react-router-dom";
import { Palette, Type, Image } from "lucide-react";

const PublicViewerPage = () => {
  const { token } = useParams();

  return (
    <div className="min-h-screen bg-background">
      {/* Minimal public header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
              <span className="text-xs font-bold text-primary-foreground">B</span>
            </div>
            <span className="text-sm font-semibold text-foreground">Brand Book</span>
          </div>
          <span className="text-xs text-muted-foreground">Lien partagé</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="text-center mb-12 animate-slideUp">
          <h1 className="font-display text-3xl font-bold text-foreground">Brand Guidelines</h1>
          <p className="mt-2 text-sm text-muted-foreground">Token : {token}</p>
        </div>

        {/* Logo section */}
        <section className="mb-12 animate-slideUp" style={{ animationDelay: "100ms" }}>
          <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Image className="h-5 w-5 text-primary" /> Logo
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-center rounded-xl border border-border bg-card p-16">
              <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-primary-foreground">A</span>
              </div>
            </div>
            <div className="flex items-center justify-center rounded-xl border border-border bg-secondary p-16">
              <div className="h-16 w-16 rounded-2xl border-2 border-foreground/20 flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-foreground">A</span>
              </div>
            </div>
          </div>
        </section>

        {/* Colors section */}
        <section className="mb-12 animate-slideUp" style={{ animationDelay: "200ms" }}>
          <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" /> Couleurs
          </h2>
          <div className="grid grid-cols-5 gap-3">
            {["#E8A838", "#1E293B", "#3B82F6", "#22C55E", "#0F172A"].map((hex) => (
              <div key={hex}>
                <div className="aspect-square rounded-xl border border-border" style={{ backgroundColor: hex }} />
                <p className="mt-2 text-xs text-muted-foreground uppercase">{hex}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Typography section */}
        <section className="mb-12 animate-slideUp" style={{ animationDelay: "300ms" }}>
          <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Type className="h-5 w-5 text-primary" /> Typographie
          </h2>
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <p className="font-display text-4xl font-bold text-foreground">Aa Bb Cc Dd</p>
            <p className="text-xl text-foreground">The quick brown fox jumps over the lazy dog</p>
          </div>
        </section>

        <footer className="border-t border-border pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Propulsé par <span className="font-semibold text-primary">BrandId</span>
          </p>
        </footer>
      </main>
    </div>
  );
};

export default PublicViewerPage;
