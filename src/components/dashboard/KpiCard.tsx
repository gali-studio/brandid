import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
}

const KpiCard = ({ label, value, icon: Icon }: KpiCardProps) => (
  <div className="flex items-center gap-4 rounded-xl bg-white p-5">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft">
      <Icon size={18} className="text-brand-ink" />
    </div>
    <div className="min-w-0">
      <div className="text-2xl font-bold leading-tight text-ink">{value}</div>
      <div className="text-xs text-ink-soft">{label}</div>
    </div>
  </div>
);

export default KpiCard;
