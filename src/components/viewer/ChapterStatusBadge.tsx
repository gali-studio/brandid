import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Sparkles, FlaskConical, CheckCircle2, Clock, Ban, AlertCircle, ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ChapterStatus =
  | "nouveau"
  | "beta"
  | "stable"
  | "en_revision"
  | "deprecie"
  | "a_corriger";

interface StatusCfg {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  classes: string;
  iconFill?: boolean;
}

export const chapterStatusConfig: Record<ChapterStatus, StatusCfg> = {
  nouveau: {
    label: "Nouveau",
    icon: Sparkles,
    classes:
      "bg-[rgba(139,92,246,0.1)] text-[#a78bfa] border-[rgba(167,139,250,0.2)]",
  },
  beta: {
    label: "Bêta",
    icon: FlaskConical,
    classes:
      "bg-[rgba(251,191,36,0.1)] text-[#fbbf24] border-[rgba(251,191,36,0.2)]",
  },
  stable: {
    label: "Stable",
    icon: CheckCircle2,
    classes:
      "bg-[rgba(34,197,94,0.1)] text-[#4ade80] border-[rgba(74,222,128,0.2)]",
    iconFill: true,
  },
  en_revision: {
    label: "En révision",
    icon: Clock,
    classes:
      "bg-[rgba(59,130,246,0.1)] text-[#60a5fa] border-[rgba(96,165,250,0.2)]",
  },
  deprecie: {
    label: "Déprécié",
    icon: Ban,
    classes:
      "bg-[rgba(107,114,128,0.1)] text-[#9ca3af] border-[rgba(156,163,175,0.2)]",
  },
  a_corriger: {
    label: "À corriger",
    icon: AlertCircle,
    classes:
      "bg-[rgba(239,68,68,0.1)] text-[#f87171] border-[rgba(248,113,113,0.2)]",
  },
};

const ORDER: ChapterStatus[] = [
  "nouveau", "beta", "stable", "en_revision", "deprecie", "a_corriger",
];

interface Props {
  chapterId: string;
  status: ChapterStatus;
  canEdit?: boolean;
  onStatusChange?: (s: ChapterStatus) => void;
}

const ChapterStatusBadge = ({
  chapterId, status, canEdit = true, onStatusChange,
}: Props) => {
  const safe: ChapterStatus = chapterStatusConfig[status] ? status : "stable";
  const cfg = chapterStatusConfig[safe];
  const Icon = cfg.icon;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const update = async (next: ChapterStatus) => {
    setOpen(false);
    if (next === safe) return;
    const { error } = await (supabase as any)
      .from("chapters")
      .update({ status: next })
      .eq("id", chapterId);
    if (error) {
      toast.error("Erreur mise à jour statut");
      return;
    }
    // Audit log (best-effort)
    try {
      const { data: ch } = await supabase
        .from("chapters")
        .select("brand_book_id, title")
        .eq("id", chapterId)
        .maybeSingle();
      if (ch) {
        const { logChange } = await import("@/lib/changelog");
        await logChange({
          brand_book_id: (ch as any).brand_book_id,
          action: "status_changed",
          entity_type: "chapter",
          entity_id: chapterId,
          entity_label: (ch as any).title,
          metadata: { from: safe, to: next },
        });
      }
    } catch { /* silent */ }
    toast.success(`Statut → ${chapterStatusConfig[next].label}`);
    onStatusChange?.(next);
  };

  const badge = (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[10px] font-semibold",
        cfg.classes,
      )}
      style={{ borderWidth: 0.5 }}
    >
      <Icon
        className="h-2.5 w-2.5"
        {...(cfg.iconFill ? { fill: "currentColor" } : {})}
      />
      {cfg.label}
      {canEdit && <ChevronDown className="h-2.5 w-2.5 opacity-70" />}
    </span>
  );

  if (!canEdit) return badge;

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer outline-none"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {badge}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-44 rounded-xl bg-white p-1 shadow-[0_12px_40px_rgba(28,27,27,0.12)]">
          {ORDER.map((s) => {
            const c = chapterStatusConfig[s];
            const I = c.icon;
            const active = s === safe;
            return (
              <button
                key={s}
                onClick={() => update(s)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] transition-colors hover:bg-secondary",
                  active && "bg-secondary",
                )}
              >
                <span
                  className={cn(
                    "inline-flex items-center justify-center rounded-full p-1",
                    c.classes,
                  )}
                >
                  <I
                    className="h-3 w-3"
                    {...(c.iconFill ? { fill: "currentColor" } : {})}
                  />
                </span>
                <span className="text-foreground">{c.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ChapterStatusBadge;
