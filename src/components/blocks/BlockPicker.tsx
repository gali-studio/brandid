import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { useUser } from "@/hooks/useUser";

// ─── Types ─────────────────────────────────────────────────────
export interface BlockPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (blockType: string) => void;
  /** The button that triggered the picker — used to anchor the popover */
  anchorRef: React.RefObject<HTMLElement>;
}

interface BlockItem {
  type: string;
  label: string;
  icon: string; // Material Symbols name
  pro?: boolean;
}

// ─── Catalog ───────────────────────────────────────────────────
const CONTENT: BlockItem[] = [
  { type: "text", label: "Texte", icon: "notes" },
  { type: "image", label: "Image", icon: "image" },
  { type: "colors_pro", label: "Couleurs", icon: "palette" },
  { type: "typography", label: "Typographie", icon: "text_fields" },
  { type: "dodont", label: "Do/Don't", icon: "rule" },
  { type: "tokens", label: "Tokens", icon: "token", pro: true },
];

const ADVANCED: BlockItem[] = [
  { type: "spacing", label: "Espacement", icon: "space_bar", pro: true },
  { type: "grid", label: "Grille", icon: "grid_view", pro: true },
  { type: "elevation", label: "Élévation", icon: "layers", pro: true },
  { type: "accessibility", label: "A11y", icon: "accessibility_new", pro: true },
  { type: "icon_library", label: "Icônes", icon: "interests", pro: true },
  { type: "illustrations", label: "Illustrations", icon: "brush", pro: true },
];

const RESOURCES: BlockItem[] = [
  { type: "link", label: "Lien", icon: "link" },
  { type: "file", label: "Fichier", icon: "attach_file" },
  { type: "asset", label: "Asset", icon: "upload_file" },
];

// ─── Plan ranking ──────────────────────────────────────────────
const PLAN_RANK: Record<string, number> = {
  starter: 0,
  free: 0,
  pro: 1,
  studio: 2,
  bespoke: 2,
};

// ─── Material Symbols loader (one-shot) ────────────────────────
let symbolsLoaded = false;
function ensureMaterialSymbols() {
  if (symbolsLoaded || typeof document === "undefined") return;
  const id = "material-symbols-rounded-link";
  if (!document.getElementById(id)) {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0";
    document.head.appendChild(link);
  }
  symbolsLoaded = true;
}

// ─── Card component ────────────────────────────────────────────
function BlockTypeCard({
  item,
  locked,
  onClick,
}: {
  item: BlockItem;
  locked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col items-center gap-2.5 rounded-[16px] bg-[#F5F4F2] p-4 transition-all duration-100 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:ring-2 hover:ring-[rgba(255,102,0,0.15)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,102,0,0.4)] ${
        locked ? "opacity-60" : ""
      }`}
    >
      {item.pro && (
        <span className="absolute right-1.5 top-1.5 rounded-full bg-[rgba(255,102,0,0.1)] px-1.5 py-0.5 text-[9px] font-semibold text-[#FF6600]">
          Pro
        </span>
      )}
      <span
        className="material-symbols-rounded text-[#1A1A18]"
        style={{ fontSize: 24, lineHeight: 1 }}
      >
        {item.icon}
      </span>
      <span className="text-center text-xs font-medium text-[#6B6967]">
        {item.label}
      </span>
    </button>
  );
}

// ─── Section header ────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 mt-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[#9E9A97]">
      {children}
    </p>
  );
}

// ─── Main component ────────────────────────────────────────────
const BlockPicker = ({ open, onClose, onSelect, anchorRef }: BlockPickerProps) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const { subscription } = useUser();

  const currentPlan = (subscription?.plan as string) ?? "starter";
  const userRank = PLAN_RANK[currentPlan] ?? 0;

  // Load Material Symbols font once
  useEffect(() => {
    if (open) ensureMaterialSymbols();
  }, [open]);

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Position popover under the anchor (desktop only)
  useEffect(() => {
    if (!open || isMobile) {
      setPos(null);
      return;
    }
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const width = 420;
    const margin = 8;
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    const top = rect.bottom + margin;
    setPos({ top, left });
  }, [open, isMobile, anchorRef]);

  // Click-outside + Escape
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        !anchorRef.current?.contains(target)
      ) {
        onClose();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  const handleClick = (item: BlockItem) => {
    const locked = !!item.pro && userRank < PLAN_RANK.pro;
    if (locked) {
      toast.error("Passez au plan Pro pour débloquer ce bloc", {
        action: {
          label: "Voir les plans",
          onClick: () => (window.location.href = "/pricing"),
        },
      });
      return;
    }
    onSelect(item.type);
    onClose();
  };

  const renderGrid = (items: BlockItem[]) => (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => {
        const locked = !!item.pro && userRank < PLAN_RANK.pro;
        return (
          <BlockTypeCard
            key={item.type}
            item={item}
            locked={locked}
            onClick={() => handleClick(item)}
          />
        );
      })}
    </div>
  );

  const body = (
    <div className="flex flex-col">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#1A1A18]">Ajouter un bloc</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="text-[#9E9A97] transition-colors hover:text-[#1A1A18]"
        >
          <span
            className="material-symbols-rounded"
            style={{ fontSize: 20, lineHeight: 1 }}
          >
            close
          </span>
        </button>
      </div>

      <SectionLabel>Contenu</SectionLabel>
      {renderGrid(CONTENT)}

      <SectionLabel>Avancé</SectionLabel>
      {renderGrid(ADVANCED)}

      <SectionLabel>Ressources</SectionLabel>
      {renderGrid(RESOURCES)}

      {userRank < PLAN_RANK.pro && (
        <Link
          to="/pricing"
          onClick={onClose}
          className="mt-4 text-center text-[11px] font-medium text-[#FF6600] hover:underline"
        >
          Voir les plans Pro →
        </Link>
      )}
    </div>
  );

  // ─── Mobile: bottom sheet ──────────────────────────────────────
  if (isMobile) {
    return createPortal(
      <div
        className="fixed inset-0 z-[100] flex items-end justify-center bg-black/30 animate-in fade-in duration-150"
        onClick={onClose}
      >
        <div
          ref={popoverRef}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-t-[24px] bg-white p-5 shadow-[0_-8px_32px_rgba(0,0,0,0.15)] animate-in slide-in-from-bottom duration-200"
          role="dialog"
          aria-label="Ajouter un bloc"
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E3E0]" />
          {body}
        </div>
      </div>,
      document.body,
    );
  }

  // ─── Desktop: anchored popover ────────────────────────────────
  if (!pos) return null;

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Ajouter un bloc"
      style={{ top: pos.top, left: pos.left, width: 420 }}
      className="fixed z-[100] rounded-[24px] bg-white p-4 shadow-[0_8px_32px_rgba(0,0,0,0.1)] ring-1 ring-[rgba(0,0,0,0.06)] animate-in fade-in zoom-in-95 duration-150"
    >
      {body}
    </div>,
    document.body,
  );
};

export default BlockPicker;
