import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number | null;
  valueColor?: string;
}

const KpiCard = ({ label, value, icon: Icon, trend, valueColor }: KpiCardProps) => {
  const sign = trend == null || !isFinite(trend) ? null : trend > 0 ? "pos" : trend < 0 ? "neg" : "neutral";

  return (
    <div className="bg-white rounded-[20px] p-5 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-[#9E9A97] mb-1">{label}</div>
          <div className="text-3xl font-bold" style={{ color: valueColor ?? "#1A1A18" }}>
            {value}
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[rgba(255,102,0,0.08)]">
          <Icon size={18} className="text-[#FF6600]" />
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {sign === "pos" && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-0.5 bg-[rgba(22,163,74,0.1)] text-[#16a34a]">
            <TrendingUp size={12} /> +{Math.abs(trend!).toFixed(0)}%
          </span>
        )}
        {sign === "neg" && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-0.5 bg-[rgba(239,68,68,0.1)] text-[#dc2626]">
            <TrendingDown size={12} /> -{Math.abs(trend!).toFixed(0)}%
          </span>
        )}
        {(sign === "neutral" || sign === null) && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-0.5 bg-[rgba(0,0,0,0.06)] text-[#9E9A97]">
            —
          </span>
        )}
        <span className="text-[10px] text-[#9E9A97]">vs mois dernier</span>
      </div>
    </div>
  );
};

export default KpiCard;
