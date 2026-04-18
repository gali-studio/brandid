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

  const scoreColor = typeof value === "string" && value.endsWith("%")
    ? (() => {
        const num = parseInt(value);
        if (num >= 80) return "text-success";
        if (num >= 50) return "text-warning";
        return "text-destructive";
      })()
    : "text-foreground";

  return (
    <div
      onClick={() => href && navigate(href)}
      className="group relative flex items-center gap-3 rounded-2xl bg-white p-5 cursor-pointer transition-colors hover:bg-[#FAFAF9] animate-slideUp"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[rgba(255,102,0,0.08)]">
        <Icon className="h-5 w-5 text-[#FF6600]" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9E9A97] truncate">{label}</p>
        <p className={`text-3xl font-bold leading-tight ${scoreColor === "text-foreground" ? "text-[#1A1A18]" : scoreColor}`} style={{ letterSpacing: "-0.02em" }}>
          {value}
        </p>
        {change && <p className="text-[11px] text-success">{change}</p>}
      </div>
    </div>
  );
};

export default MetricCard;
