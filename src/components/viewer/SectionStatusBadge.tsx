import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type ValidationStatus = "approved" | "in_review" | "needs_changes" | "pending";

const statusConfig: Record<ValidationStatus, { label: string; bg: string; text: string; dot: string }> = {
  approved: { label: "Approuvé", bg: "bg-success-soft", text: "text-success", dot: "bg-success" },
  in_review: { label: "En revue", bg: "bg-warning-soft", text: "text-warning", dot: "bg-warning" },
  needs_changes: { label: "À modifier", bg: "bg-danger-soft", text: "text-danger", dot: "bg-danger" },
  pending: { label: "En attente", bg: "bg-black/[0.06]", text: "text-ink-soft", dot: "bg-ink-faint" },
};

interface SectionStatusBadgeProps {
  sectionId: string;
  status: ValidationStatus;
  onStatusChange: (newStatus: ValidationStatus) => void;
}

const SectionStatusBadge = ({ sectionId, status, onStatusChange }: SectionStatusBadgeProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const config = statusConfig[status] ?? statusConfig.pending;

  const handleSelect = async (newStatus: ValidationStatus) => {
    const previous = status;
    const { error } = await supabase
      .from("sections")
      .update({ validation_status: newStatus } as any)
      .eq("id", sectionId);

    if (error) toast.error(error.message);
    else {
      // Audit log (best-effort): retrieve brand_book_id via chapter
      try {
        const { data: sec } = await supabase
          .from("sections")
          .select("title, chapter_id, chapters(brand_book_id)")
          .eq("id", sectionId)
          .maybeSingle();
        const brandBookId = (sec as any)?.chapters?.brand_book_id;
        if (brandBookId) {
          const { logChange } = await import("@/lib/changelog");
          await logChange({
            brand_book_id: brandBookId,
            action: "status_changed",
            entity_type: "section",
            entity_id: sectionId,
            entity_label: (sec as any)?.title ?? null,
            metadata: { from: previous, to: newStatus },
          });
        }
      } catch { /* silent */ }
      toast.success(`Statut → ${statusConfig[newStatus].label}`);
      onStatusChange(newStatus);
    }
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors", config.bg, config.text)}
      >
        <div className={cn("h-[5px] w-[5px] rounded-full", config.dot)} />
        {config.label}
      </button>
      {open && (
        <div className="absolute left-0 top-9 z-50 w-44 rounded-2xl bg-white shadow-float py-1 animate-scaleIn origin-top-left">
          {(Object.keys(statusConfig) as ValidationStatus[]).map((s) => (
            <button
              key={s}
              onClick={() => handleSelect(s)}
              className={cn(
                "flex w-full items-center gap-2 px-3 py-2 text-xs transition-colors hover:bg-inset",
                s === status ? "font-semibold" : ""
              )}
            >
              <div className={cn("h-[5px] w-[5px] rounded-full", statusConfig[s].dot)} />
              <span className={statusConfig[s].text}>{statusConfig[s].label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SectionStatusBadge;
export { statusConfig };
export type { ValidationStatus };
