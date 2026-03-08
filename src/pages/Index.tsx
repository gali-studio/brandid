import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Palette, Share2, BarChart3, Sparkles } from "lucide-react";

const features = [
  {
    icon: Palette,
    title: "Brand Books",
    desc: "Créez des guides visuels complets : logos, couleurs, typographies, guidelines.",
  },
  {
    icon: Share2,
    title: "Partage & Collaboration",
    desc: "Partagez vos brand books par lien sécurisé avec vos clients et équipes.",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    desc: "Suivez les vues, l'engagement et l'adoption de vos guidelines.",
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="font-display text-sm font-bold text-primary-foreground">B</span>
            </div>
            <span className="font-display text-lg font-bold text-foreground">
              Brand<span className="text-primary">Id</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">Connexion</Button>
            </Link>
            <Link to="/register">
              <Button variant="premium" size="sm">Commencer</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pt-16 sm:pt-24 pb-16 sm:pb-20 text-center">
        <div className="animate-slideUp">
          <div className="mb-5 sm:mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Plateforme de gestion d'identité de marque
          </div>
          <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-6xl">
            Créez et partagez<br />
            <span className="text-primary">l'identité de vos marques</span>
          </h1>
          <p className="mx-auto mt-4 sm:mt-5 max-w-xl text-[14px] text-muted-foreground sm:text-lg px-2">
            BrandId vous permet de construire des brand books professionnels, de centraliser vos assets et de partager vos guidelines en un clic.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="premium" size="lg" className="gap-2 w-full sm:w-auto">
                Créer un compte gratuit <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/dashboard" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Voir la démo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-4 pb-24">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-card p-6 animate-slideUp"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-base font-semibold text-foreground">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <p className="text-center text-xs text-muted-foreground">
          © 2026 BrandId. Tous droits réservés.
        </p>
      </footer>
    </div>
  );
};

export default Index;
