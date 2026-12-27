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
      aria-label="Thème"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full bg-line p-1",
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange("light")}
        aria-pressed={theme === "light"}
        aria-label="Thème clair"
        title="Mode clair"
        className={cn(
          "flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded-full transition-all",
          theme === "light"
            ? "bg-white text-ink shadow-card"
            : "text-ink-faint hover:text-ink-soft",
        )}
      >
        <Sun size={13} strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={() => onChange("dark")}
        aria-pressed={theme === "dark"}
        aria-label="Thème sombre"
        title="Mode sombre"
        className={cn(
          "flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded-full transition-all",
          theme === "dark"
            ? "bg-night text-white shadow-card"
            : "text-ink-faint hover:text-ink-soft",
        )}
      >
        <Moon size={13} strokeWidth={2} />
      </button>
    </div>
  );
};

export default ThemeToggle;
