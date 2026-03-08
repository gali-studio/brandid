import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PlanGateProps {
  plan?: string;
  children: React.ReactNode;
  onUpgrade?: () => void;
}

const PlanGate = ({ plan = "Pro", children, onUpgrade }: PlanGateProps) => {
  return (
    <div className="relative">
      {children}
      <div
        onClick={onUpgrade}
        className="absolute inset-0 rounded-xl cursor-pointer bg-card/88 backdrop-blur-sm flex flex-col items-center justify-center gap-2 z-10"
      >
        <span className="text-[28px]">✦</span>
        <p className="text-[13px] font-bold text-foreground">Plan {plan} requis</p>
        <Button
          size="sm"
          className="h-7 gap-1.5 text-[11px] bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Sparkles className="h-3 w-3" />
          Passer au {plan} →
        </Button>
      </div>
    </div>
  );
};

export default PlanGate;
