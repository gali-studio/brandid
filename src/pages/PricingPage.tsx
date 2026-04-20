import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PricingJsonLd } from "@/components/shared/PricingJsonLd";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PricingTable from "@/components/pricing/PricingTable";
import { PLANS, formatPrice } from "@/data/features";

const PricingPage = () => {
  const navigate = useNavigate();
  const [annual, setAnnual] = useState(true);
  const period = annual ? "annual" : "monthly";

  usePageMeta({
    title: "Tarifs — BrandId",
    description: "Comparez les plans Gratuit, Pro et Studio de BrandId.",
    robots: "index, follow",
  });

  const handleCta = (planId: string) => {
    if (planId === "free") navigate("/register");
    else if (planId === "studio") window.location.href = "mailto:studio@brandid.online";
    else navigate(`/register?plan=${planId}`);
  };

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PricingJsonLd />
      <PublicNavbar />

      {/* Hero */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card text-center">
          <span className="titan-eyebrow">Tarifs flexibles</span>
          <h1 className="titan-h1 mt-3 mb-4">
            Tarifs simples,<br />possibilités illimitées.
          </h1>
          <p className="titan-lead max-w-xl mx-auto mb-8">
            Sans engagement. Annulable à tout moment.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm font-semibold ${!annual ? "text-[#1A1A18]" : "text-[#9E9A97]"}`}>
              Mensuel
            </span>
            <button
              onClick={() => setAnnual(!annual)}
              className="bg-[#F5F4F2] rounded-full p-1 w-14 h-7 relative transition-colors"
              aria-label="Toggle billing period"
            >
              <div
                className={`w-5 h-5 bg-[#FF6600] rounded-full transition-transform duration-200 ${
                  annual ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
            <span className={`text-sm font-semibold flex items-center gap-2 ${annual ? "text-[#1A1A18]" : "text-[#9E9A97]"}`}>
              Annuel
              <span className="bg-[#FF6600]/10 text-[#FF6600] text-[10px] font-black px-2 py-0.5 rounded-full">
                -40%
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Pricing Cards — data-driven from PLANS[] */}
      <section className="titan-container mt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => {
            const isDark = plan.highlighted;
            return (
              <div
                key={plan.id}
                className={`${isDark ? "titan-card-dark" : "titan-card"} flex flex-col relative overflow-hidden`}
              >
                {plan.badge && (
                  <div className="absolute top-6 right-[-35px] bg-gradient-to-r from-[#FF5A1F] to-[#FFA94D] text-white text-[10px] font-black py-1 px-10 rotate-45 tracking-[0.05em] uppercase">
                    {plan.badge}
                  </div>
                )}
                <h3 className={`font-bold text-xl mb-2 ${isDark ? "text-white" : "text-[#1A1A18]"}`}>
                  {plan.name}
                </h3>
                <div
                  className={`text-5xl font-black tracking-[-0.02em] ${
                    isDark ? "text-white" : "text-[#1A1A18]"
                  }`}
                >
                  {formatPrice(plan, period)}
                  {plan.price.monthly > 0 && (
                    <span className={`text-sm ${isDark ? "text-white/55" : "text-[#6B6967]"}`}>
                      /mo
                    </span>
                  )}
                </div>
                <p
                  className={`text-sm mb-8 mt-2 leading-relaxed ${
                    isDark ? "text-white/55" : "text-[#6B6967]"
                  }`}
                >
                  {plan.description}
                </p>
                <button
                  onClick={() => handleCta(plan.id)}
                  className={`mt-auto w-full ${
                    isDark
                      ? "titan-cta-orange"
                      : plan.id === "studio"
                      ? "titan-cta-ghost"
                      : "titan-cta-ghost"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>
        <p className="text-center text-[#9E9A97] text-xs pt-6">
          💳 Paiement sécurisé par carte bancaire
        </p>
      </section>

      {/* Comparison table — fully data-driven */}
      <section className="titan-container mt-6 mb-16">
        <PricingTable />
      </section>

      <Footer />
    </div>
  );
};

export default PricingPage;
