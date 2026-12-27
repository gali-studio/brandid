import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlignLeft, Accessibility, Brush, Component, FileUp, Grid3x3, Image, Layers, Link as LinkIcon,
  ListChecks, Paperclip, Palette, Shapes, StretchHorizontal, Type, X, type LucideIcon,
} from "lucide-react";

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
  icon: LucideIcon;
}

// ─── Catalog ───────────────────────────────────────────────────
const CONTENT: BlockItem[] = [
  { type: "text", label: "Texte", icon: AlignLeft },
  { type: "image", label: "Image", icon: Image },
  { type: "colors_pro", label: "Couleurs", icon: Palette },
  { type: "typography", label: "Typographie", icon: Type },
  { type: "dodont", label: "À faire / à éviter", icon: ListChecks },
  { type: "tokens", label: "Tokens", icon: Component },
];

const ADVANCED: BlockItem[] = [
  { type: "spacing", label: "Espacement", icon: StretchHorizontal },
  { type: "grid", label: "Grille", icon: Grid3x3 },
  { type: "elevation", label: "Élévation", icon: Layers },
  { type: "accessibility", label: "Accessibilité", icon: Accessibility },
  { type: "icon_library", label: "Icônes", icon: Shapes },
  { type: "illustrations", label: "Illustrations", icon: Brush },
];

const RESOURCES: BlockItem[] = [
  { type: "link", label: "Lien", icon: LinkIcon },
  { type: "file", label: "Fichier", icon: Paperclip },
  { type: "asset", label: "Asset", icon: FileUp },
];

// ─── Card component ────────────────────────────────────────────
function BlockTypeCard({
  item,
  onClick,
}: {
  item: BlockItem;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col items-center gap-2.5 rounded-[16px] bg-[#F5F4F2] p-4 transition-all duration-100 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:ring-2 hover:ring-[rgba(255,102,0,0.15)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,102,0,0.4)]`}
    >
      <item.icon className="h-5 w-5 text-[#1A1A18]" strokeWidth={1.75} aria-hidden />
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
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number; maxHeight: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);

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
    // S'ouvre du côté qui a le plus de place, sans jamais sortir de l'écran.
    const below = window.innerHeight - rect.bottom - margin * 2;
    const above = rect.top - margin * 2;
    setPos(
      below >= above
        ? { top: rect.bottom + margin, left, maxHeight: below }
        : { bottom: window.innerHeight - rect.top + margin, left, maxHeight: above },
    );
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
    onSelect(item.type);
    onClose();
  };

  const renderGrid = (items: BlockItem[]) => (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <BlockTypeCard key={item.type} item={item} onClick={() => handleClick(item)} />
      ))}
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
          <X className="h-4 w-4" />
        </button>
      </div>

      <SectionLabel>Contenu</SectionLabel>
      {renderGrid(CONTENT)}

      <SectionLabel>Avancé</SectionLabel>
      {renderGrid(ADVANCED)}

      <SectionLabel>Ressources</SectionLabel>
      {renderGrid(RESOURCES)}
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
      style={{ ...pos, width: 420 }}
      className="fixed z-[100] overflow-y-auto rounded-[24px] bg-white p-4 shadow-[0_8px_32px_rgba(0,0,0,0.1)] ring-1 ring-[rgba(0,0,0,0.06)] animate-in fade-in zoom-in-95 duration-150"
    >
      {body}
    </div>,
    document.body,
  );
};

export default BlockPicker;
