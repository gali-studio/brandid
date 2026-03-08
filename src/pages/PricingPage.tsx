import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PricingJsonLd } from "@/components/shared/PricingJsonLd";

const plans = [
  {
    name: "Starter",
    price: "Gratuit",
    period: "",
    description: "Pour démarrer et tester BrandId",
    color: "hsl(var(--border))",
    recommended: false,
    features: [
      "5 brand books",
      "3 collaborateurs",
      "Templates de base",
      "Commentaires",
      "Lien public partageable",
      "Support email",
    ],
    cta: "Commencer gratuitement",
    ctaAction: "register",
  },
  {
    name: "Pro",
    price: "8 000",
    period: "FCFA/mois",
    description: "Pour les agences et freelances",
    color: "hsl(var(--primary))",
    recommended: true,
    features: [
      "Brand books illimités",
      "5 collaborateurs",
      "Live CDN Links",
      "Analytics visiteurs",
      "Mode Présentation",
      "Comparaison versions",
      "Figma + Canva",
      "Gestion des expirations",
    ],
    cta: "Essai 14 jours gratuits",
    ctaAction: "upgrade-pro",
  },
  {
    name: "Studio",
    price: "22 000",
    period: "FCFA/mois",
    description: "Pour les studios et grandes agences",
    color: "#7C3AED",
    recommended: false,
    features: [
      "Tout Pro +",
      "Collaborateurs illimités",
      "API REST & Webhooks",
      "Marque blanche",
      "Adobe Creative Cloud",
      "Support prioritaire",
    ],
    cta: "Contacter les ventes",
    ctaAction: "contact",
  },
  {
    name: "Bespoke",
    price: "Sur devis",
    period: "",
    description: "Entreprises et groupes multi-marques",
    color: "hsl(var(--foreground))",
    recommended: false,
    features: [
      "Tout Studio +",
      "SLA garanti",
      "Onboarding dédié",
      "Développement sur mesure",
      "SSO & audit logs",
    ],
    cta: "Contacter les ventes",
    ctaAction: "contact",
  },
];

const PricingPage = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: "Plans BrandId — Tarifs FCFA",
    description: "Comparez les plans Starter, Pro et Studio de BrandId. Tarifs en FCFA pour les agences africaines.",
    robots: "index, follow",
  });

  const handleCta = (action: string) => {
    if (action === "register") navigate("/register");
    else if (action === "upgrade-pro") navigate("/register");
    else if (action === "contact") window.location.href = "mailto:hello@brandid.io";
  };

  return (
    <div className="min-h-screen bg-background">
      <PricingJsonLd />
      {/* Nav */}
      <header className="border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-[12px] font-bold text-primary-foreground">B</span>
            </div>
            <span className="text-[18px] font-bold text-foreground">
              Brand<span className="text-primary">Id</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">Connexion</Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Commencer
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[920px] px-4 md:px-6 py-8 md:py-16">
        {/* Header */}
        <div className="text-center mb-8 md:mb-10 animate-slideUp">
          <h1 className="text-[24px] sm:text-[28px] md:text-[32px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
            Plans simples, sans surprise
          </h1>
          <p className="mt-2 text-[13px] md:text-[15px] text-muted-foreground">
            Paiement en FCFA · Wave · Orange Money · MTN MoMo · Carte bancaire
          </p>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12 md:mb-16">
          {plans.map((plan, i) => (
            <div
              key={plan.name}
              className={cn(
                "relative rounded-[20px] p-7 transition-all duration-150 hover:-translate-y-1 animate-slideUp",
                plan.recommended
                  ? "border-2 border-primary shadow-[0_8px_32px_hsl(24_100%_50%/0.12)]"
                  : "border border-border"
              )}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {plan.recommended && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[10px] font-bold text-primary-foreground">
                  Recommandé
                </span>
              )}

              <p className="text-[15px] font-bold text-foreground mb-1">{plan.name}</p>
              <p className="text-[12px] text-muted-foreground mb-4">{plan.description}</p>

              <div className="flex items-baseline gap-1 mb-5">
                <span className="text-[32px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-[13px] text-muted-foreground">{plan.period}</span>
                )}
              </div>

              <ul className="space-y-2.5 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[12px] text-foreground">
                    <Check className="h-3.5 w-3.5 text-success mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => handleCta(plan.ctaAction)}
                className={cn(
                  "w-full h-10 text-[13px] font-semibold",
                  plan.recommended
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : plan.ctaAction === "contact"
                      ? "bg-foreground text-background hover:bg-foreground/90"
                      : "bg-secondary text-foreground hover:bg-secondary/80"
                )}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>

        {/* Contact section */}
        <div className="text-center animate-slideUp border-t border-border pt-8 md:pt-10">
          <h2 className="text-[18px] md:text-[20px] font-bold text-foreground mb-2">Questions ?</h2>
          <p className="text-[13px] text-muted-foreground mb-5 max-w-[400px] mx-auto">
            Notre équipe est disponible pour vous accompagner dans le choix du plan adapté à vos besoins.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => window.location.href = "mailto:hello@brandid.io"}
              className="h-9 gap-1.5 text-[13px] w-full sm:w-auto"
            >
              <Mail className="h-3.5 w-3.5" />
              Nous écrire
            </Button>
            <Link to="/register">
              <Button className="h-9 gap-1.5 text-[13px] bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto">
                Commencer gratuitement
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-6">
        <p className="text-center text-[11px] text-muted-foreground">
          © 2026 BrandId. Tous droits réservés.
        </p>
      </footer>
    </div>
  );
};

export default PricingPage;
