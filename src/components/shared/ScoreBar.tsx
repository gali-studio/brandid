import { cn } from "@/lib/utils";

interface ScoreBarProps {
  score: number;
  maxScore?: number;
  size?: "sm" | "md";
}

const ScoreBar = ({ score, maxScore = 100, size = "md" }: ScoreBarProps) => {
  const pct = Math.min(100, Math.max(0, (score / maxScore) * 100));
  const color =
    pct >= 80 ? "bg-success" : pct >= 50 ? "bg-warning" : "bg-destructive";

  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "overflow-hidden rounded-full bg-secondary",
          size === "sm" ? "h-1.5 w-16" : "h-2 w-24"
        )}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-700", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span
        className={cn(
          "font-display font-semibold",
          size === "sm" ? "text-xs" : "text-sm",
          "text-foreground"
        )}
      >
        {score}%
      </span>
    </div>
  );
};

export default ScoreBar;
