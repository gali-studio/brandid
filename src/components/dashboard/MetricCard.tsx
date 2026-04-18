import { useNavigate } from "react-router-dom";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  change?: string;
  href?: string;
}

const MetricCard = ({ icon: Icon, label, value, change, href }: MetricCardProps) => {
  const navigate = useNavigate();

  const valueColor = (() => {
    if (typeof value !== "string" || !value.endsWith("%")) return "text-[#1A1A18]";
    const num = parseInt(value);
    if (num >= 81) return "text-[#FF6600]";
    if (num >= 61) return "text-[#16a34a]";
    if (num >= 31) return "text-[#d97706]";
    return "text-[#f87171]";
  })();

  return (
    <div
      onClick={() => href && navigate(href)}
      className="group relative flex items-start gap-3 rounded-[20px] bg-white p-5 cursor-pointer transition-colors hover:bg-[#FAFAF9] animate-slideUp"
    >
      <Icon className="h-5 w-5 text-[#9E9A97] shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9E9A97] truncate">{label}</p>
        <p className={`text-3xl font-bold leading-tight ${valueColor}`} style={{ letterSpacing: "-0.02em" }}>
          {value}
        </p>
        {change && <p className="text-[11px] text-[#16a34a]">{change}</p>}
      </div>
    </div>
  );
};

export default MetricCard;
