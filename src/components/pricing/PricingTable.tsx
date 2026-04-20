import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, X, Info } from "lucide-react";
import {
  PLANS,
  FEATURE_CATEGORIES,
  getFeaturesByCategory,
  formatPrice,
  type FeatureCategory,
} from "@/data/features";

export function PricingTable() {
  const [period, setPeriod] = useState<"monthly" | "annual">("annual");
  const featureGroups = getFeaturesByCategory();

  return (
    <div className="titan-card">
      {/* HEADER */}
      <h2 className="titan-h2 text-center mb-2">Comparaison détaillée</h2>
      <p className="titan-lead text-center max-w-xl mx-auto mb-6">
        Toutes les fonctionnalités actuellement disponibles dans BrandId
      </p>

      {/* TOGGLE mensuel/annuel */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex bg-[#F5F4F2] rounded-full p-1 gap-0.5">
          {(["monthly", "annual"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                period === p
                  ? "bg-white text-[#1A1A18] shadow-sm"
                  : "text-[#9E9A97] hover:text-[#6B6967]"
              }`}
            >
              {p === "monthly" ? "Mensuel" : "Annuel"}
              {p === "annual" && (
                <span className="bg-[#FF6600]/10 text-[#FF6600] text-[10px] font-black px-1.5 py-0.5 rounded-full">
                  -40%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* TABLEAU */}
      <div className="overflow-x-auto -mx-2">
        <table className="w-full text-sm">
          {/* EN-TÊTE COLONNES */}
          <thead>
            <tr>
              <th className="text-left py-4 px-2" style={{ width: "40%" }} />
              {PLANS.map((plan) => (
                <th key={plan.id} className="text-left py-4 px-2 align-top">
                  {plan.badge && (
                    <span className="inline-block bg-[#FF6600]/10 text-[#FF6600] text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full mb-2">
                      {plan.badge}
                    </span>
                  )}
                  <div className="font-bold text-base text-[#1A1A18]">{plan.name}</div>
                  <div className="text-2xl font-black tracking-[-0.02em] text-[#1A1A18] mt-1">
                    {formatPrice(plan, period)}
                  </div>
                  {plan.price.monthly > 0 && (
                    <div className="text-[11px] text-[#9E9A97] font-normal">
                      /mois
                      {period === "annual" && " · facturé annuellement"}
                    </div>
                  )}
                  <Link
                    to={plan.id === "free" ? "/register" : "/pricing"}
                    className={`mt-3 block w-full py-2 rounded-full text-xs font-semibold text-center transition-all ${
                      plan.highlighted
                        ? "bg-gradient-to-br from-[#FF6600] to-[#FF8C00] text-white hover:opacity-90"
                        : plan.id === "free"
                        ? "bg-[#F5F4F2] text-[#1A1A18] hover:bg-[rgba(0,0,0,0.06)]"
                        : "bg-white text-[#1A1A18] hover:bg-[rgba(0,0,0,0.04)]"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>

          {/* LIGNES groupées par catégorie */}
          <tbody>
            {(Object.entries(featureGroups) as [FeatureCategory, typeof featureGroups[FeatureCategory]][]).map(
              ([cat, feats]) => {
                if (!feats.length) return null;
                return (
                  <>
                    <tr key={`cat-${cat}`}>
                      <td
                        colSpan={PLANS.length + 1}
                        className="pt-8 pb-2 px-2 text-[10px] uppercase tracking-[0.1em] font-semibold text-[#9E9A97]"
                      >
                        {FEATURE_CATEGORIES[cat]}
                      </td>
                    </tr>
                    {feats.map((feature) => (
                      <tr
                        key={feature.id}
                        className="border-t-[0.5px] border-[rgba(0,0,0,0.06)]"
                      >
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-sm ${
                                feature.highlight
                                  ? "text-[#1A1A18] font-semibold"
                                  : "text-[#1A1A18] font-medium"
                              }`}
                            >
                              {feature.label}
                            </span>
                            {feature.comingSoon && (
                              <span className="text-[9px] uppercase font-black tracking-wide bg-[#FF6600]/10 text-[#FF6600] px-1.5 py-0.5 rounded-full">
                                Bientôt
                              </span>
                            )}
                            {feature.tooltip && (
                              <span
                                title={feature.tooltip}
                                className="text-[#9E9A97] hover:text-[#6B6967] cursor-help"
                              >
                                <Info size={12} />
                              </span>
                            )}
                          </div>
                        </td>
                        {PLANS.map((plan) => {
                          const val = feature[plan.id];
                          return (
                            <td key={plan.id} className="py-3 px-2">
                              {val === true ? (
                                <Check size={16} className="text-[#16a34a]" strokeWidth={2.5} />
                              ) : val === false ? (
                                <X size={16} className="text-[#9E9A97]/40" strokeWidth={2} />
                              ) : (
                                <span className="text-[#1A1A18] font-semibold text-sm">
                                  {val}
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </>
                );
              }
            )}
          </tbody>
        </table>
      </div>

      {/* NOTE BAS DE PAGE */}
      <p className="text-center text-xs text-[#9E9A97] mt-8">
        Les fonctionnalités sont mises à jour en continu. Consultez le{" "}
        <Link to="/changelog" className="text-[#FF6600] hover:underline font-medium">
          changelog
        </Link>{" "}
        pour suivre les nouveautés.
      </p>
    </div>
  );
}

export default PricingTable;
