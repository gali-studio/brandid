import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
}

const KpiCard = ({ label, value, icon: Icon }: KpiCardProps) => (
  <div className="flex items-center gap-4 rounded-[20px] bg-white p-5">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(255,102,0,0.08)]">
      <Icon size={18} className="text-[#FF6600]" />
    </div>
    <div className="min-w-0">
      <div className="text-2xl font-bold leading-tight text-[#1A1A18]">{value}</div>
      <div className="text-xs text-[#6B6967]">{label}</div>
    </div>
  </div>
);

export default KpiCard;
