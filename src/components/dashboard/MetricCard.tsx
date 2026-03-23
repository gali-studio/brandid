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
      className="group relative flex items-center gap-3 rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-3 sm:p-4 cursor-pointer transition-all hover:shadow-[0_16px_48px_rgba(28,27,27,0.08)] animate-slideUp overflow-hidden"
    >
      {/* Subtle gradient accent on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[14px] bg-primary/10">
        <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">{label}</p>
        <p className={`text-[20px] sm:text-[26px] font-bold leading-tight ${scoreColor}`} style={{ letterSpacing: "-0.02em" }}>
          {value}
        </p>
        {change && <p className="text-[10px] sm:text-[11px] text-success">{change}</p>}
      </div>
    </div>
  );
};

export default MetricCard;
