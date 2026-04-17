import { useUser } from "@/hooks/useUser";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

const PLAN_RANK: Record<string, number> = {
  starter: 0,
  free: 0,
  pro: 1,
  studio: 2,
  bespoke: 2,
};

interface PlanGateProps {
  feature?: string;
  requiredPlan?: "pro" | "studio";
  /** Legacy prop (kept for backwards compat) */
  plan?: string;
  /** Legacy prop (kept for backwards compat) */
  onUpgrade?: () => void;
  children: React.ReactNode;
}

const PlanGate = ({
  feature,
  requiredPlan,
  plan: legacyPlan,
  onUpgrade,
  children,
}: PlanGateProps) => {
  const { subscription } = useUser();

  // Determine target plan (support legacy "Pro" string too)
  const target: "pro" | "studio" =
    requiredPlan ??
    (legacyPlan && legacyPlan.toLowerCase().startsWith("studio") ? "studio" : "pro");

  const currentPlan = (subscription?.plan as string) ?? "starter";
  const hasAccess = (PLAN_RANK[currentPlan] ?? 0) >= PLAN_RANK[target];

  if (hasAccess) return <>{children}</>;

  const label = target === "studio" ? "Studio" : "Pro";

  return (
    <div className="relative">
      <div className="blur-sm pointer-events-none select-none opacity-40">{children}</div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-container-lowest/80 rounded-xl">
        <Lock className="h-7 w-7 text-muted-foreground/40 mb-2" />
        <p className="text-sm font-medium text-foreground mb-1">Plan {label} requis</p>
        {feature && (
          <p className="text-xs text-muted-foreground mb-4 text-center px-4 max-w-xs">
            {feature}
          </p>
        )}
        {onUpgrade ? (
          <button
            onClick={onUpgrade}
            className="bg-gradient-to-br from-primary to-primary-container text-on-primary text-xs font-semibold px-4 py-2 rounded-[14px]"
          >
            Voir les plans →
          </button>
        ) : (
          <Link
            to="/pricing"
            className="bg-gradient-to-br from-primary to-primary-container text-on-primary text-xs font-semibold px-4 py-2 rounded-[14px]"
          >
            Voir les plans →
          </Link>
        )}
      </div>
    </div>
  );
};

export default PlanGate;
