import { Monitor, Moon, Sun } from "lucide-react";
import { setTheme, useTheme, type ThemeChoice } from "@/lib/theme";
import { cn } from "@/lib/utils";

const CHOICES: { id: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { id: "system", label: "Thème du système", icon: Monitor },
  { id: "light", label: "Thème clair", icon: Sun },
  { id: "dark", label: "Thème sombre", icon: Moon },
];

const ThemeSwitch = ({ className }: { className?: string }) => {
  const theme = useTheme();
  return (
    <div role="group" aria-label="Thème de l'interface" className={cn("inline-flex items-center rounded-full border border-line bg-inset p-0.5", className)}>
      {CHOICES.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => setTheme(id)}
          aria-pressed={theme === id}
          aria-label={label}
          title={label}
          className={cn("flex h-11 w-11 items-center justify-center rounded-full transition-colors md:h-9 md:w-9", theme === id ? "bg-repere text-night" : "text-ink-soft hover:text-ink")}
        >
          <Icon size={16} aria-hidden />
        </button>
      ))}
    </div>
  );
};

export default ThemeSwitch;
