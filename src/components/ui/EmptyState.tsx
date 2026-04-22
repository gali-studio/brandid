import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center page-enter">
      <div className="w-16 h-16 rounded-2xl bg-[#F5F4F2] flex items-center justify-center mb-4">
        <Icon size={28} className="text-[#9E9A97]" />
      </div>
      <h3 className="text-sm font-semibold text-[#1A1A18] mb-1">{title}</h3>
      <p className="text-xs text-[#9E9A97] max-w-xs leading-relaxed mb-6">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="bg-gradient-to-br from-[#FF6600] to-[#FF8C00] text-white rounded-full px-6 py-2.5 text-sm font-semibold hover:opacity-95 transition-opacity"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
