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
      className="flex items-center gap-4 rounded-xl border border-border bg-card p-3.5 cursor-pointer transition-all hover:border-primary/30 hover:shadow-sm animate-slideUp"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className={`text-[26px] font-bold leading-tight ${scoreColor}`} style={{ letterSpacing: "-0.02em" }}>
          {value}
        </p>
        {change && <p className="text-[11px] text-success">{change}</p>}
      </div>
    </div>
  );
};

export default MetricCard;
