import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Palette, Share2, BarChart3, Sparkles } from "lucide-react";
import { useT } from "@/lib/i18n/LanguageContext";
import LanguageSwitch from "@/components/shared/LanguageSwitch";

const Index = () => {
  const t = useT("home");

  const features = [
    {
      icon: Palette,
      title: t("feature_books_title"),
      desc: t("feature_books_desc"),
    },
    {
      icon: Share2,
      title: t("feature_share_title"),
      desc: t("feature_share_desc"),
    },
    {
      icon: BarChart3,
      title: t("feature_analytics_title"),
      desc: t("feature_analytics_desc"),
    },
  ];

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
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">{t("login")}</Button>
            </Link>
            <Link to="/register">
              <Button variant="premium" size="sm">{t("register")}</Button>
            </Link>
            <LanguageSwitch size="sm" />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pt-16 sm:pt-24 pb-16 sm:pb-20 text-center">
        <div className="animate-slideUp">
          <div className="mb-5 sm:mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            {t("platform_badge")}
          </div>
          <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-6xl">
            {t("title").split("\n").map((line, i) => (
              <span key={i}>
                {i === 0 ? line : <><br /><span className="text-primary">{line}</span></>}
              </span>
            ))}
          </h1>
          <p className="mx-auto mt-4 sm:mt-5 max-w-xl text-[14px] text-muted-foreground sm:text-lg px-2">
            {t("sub")}
          </p>
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="premium" size="lg" className="gap-2 w-full sm:w-auto">
                {t("cta_start")} <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/pricing" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                {t("cta_demo")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Showcase */}
      <section className="mx-auto max-w-5xl px-4 pb-16">
        <div className="text-center mb-10 animate-slideUp">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">{t("showcase_title")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("showcase_sub")}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              name: "Canari Afrobistrot",
              desc: "Le soleil dans vos assiettes — identité culinaire célébrant l'hospitalité africaine.",
              img: "/images/canari-cover.jpg",
              color: "#D4A017",
              tags: ["Brand Design", "2025", "Abidjan"],
              url: "https://galistudioci.com/case-study/canari",
            },
            {
              name: "CloutDealer",
              desc: "Fame, Fluence, Fun — identité avant-gardiste pour architectes de l'impact positif.",
              img: "/images/cloutdealer-cover.jpg",
              color: "#8BC34A",
              tags: ["Brand Design", "2025", "Abidjan"],
              url: "https://galistudioci.com/case-study/cloutdealer",
            },
            {
              name: "Celestino",
              desc: "L'apesanteur d'une combustion : feuille, flamme, fumée.",
              img: "/images/celestino-cover.jpg",
              color: "#C9A96E",
              tags: ["Brand Design", "2025", "Abidjan"],
              url: "https://galistudioci.com/case-study/celestino",
            },
          ].map((project, i) => (
            <a
              key={project.name}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-border bg-card overflow-hidden animate-slideUp transition-all hover:shadow-lg hover:-translate-y-1"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={project.img}
                  alt={project.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <h3 className="absolute bottom-3 left-4 font-display text-lg font-bold text-white">
                  {project.name}
                </h3>
              </div>
              <div className="p-4">
                <p className="text-[13px] text-muted-foreground leading-relaxed mb-3">{project.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-medium border border-border text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </a>
          ))}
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
          {t("footer")}
        </p>
      </footer>
    </div>
  );
};

export default Index;
