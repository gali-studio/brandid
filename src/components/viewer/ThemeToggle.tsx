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
        "inline-flex items-center gap-0.5 rounded-full bg-black/[0.06] p-1",
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange("light")}
        aria-pressed={theme === "light"}
        title="Mode clair"
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full transition-all",
          theme === "light"
            ? "bg-white text-[#FF6600] shadow-[0_1px_4px_rgba(0,0,0,0.12)]"
            : "text-[#9E9A97] hover:text-[#6B6967]",
        )}
      >
        <Sun size={13} strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={() => onChange("dark")}
        aria-pressed={theme === "dark"}
        title="Mode sombre"
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full transition-all",
          theme === "dark"
            ? "bg-[#1A1A18] text-[#FF6600] shadow-[0_1px_4px_rgba(0,0,0,0.2)]"
            : "text-[#9E9A97] hover:text-[#6B6967]",
        )}
      >
        <Moon size={13} strokeWidth={2} />
      </button>
    </div>
  );
};

export default ThemeToggle;
