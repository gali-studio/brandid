import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Check, Italic, Link as LinkIcon, PilcrowLeft,
  RemoveFormatting, Underline, Unlink, type LucideIcon,
} from "lucide-react";
import { loadFont } from "@/lib/fonts";

// ─── Types ────────────────────────────────────────────────────
export interface TextFormatToolbarProps {
  /** The contentEditable element this toolbar attaches to */
  editorRef: React.RefObject<HTMLElement>;
  /** Default font shown in the font picker (brand book primary font) */
  defaultFont?: string;
  /** Custom color used for the inline color toggle */
  accentColor?: string;
}

const BLOCK_STYLES: { value: string; label: string; tag: string }[] = [
  { value: "P", label: "Paragra…", tag: "p" },
  { value: "H1", label: "Titre 1", tag: "h1" },
  { value: "H2", label: "Titre 2", tag: "h2" },
  { value: "H3", label: "Titre 3", tag: "h3" },
  { value: "BLOCKQUOTE", label: "Citation", tag: "blockquote" },
  { value: "PRE", label: "Code", tag: "pre" },
];

const FONT_OPTIONS = [
  "Geist",
  "Inter",
  "Roboto",
  "Poppins",
  "Playfair Display",
  "Montserrat",
  "Lato",
  "DM Sans",
  "Space Grotesk",
  "Bebas Neue",
];

const FONT_SIZES = ["10", "11", "12", "14", "16", "18", "20", "24", "32", "40", "48"];

// ─── Icon ─────────────────────────────────────────────────────
const ICONS: Record<string, LucideIcon> = {
  format_bold: Bold, format_italic: Italic, format_underlined: Underline,
  format_align_left: AlignLeft, format_align_center: AlignCenter, format_align_right: AlignRight,
  check: Check, link: LinkIcon, link_off: Unlink, format_clear: RemoveFormatting,
  format_textdirection_r_to_l: PilcrowLeft,
};
function Icon({ name }: { name: string }) {
  const I = ICONS[name];
  return I ? <I className="h-4 w-4" aria-hidden /> : null;
}

// ─── Toolbar button ───────────────────────────────────────────
function TbBtn({
  active,
  onClick,
  title,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-9 w-9 shrink-0 items-center md:h-7 md:w-7 justify-center rounded-lg transition-colors ${
        active
          ? "bg-white/15 text-white"
          : "text-white/70 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

const Divider = () => (
  <span className="mx-1 h-4 w-px bg-white/10" />
);

const selectClass =
  "cursor-pointer border-none bg-transparent pr-5 text-xs text-white/70 outline-none hover:text-white focus:text-white";

// ─── Selection helpers ───────────────────────────────────────
function getSelectionState() {
  const isActive = (cmd: string) => {
    try {
      return document.queryCommandState(cmd);
    } catch {
      return false;
    }
  };
  const value = (cmd: string) => {
    try {
      return document.queryCommandValue(cmd) || "";
    } catch {
      return "";
    }
  };
  let block = "P";
  const raw = value("formatBlock").toUpperCase();
  if (raw) block = raw;
  return {
    bold: isActive("bold"),
    italic: isActive("italic"),
    underline: isActive("underline"),
    alignLeft: isActive("justifyLeft"),
    alignCenter: isActive("justifyCenter"),
    alignRight: isActive("justifyRight"),
    foreColor: value("foreColor"),
    fontName: value("fontName").replace(/['"]/g, ""),
    block,
  };
}

// ─── Main component ──────────────────────────────────────────
const TextFormatToolbar = ({
  editorRef,
  defaultFont = "Geist",
  accentColor = "#FF5E1F",
}: TextFormatToolbarProps) => {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [state, setState] = useState(() => ({
    bold: false,
    italic: false,
    underline: false,
    alignLeft: true,
    alignCenter: false,
    alignRight: false,
    foreColor: "",
    fontName: defaultFont,
    block: "P",
  }));
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const savedRangeRef = useRef<Range | null>(null);

  useEffect(() => {
  }, []);

  // Save current selection (for restoring after interacting with inputs)
  const saveRange = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };
  const restoreRange = () => {
    const r = savedRangeRef.current;
    if (!r) return;
    const sel = window.getSelection();
    if (!sel) return;
    sel.removeAllRanges();
    sel.addRange(r);
  };

  // Selection tracking
  useEffect(() => {
    const update = () => {
      const sel = window.getSelection();
      const editor = editorRef.current;
      if (
        !sel ||
        sel.rangeCount === 0 ||
        sel.isCollapsed ||
        !editor ||
        !editor.contains(sel.anchorNode)
      ) {
        setPos(null);
        setLinkOpen(false);
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setPos(null);
        return;
      }
      saveRange();
      const top = Math.max(8, rect.top - 48);
      const left = Math.max(8, rect.left);
      setPos({ top, left });
      setState(getSelectionState() as typeof state);
    };

    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, [editorRef]);

  // Click outside → hide
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (toolbarRef.current?.contains(target)) return;
      if (editorRef.current?.contains(target)) return;
      setPos(null);
      setLinkOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [editorRef]);

  if (!pos) return null;

  const exec = (cmd: string, val?: string) => {
    restoreRange();
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
    setState(getSelectionState() as typeof state);
  };

  const handleBlock = (val: string) => {
    const tag = BLOCK_STYLES.find((b) => b.value === val)?.tag ?? "p";
    exec("formatBlock", `<${tag}>`);
  };

  const handleFont = (font: string) => {
    loadFont(font);
    exec("fontName", font);
  };

  const handleSize = (size: string) => {
    // Map px to execCommand 1-7 scale (best-effort) or use inline style via span.
    restoreRange();
    document.execCommand("fontSize", false, "7");
    // Replace the temp font tags with proper px size
    const editor = editorRef.current;
    if (editor) {
      editor.querySelectorAll<HTMLElement>('font[size="7"]').forEach((el) => {
        const span = document.createElement("span");
        span.style.fontSize = `${size}px`;
        span.innerHTML = el.innerHTML;
        el.replaceWith(span);
      });
    }
    editor?.focus();
  };

  const applyLink = () => {
    if (!linkUrl) return;
    const url = /^https?:\/\//i.test(linkUrl) ? linkUrl : `https://${linkUrl}`;
    exec("createLink", url);
    setLinkOpen(false);
    setLinkUrl("");
  };

  const currentBlockLabel =
    BLOCK_STYLES.find((b) => b.value === state.block)?.label ?? "Paragra…";

  const colorActive = !!state.foreColor && state.foreColor !== "rgb(0, 0, 0)" && state.foreColor !== "#000000";

  return createPortal(
    <div
      ref={toolbarRef}
      role="toolbar"
      aria-label="Mise en forme"
      style={{ top: pos.top, left: pos.left, position: "fixed" }}
      className="z-[200] flex max-w-[calc(100vw-16px)] items-center gap-0.5 overflow-x-auto rounded-xl bg-ink px-2 py-1.5 shadow-float animate-in fade-in zoom-in-95 duration-100"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* GROUP 1 — Block style */}
      <select
        aria-label="Style de texte"
        value={state.block}
        onChange={(e) => handleBlock(e.target.value)}
        onMouseDown={(e) => e.stopPropagation()}
        className={selectClass}
        title={currentBlockLabel}
      >
        {BLOCK_STYLES.map((b) => (
          <option key={b.value} value={b.value} className="bg-ink">
            {b.label}
          </option>
        ))}
      </select>
      <Divider />

      {/* GROUP 2 — Font */}
      <select
        aria-label="Police"
        value={state.fontName || defaultFont}
        onChange={(e) => handleFont(e.target.value)}
        onMouseDown={(e) => e.stopPropagation()}
        className={selectClass}
      >
        {FONT_OPTIONS.map((f) => (
          <option key={f} value={f} className="bg-ink">
            {f}
          </option>
        ))}
      </select>
      <Divider />

      {/* GROUP 3 — Size */}
      <select
        aria-label="Taille"
        defaultValue=""
        onChange={(e) => {
          if (e.target.value) handleSize(e.target.value);
          e.target.value = "";
        }}
        onMouseDown={(e) => e.stopPropagation()}
        className={selectClass}
      >
        <option value="" className="bg-ink">
          Taille
        </option>
        {FONT_SIZES.map((s) => (
          <option key={s} value={s} className="bg-ink">
            {s}
          </option>
        ))}
      </select>
      <Divider />

      {/* GROUP 4 — Formatting */}
      <TbBtn
        title="Couleur"
        active={colorActive}
        onClick={() => {
          // Open native color picker
          const input = document.createElement("input");
          input.type = "color";
          input.value = colorActive ? "#000000" : accentColor;
          input.addEventListener("input", () => exec("foreColor", input.value));
          input.click();
        }}
      >
        <span
          style={{
            color: colorActive ? accentColor : "currentColor",
            borderBottom: `2px solid ${colorActive ? accentColor : "currentColor"}`,
            lineHeight: 1,
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          T
        </span>
      </TbBtn>
      <TbBtn title="Gras" active={state.bold} onClick={() => exec("bold")}>
        <Icon name="format_bold" />
      </TbBtn>
      <TbBtn title="Italique" active={state.italic} onClick={() => exec("italic")}>
        <Icon name="format_italic" />
      </TbBtn>
      <TbBtn
        title="Souligné"
        active={state.underline}
        onClick={() => exec("underline")}
      >
        <Icon name="format_underlined" />
      </TbBtn>
      <Divider />

      {/* GROUP 5 — Alignment */}
      <TbBtn
        title="Aligner à gauche"
        active={state.alignLeft && !state.alignCenter && !state.alignRight}
        onClick={() => exec("justifyLeft")}
      >
        <Icon name="format_align_left" />
      </TbBtn>
      <TbBtn
        title="Centrer"
        active={state.alignCenter}
        onClick={() => exec("justifyCenter")}
      >
        <Icon name="format_align_center" />
      </TbBtn>
      <TbBtn
        title="Aligner à droite"
        active={state.alignRight}
        onClick={() => exec("justifyRight")}
      >
        <Icon name="format_align_right" />
      </TbBtn>
      <Divider />

      {/* GROUP 6 — Links */}
      {linkOpen ? (
        <div className="flex items-center gap-1 px-1">
          <input
            autoFocus
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              } else if (e.key === "Escape") {
                setLinkOpen(false);
                setLinkUrl("");
              }
            }}
            placeholder="https://…"
            className="h-6 w-40 rounded-md bg-white/10 px-2 text-xs text-white placeholder-[rgba(255,255,255,0.4)] outline-none focus:bg-white/10"
          />
          <TbBtn title="Valider" onClick={applyLink}>
            <Icon name="check" />
          </TbBtn>
        </div>
      ) : (
        <TbBtn
          title="Ajouter un lien"
          onClick={() => {
            saveRange();
            setLinkOpen(true);
          }}
        >
          <Icon name="link" />
        </TbBtn>
      )}
      <TbBtn title="Supprimer le lien" onClick={() => exec("unlink")}>
        <Icon name="link_off" />
      </TbBtn>
      <Divider />

      {/* GROUP 7 — Clear */}
      <TbBtn
        title="Effacer le formatage"
        onClick={() => exec("removeFormat")}
      >
        <Icon name="format_clear" />
      </TbBtn>
      <Divider />

      {/* GROUP 8 — Direction */}
      <TbBtn
        title="Sens de lecture"
        onClick={() => {
          const editor = editorRef.current;
          if (!editor) return;
          const cur = editor.getAttribute("dir");
          editor.setAttribute("dir", cur === "rtl" ? "ltr" : "rtl");
        }}
      >
        <Icon name="format_textdirection_r_to_l" />
      </TbBtn>
    </div>,
    document.body,
  );
};

export default TextFormatToolbar;
