import { useLang } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils";

interface LanguageSwitchProps {
  size?: "sm" | "md";
}

const LanguageSwitch = ({ size = "sm" }: LanguageSwitchProps) => {
  const { lang, setLang } = useLang();

  const btnBase = cn(
    "rounded-full font-semibold transition-all duration-150 cursor-pointer select-none",
    size === "sm" ? "px-3 py-1 text-[12px]" : "px-4 py-1.5 text-[13px]"
  );

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/50",
        size === "sm" ? "p-[3px]" : "p-[3px]"
      )}
    >
      <button
        onClick={() => setLang("fr")}
        className={cn(
          btnBase,
          lang === "fr"
            ? "bg-foreground text-background shadow-sm"
            : "bg-transparent text-muted-foreground hover:text-foreground"
        )}
      >
        FR
      </button>
      <button
        onClick={() => setLang("en")}
        className={cn(
          btnBase,
          lang === "en"
            ? "bg-foreground text-background shadow-sm"
            : "bg-transparent text-muted-foreground hover:text-foreground"
        )}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageSwitch;
