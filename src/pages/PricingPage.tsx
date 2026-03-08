import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PricingJsonLd } from "@/components/shared/PricingJsonLd";
import { useT } from "@/lib/i18n/LanguageContext";
import LanguageSwitch from "@/components/shared/LanguageSwitch";

const PricingPage = () => {
  const navigate = useNavigate();
  const t = useT("pricing");

  usePageMeta({
    title: "Plans BrandId — Tarifs FCFA",
    description: "Comparez les plans Starter, Pro et Studio de BrandId. Tarifs en FCFA pour les agences africaines.",
    robots: "index, follow",
  });

  const plans = [
    {
      name: t("starter_name"),
      price: t("starter_price"),
      period: "",
      description: t("starter_desc"),
      color: "hsl(var(--border))",
      recommended: false,
      features: [
        `5 ${t("feature_books")}`,
        t("feature_members_3"),
        t("feature_templates"),
        t("feature_comments"),
        t("feature_public_link"),
        t("feature_email_support"),
      ],
      cta: t("cta_free"),
      ctaAction: "register",
    },
    {
      name: t("pro_name"),
      price: t("pro_price"),
      period: t("pro_period"),
      description: t("pro_desc"),
      color: "hsl(var(--primary))",
      recommended: true,
      features: [
        t("feature_books_unlimited"),
        t("feature_members_5"),
        t("feature_cdn"),
        t("feature_analytics"),
        t("feature_presentation"),
        t("feature_versions"),
        t("feature_figma_canva"),
        t("feature_expirations"),
      ],
      cta: t("cta_upgrade"),
      ctaAction: "upgrade-pro",
    },
    {
      name: t("studio_name"),
      price: t("studio_price"),
      period: t("studio_period"),
      description: t("studio_desc"),
      color: "#7C3AED",
      recommended: false,
      features: [
        t("feature_all_pro"),
        t("feature_members_unlimited"),
        t("feature_api"),
        t("feature_whitelabel"),
        t("feature_adobe"),
        t("feature_priority_support"),
      ],
      cta: t("cta_contact"),
      ctaAction: "contact",
    },
    {
      name: t("bespoke_name"),
      price: t("bespoke_price"),
      period: "",
      description: t("bespoke_desc"),
      color: "hsl(var(--foreground))",
      recommended: false,
      features: [
        t("feature_all_studio"),
        t("feature_sla"),
        t("feature_onboarding"),
        t("feature_custom_dev"),
        t("feature_sso"),
      ],
      cta: t("cta_contact"),
      ctaAction: "contact",
    },
  ];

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
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">{t("login")}</Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                {t("register")}
              </Button>
            </Link>
            <LanguageSwitch size="sm" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[920px] px-4 md:px-6 py-8 md:py-16">
        {/* Header */}
        <div className="text-center mb-8 md:mb-10 animate-slideUp">
          <h1 className="text-[24px] sm:text-[28px] md:text-[32px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
            {t("title")}
          </h1>
          <p className="mt-2 text-[13px] md:text-[15px] text-muted-foreground">
            {t("payment_sub")}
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
                  {t("recommended")}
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
          <h2 className="text-[18px] md:text-[20px] font-bold text-foreground mb-2">{t("questions")}</h2>
          <p className="text-[13px] text-muted-foreground mb-5 max-w-[400px] mx-auto">
            {t("questions_sub")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => window.location.href = "mailto:hello@brandid.io"}
              className="h-9 gap-1.5 text-[13px] w-full sm:w-auto"
            >
              <Mail className="h-3.5 w-3.5" />
              {t("contact_us")}
            </Button>
            <Link to="/register">
              <Button className="h-9 gap-1.5 text-[13px] bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto">
                {t("cta_free")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-6">
        <p className="text-center text-[11px] text-muted-foreground">
          {t("footer")}
        </p>
      </footer>
    </div>
  );
};

export default PricingPage;
