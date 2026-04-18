import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewerTheme } from "@/hooks/useViewerTheme";

interface ThemeToggleProps {
  theme: ViewerTheme;
  onChange: (next: ViewerTheme) => void;
  disabled?: boolean;
  className?: string;
}

const ThemeToggle = ({ theme, onChange, disabled, className }: ThemeToggleProps) => {
  return (
    <div
      role="group"
      aria-label="Aperçu thème"
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-surface-container-high/60 p-1",
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange("dark")}
        aria-pressed={theme === "dark"}
        title="Aperçu thème sombre"
        className={cn(
          "flex items-center justify-center rounded-full p-1.5 transition-all",
          theme === "dark"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Moon className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onChange("light")}
        aria-pressed={theme === "light"}
        title="Aperçu thème clair"
        className={cn(
          "flex items-center justify-center rounded-full p-1.5 transition-all",
          theme === "light"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Sun className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default ThemeToggle;
