import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { userAssetPath } from "@/lib/storagePath";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/uploadRules";
import { toast } from "sonner";
import {
  Type, Heading, ImageIcon, Video, Music, Paperclip,
  Code, Palette, Minus, GripVertical, MoreHorizontal, Trash2, Copy, Check, ArrowUp, ArrowDown,
  AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline,
  Strikethrough, Link as LinkIcon, Layers, Droplets, ListChecks,
  Component, LayoutGrid, Shapes, Box, Eye, ImagePlus, UserRound,
  FileText, Type as TypeIcon, Grid3X3, Layers as Layers2, Maximize2,
} from "lucide-react";
import TokenBlock from "@/components/blocks/TokenBlock";
import ColorBlockPro from "@/components/blocks/ColorBlockPro";
import DoDontBlock from "@/components/blocks/DoDontBlock";
import ComponentCardBlock from "@/components/blocks/ComponentCardBlock";
import PatternCardBlock from "@/components/blocks/PatternCardBlock";
import IconLibraryBlock from "@/components/blocks/IconLibraryBlock";
import ElevationBlock from "@/components/blocks/ElevationBlock";
import AccessibilityBlock from "@/components/blocks/AccessibilityBlock";
import IllustrationsBlock from "@/components/blocks/IllustrationsBlock";
import TypographyBlock from "@/components/blocks/TypographyBlock";
import LinkBlock from "@/components/blocks/LinkBlock";
import SpacingBlock from "@/components/blocks/SpacingBlock";
import PersonaBlock from "@/components/blocks/PersonaBlock";
import { BLOCK_LABELS, isBlockEmpty } from "@/lib/blocks";
import { exampleBlock, START_LABELS, startBlock, withExampleFlag } from "@/lib/examples";
import type { SectionDef } from "@/data/brandModel";
import BlockPicker from "@/components/blocks/BlockPicker";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { menuBox, menuItem } from "@/components/layout/menuStyles";
import TextFormatToolbar from "@/components/blocks/TextFormatToolbar";
import { sanitizeHtml } from "@/lib/sanitize";

// ─── Types ────────────────────────────────────────────────────
type BlockWidth = "full" | "half" | "third";
interface Block {
  id: string;
  section_id: string;
  block_type: string;
  position: number;
  content: any;
  created_at: string;
  width?: BlockWidth;
  height?: number;
}

interface SectionBlockEditorProps {
  sectionId: string;
  canEdit: boolean;
  /** Appelé après une modification de contenu enregistrée en base. */
  onContentSaved?: () => void;
  /** Conseil du catalogue, montré tant que la section est vide. */
  guide?: SectionDef;
}

const BLOCK_TYPES = [
  { type: "text", label: "Texte", icon: <Type className="h-4 w-4" /> },
  { type: "heading", label: "Titre", icon: <Heading className="h-4 w-4" /> },
  { type: "image", label: "Image", icon: <ImageIcon className="h-4 w-4" /> },
  { type: "video", label: "Vidéo", icon: <Video className="h-4 w-4" /> },
  { type: "audio", label: "Audio", icon: <Music className="h-4 w-4" /> },
  { type: "file", label: "Fichier", icon: <Paperclip className="h-4 w-4" /> },
  { type: "code", label: "Code", icon: <Code className="h-4 w-4" /> },
  { type: "color_swatch", label: "Couleurs", icon: <Palette className="h-4 w-4" /> },
  { type: "colors_pro", label: "Palette Pro", icon: <Droplets className="h-4 w-4" /> },
  { type: "tokens", label: "Tokens", icon: <Layers className="h-4 w-4" /> },
  { type: "dodont", label: "Do/Don't", icon: <ListChecks className="h-4 w-4" /> },
  { type: "component_card", label: "Composant", icon: <Component className="h-4 w-4" /> },
  { type: "pattern_card", label: "Pattern", icon: <LayoutGrid className="h-4 w-4" /> },
  { type: "icon_library", label: "Icônes", icon: <Shapes className="h-4 w-4" /> },
  { type: "elevation", label: "Élévation", icon: <Box className="h-4 w-4" /> },
  { type: "accessibility", label: "Accessibilité", icon: <Eye className="h-4 w-4" /> },
  { type: "illustrations", label: "Illustrations", icon: <ImagePlus className="h-4 w-4" /> },
  { type: "persona", label: "Persona", icon: <UserRound className="h-4 w-4" /> },
  { type: "divider", label: "Séparateur", icon: <Minus className="h-4 w-4" /> },
];

const WIDTHS: [BlockWidth, string][] = [["full", "Pleine largeur"], ["half", "Demi-largeur"], ["third", "Un tiers"]];

// Blocs qui affichent un exemple tant que rien n'est saisi : le client ne voit pas cet exemple.
const HAS_SAMPLE = ["tokens", "elevation", "accessibility"];

// ─── Save indicator ───────────────────────────────────────────
type SaveStatus = "idle" | "saving" | "saved" | "error";

// ─── Helper: upload to storage ────────────────────────────────
async function uploadFile(file: File, path: string) {
  const fullPath = await userAssetPath(path);
  const { data, error } = await supabase.storage.from("assets").upload(fullPath, file, { upsert: true });
  if (error) throw error;
  const { data: urlData } = supabase.storage.from("assets").getPublicUrl(data.path);
  return urlData.publicUrl;
}


// ─── Code languages ──────────────────────────────────────────
const CODE_LANGUAGES = [
  "jsx", "tsx", "js", "ts", "html", "css", "scss", "json", "yaml", "xml",
  "python", "ruby", "php", "bash", "sql", "vue", "svelte", "markdown",
  "plaintext", "java", "go", "rust"
];

const LANG_COLORS: Record<string, string> = {
  jsx: "#61DAFB", tsx: "#3178C6", js: "#F7DF1E", ts: "#3178C6",
  html: "#E34F26", css: "#264DE4", scss: "#CC6699", json: "#292929",
  python: "#3776AB", ruby: "#CC342D", php: "#777BB4", bash: "#4EAA25",
  sql: "#336791", vue: "#42B883", svelte: "#FF3E00",
};

// ─── Simple syntax highlight ─────────────────────────────────
function highlightCode(code: string): string {
  let html = code
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // strings
  html = html.replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span style="color:#CE9178">$&</span>');
  // comments
  html = html.replace(/(\/\/.*$)/gm, '<span style="color:#6A9955">$&</span>');
  html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color:#6A9955">$&</span>');
  // keywords
  html = html.replace(/\b(const|let|var|return|if|else|for|while|function|class|import|export|from|default|new|this|async|await|try|catch|throw|switch|case|break|continue|typeof|instanceof|in|of|do|yield|interface|type|enum|extends|implements)\b/g,
    '<span style="color:#569CD6">$&</span>');
  return html;
}

// ─── File icons ──────────────────────────────────────────────
function getFileIcon(ext: string) {
  if (["pdf"].includes(ext)) return "📄";
  if (["zip", "rar", "7z"].includes(ext)) return "🗜";
  if (["fig", "sketch", "ai", "psd", "xd", "indd", "eps"].includes(ext)) return "🎨";
  if (["xls", "xlsx", "csv"].includes(ext)) return "📊";
  if (["js", "ts", "jsx", "tsx", "py", "rb", "php", "html", "css"].includes(ext)) return "💻";
  return "📝";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " o";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " Ko";
  return (bytes / 1048576).toFixed(1) + " Mo";
}

// ═══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
const SectionBlockEditor = ({ sectionId, canEdit, onContentSaved, guide }: SectionBlockEditorProps) => {
  const savedRef = useRef(onContentSaved);
  savedRef.current = onContentSaved;
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const [dragHandle, setDragHandle] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [brandBookId, setBrandBookId] = useState<string | null>(null);
  const brandBookIdRef = useRef<string | null>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);

  // Resolve brand_book_id from sectionId (cached) for audit logging
  const getBrandBookId = useCallback(async (): Promise<string | null> => {
    if (brandBookIdRef.current) return brandBookIdRef.current;
    const { data } = await supabase
      .from("sections")
      .select("chapters(brand_book_id)")
      .eq("id", sectionId)
      .maybeSingle();
    const id = (data as any)?.chapters?.brand_book_id ?? null;
    brandBookIdRef.current = id;
    setBrandBookId(id);
    return id;
  }, [sectionId]);

  // Fetch blocks
  useEffect(() => {
    brandBookIdRef.current = null;
    setBrandBookId(null);
    const fetch = async () => {
      const { data } = await (supabase as any).from("section_blocks")
        .select("*")
        .eq("section_id", sectionId)
        .order("position");
      setBlocks(data || []);
      setLoading(false);
      // Prefetch brandBookId so blocks (icon library upload) get it on first render
      getBrandBookId();
    };
    fetch();
  }, [sectionId, getBrandBookId]);

  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  // Enregistrement : l'écran suit tout de suite, l'écriture attend 500 ms de pause.
  const pending = useRef(new Map<string, { content: any; timer: number }>());

  const writeBlock = useCallback(async (blockId: string) => {
    const entry = pending.current.get(blockId);
    if (!entry) return;
    pending.current.delete(blockId);
    window.clearTimeout(entry.timer);
    const { error } = await (supabase as any).from("section_blocks")
      .update({ content: entry.content })
      .eq("id", blockId);
    setSaveStatus(error ? "error" : "saved");
    if (error) toast.error("Bloc non enregistré. Vérifiez votre connexion.");
    else {
      savedRef.current?.();
      setTimeout(() => setSaveStatus((s) => (s === "saved" ? "idle" : s)), 2000);
    }
  }, []);

  const saveBlock = useCallback((blockId: string, content: any) => {
    content = withExampleFlag(blocksRef.current.find(b => b.id === blockId)?.content, content);
    blocksRef.current = blocksRef.current.map(b => (b.id === blockId ? { ...b, content } : b));
    setBlocks(prev => prev.map(b => (b.id === blockId ? { ...b, content } : b)));
    setSaveStatus("saving");
    const previous = pending.current.get(blockId);
    if (previous) window.clearTimeout(previous.timer);
    pending.current.set(blockId, { content, timer: window.setTimeout(() => writeBlock(blockId), 500) });
  }, [writeBlock]);

  // Rien ne se perd si l'on quitte l'écran pendant l'attente.
  useEffect(() => {
    const flush = () => [...pending.current.keys()].forEach((id) => writeBlock(id));
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [writeBlock]);

  // Add block
  const addBlock = async (blockType: string, content: Record<string, unknown> = {}) => {
    setShowMenu(false);
    const maxPos = blocks.length > 0 ? Math.max(...blocks.map(b => b.position)) + 1 : 0;
    const { data, error } = await (supabase as any).from("section_blocks")
      .insert({ section_id: sectionId, block_type: blockType, position: maxPos, content })
      .select()
      .single();
    if (data) {
      setBlocks(prev => [...prev, data]);
      // Audit log (best-effort)
      try {
        const brandBookId = await getBrandBookId();
        if (brandBookId) {
          const { logChange } = await import("@/lib/changelog");
          await logChange({
            brand_book_id: brandBookId,
            action: "create",
            entity_type: "block",
            entity_id: data.id,
            entity_label: blockType,
            metadata: { section_id: sectionId },
          });
        }
      } catch { /* silent */ }
    }
    if (error) toast.error("Erreur ajout bloc");
  };

  // Delete block
  const deleteBlock = async (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    const waiting = pending.current.get(blockId);
    if (waiting) {
      window.clearTimeout(waiting.timer);
      pending.current.delete(blockId);
    }
    const { error } = await (supabase as any).from("section_blocks").delete().eq("id", blockId);
    if (error) {
      toast.error("Suppression impossible");
      return;
    }
    setConfirmDelete(null);
    if (block && Object.keys(block.content ?? {}).length > 0) savedRef.current?.();
    setBlocks(prev => prev.filter(b => b.id !== blockId));
    // Audit log (best-effort)
    try {
      const brandBookId = await getBrandBookId();
      if (brandBookId) {
        const { logChange } = await import("@/lib/changelog");
        await logChange({
          brand_book_id: brandBookId,
          action: "delete",
          entity_type: "block",
          entity_id: blockId,
          entity_label: block?.block_type ?? null,
          metadata: { section_id: sectionId },
        });
      }
    } catch { /* silent */ }
  };

  // Duplicate block (P3)
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const duplicateBlock = async (block: Block) => {
    const currentPos = block.position ?? 0;
    // Shift positions of blocks AFTER the current one (in DB)
    const blocksAfter = blocks
      .filter(b => b.position > currentPos)
      .sort((a, b) => a.position - b.position);
    for (const b of blocksAfter) {
      await (supabase as any)
        .from("section_blocks")
        .update({ position: b.position + 1 })
        .eq("id", b.id);
    }
    // Insert duplicate at currentPos + 1
    const { data: newBlock, error } = await (supabase as any)
      .from("section_blocks")
      .insert({
        section_id: block.section_id,
        block_type: block.block_type,
        content: block.content ?? {},
        position: currentPos + 1,
        width: block.width ?? "full",
        height: block.height ?? 1,
      })
      .select()
      .single();
    if (error || !newBlock) {
      toast.error("Erreur lors de la duplication");
      return;
    }
    setBlocks(prev => {
      const shifted = prev.map(b =>
        b.position > currentPos ? { ...b, position: b.position + 1 } : b
      );
      return [...shifted, newBlock].sort((a, b) => a.position - b.position);
    });
    if (Object.keys(newBlock.content ?? {}).length > 0) savedRef.current?.();
    setHighlightedId(newBlock.id);
    setTimeout(() => setHighlightedId(null), 1500);
    toast.success("Bloc dupliqué ✓");
  };

  // Resize block (P5)
  const resizeBlock = async (blockId: string, width: BlockWidth, height: number) => {
    const prev = blocks.find(b => b.id === blockId);
    if (!prev) return;
    // Optimistic update
    setBlocks(curr =>
      curr.map(b => (b.id === blockId ? { ...b, width, height } : b))
    );
    const { error } = await (supabase as any)
      .from("section_blocks")
      .update({ width, height })
      .eq("id", blockId);
    if (error) {
      // Rollback
      setBlocks(curr =>
        curr.map(b => (b.id === blockId ? { ...b, width: prev.width, height: prev.height } : b))
      );
      toast.error("Erreur de sauvegarde");
    }
  };

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const reorder = async (from: number, to: number) => {
    if (from < 0 || to < 0 || to >= blocks.length || from === to) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const reordered = next.map((b, i) => ({ ...b, position: i }));
    const changed = reordered.filter((b) => blocks.find((o) => o.id === b.id)?.position !== b.position);
    setBlocks(reordered);
    // À la file : deux clics rapprochés ne doivent pas croiser leurs écritures.
    saving.current = saving.current.then(async () => {
      for (const b of changed) {
        const { error } = await (supabase as any).from("section_blocks").update({ position: b.position }).eq("id", b.id);
        if (error) {
          toast.error("Ordre non enregistré");
          return;
        }
      }
    });
    await saving.current;
  };

  // Glisser-déposer à la souris ; le menu du bloc sert au clavier et au tactile.
  const handleDragStart = (id: string) => setDragId(id);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (targetId: string) => {
    if (dragId) reorder(blocks.findIndex(b => b.id === dragId), blocks.findIndex(b => b.id === targetId));
    setDragId(null);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map(i => (
          <div key={i} className="h-16 rounded-md bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  // Block type config — Titan Pro chip (P3)
  const BLOCK_TYPE_CONFIG: Record<
    string,
    { label: string; icon: any; color: string }
  > = {
    text: { label: "Texte", icon: FileText, color: "#6B6967" },
    heading: { label: "Titre", icon: TypeIcon, color: "#1A1A18" },
    image: { label: "Image", icon: ImageIcon, color: "#0891B2" },
    video: { label: "Vidéo", icon: Video, color: "#0891B2" },
    audio: { label: "Audio", icon: Music, color: "#7C3AED" },
    file: { label: "Fichier", icon: Paperclip, color: "#6B6967" },
    code: { label: "Code", icon: Code, color: "#1A1A18" },
    color_swatch: { label: "Couleurs", icon: Palette, color: "#FF5E1F" },
    colors_pro: { label: "Couleurs", icon: Droplets, color: "#FF5E1F" },
    tokens: { label: "Tokens", icon: Layers, color: "#16A34A" },
    dodont: { label: "À faire / à éviter", icon: ListChecks, color: "#16A34A" },
    component_card: { label: "Composant", icon: Component, color: "#7C3AED" },
    pattern_card: { label: "Pattern", icon: LayoutGrid, color: "#7C3AED" },
    icon_library: { label: "Icônes", icon: Grid3X3, color: "#F59E0B" },
    elevation: { label: "Élévation", icon: Layers2, color: "#6366F1" },
    accessibility: { label: "Accessibilité", icon: Eye, color: "#10B981" },
    illustrations: { label: "Illustrations", icon: ImagePlus, color: "#EC4899" },
    persona: { label: "Persona", icon: UserRound, color: "#EC4899" },
    spacing: { label: "Espacement", icon: Maximize2, color: "#6B6967" },
    typography: { label: "Typographie", icon: TypeIcon, color: "#1A1A18" },
    link: { label: "Lien", icon: LinkIcon, color: "#0891B2" },
    divider: { label: "Séparateur", icon: Minus, color: "#6B6967" },
  };
  const widthClass = (w?: BlockWidth) =>
    w === "half" ? "col-span-12 md:col-span-6"
    : w === "third" ? "col-span-12 md:col-span-4"
    : "col-span-12";
  const heightClass = (h?: number) => {
    switch (h) {
      case 2: return "min-h-[200px]";
      case 3: return "min-h-[300px]";
      case 4: return "min-h-[400px]";
      default: return "";
    }
  };

  return (
    <div className="space-y-2">
      {/* Save indicator */}
      {saveStatus !== "idle" && (
        <div className="flex items-center gap-1.5 mb-1">
          {saveStatus === "saving" && (
            <>
              <div className="h-3 w-3 border border-muted-foreground border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-muted-foreground">Sauvegarde…</span>
            </>
          )}
          {saveStatus === "saved" && (
            <span className="text-xs text-success">✓ Sauvegardé</span>
          )}
          {saveStatus === "error" && (
            <span className="text-xs text-danger">⚠ Erreur sauvegarde</span>
          )}
        </div>
      )}

      {/* Blocks — 12 cols grid (P5) */}
      <div className="grid grid-cols-12 gap-3">
        {blocks.map((block, index) => {
          const config = BLOCK_TYPE_CONFIG[block.block_type] ?? { label: block.block_type, icon: FileText, color: "#6B6967" };
          const ChipIcon = config.icon;
          // Append text subtype (H1/H2/H3) if present
          const subtype = block.block_type === "text" ? (block.content?.subtype as string | undefined) : undefined;
          const chipLabel = subtype ? `${config.label} · ${subtype.toUpperCase()}` : config.label;
          const isHighlighted = highlightedId === block.id;
          return (
            <div
              key={block.id}
              draggable={canEdit && dragHandle === block.id}
              onDragStart={() => handleDragStart(block.id)}
              onDragOver={handleDragOver}
              onDragEnd={() => { setDragId(null); setDragHandle(null); }}
              onDrop={() => handleDrop(block.id)}
              className={`group relative rounded-xl border border-line bg-card p-4 transition-all ${widthClass(block.width)} ${
                dragId === block.id ? "opacity-50" : ""
              } ${isHighlighted ? "ring-2 ring-brand/30" : ""}`}
            >
              {/* Block type chip — Titan Pro (P3) */}
              {canEdit && (
                <div className="mb-3 inline-flex min-h-8 items-center gap-1.5">
                  <ChipIcon size={14} className="text-ink-faint" strokeWidth={1.75} />
                  <span className="text-xs font-medium text-ink-soft">
                    {chipLabel}
                  </span>
                </div>
              )}

              {canEdit && (
                <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
                  {confirmDelete === block.id ? (
                    <>
                      <button autoFocus onClick={() => setConfirmDelete(null)} className="h-11 rounded-full border border-line bg-white px-4 text-small font-medium text-ink md:h-8">
                        Garder
                      </button>
                      <button onClick={() => deleteBlock(block.id)} className="h-11 rounded-full bg-danger px-4 text-small font-semibold text-white md:h-8">
                        Supprimer le bloc
                      </button>
                    </>
                  ) : (
                    <>
                      {blocks.length > 1 && (
                        <>
                          {([[-1, "Monter le bloc", ArrowUp, index === 0], [1, "Descendre le bloc", ArrowDown, index === blocks.length - 1]] as const).map(([step, label, Icon, end]) => (
                            <button
                              key={step}
                              type="button"
                              onClick={() => reorder(index, index + step)}
                              disabled={end}
                              aria-label={label}
                              title={label}
                              className="reveal flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-inset hover:text-ink disabled:pointer-events-none disabled:text-ink-faint/40 md:h-8 md:w-8"
                            >
                              <Icon size={16} aria-hidden />
                            </button>
                          ))}
                        </>
                      )}
                      <span
                        onMouseDown={() => setDragHandle(block.id)}
                        onMouseUp={() => setDragHandle(null)}
                        title="Glisser pour déplacer"
                        className="reveal hidden h-8 w-8 cursor-grab items-center justify-center rounded-full text-ink-faint hover:bg-inset hover:text-ink active:cursor-grabbing md:flex"
                      >
                        <GripVertical size={16} aria-hidden />
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger aria-label="Actions du bloc" className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-inset hover:text-ink md:h-8 md:w-8">
                          <MoreHorizontal size={18} aria-hidden />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className={menuBox}>
                          {index > 0 && (
                            <DropdownMenuItem className={menuItem} onSelect={() => reorder(index, index - 1)}><ArrowUp size={16} aria-hidden /> Monter</DropdownMenuItem>
                          )}
                          {index < blocks.length - 1 && (
                            <DropdownMenuItem className={menuItem} onSelect={() => reorder(index, index + 1)}><ArrowDown size={16} aria-hidden /> Descendre</DropdownMenuItem>
                          )}
                          <DropdownMenuItem className={menuItem} onSelect={() => duplicateBlock(block)}><Copy size={16} aria-hidden /> Dupliquer</DropdownMenuItem>
                          {/* La largeur n'a d'effet qu'à partir de la tablette. */}
                          <div className="hidden md:block">
                            <DropdownMenuSeparator className="bg-line" />
                            <DropdownMenuRadioGroup value={block.width ?? "full"} onValueChange={(w) => resizeBlock(block.id, w as BlockWidth, block.height ?? 1)}>
                              {WIDTHS.map(([value, label]) => (
                                <DropdownMenuRadioItem key={value} value={value} className={`${menuItem} pl-8`}>{label}</DropdownMenuRadioItem>
                              ))}
                            </DropdownMenuRadioGroup>
                          </div>
                          <DropdownMenuSeparator className="bg-line" />
                          <DropdownMenuItem className={`${menuItem} text-danger focus:text-danger`} onSelect={() => setConfirmDelete(block.id)}><Trash2 size={16} aria-hidden /> Supprimer</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  )}
                </div>
              )}

              {/* Block renderer */}
              {canEdit && (block.content?.isExample || (HAS_SAMPLE.includes(block.block_type) && isBlockEmpty(block))) && (
                <p className="mb-3 rounded-md bg-warning-soft px-3 py-2 text-small text-warning">
                  Exemple : votre client ne le voit pas tant que vous ne l'avez pas modifié.
                </p>
              )}
              <div className={heightClass(block.height)}>
                <BlockRenderer block={block} canEdit={canEdit} onSave={saveBlock} brandBookId={brandBookId} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {blocks.length === 0 && !canEdit && (
        <div className="text-center py-8 text-muted-foreground text-small">
          Aucun contenu dans cette section
        </div>
      )}

      {canEdit && blocks.length === 0 && guide && (
        <div className="mb-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="min-w-0 flex-1 basis-60 text-small text-ink-soft">{guide.hint}</p>
            <div className="flex flex-wrap gap-x-4">
              <button type="button" onClick={() => addBlock(startBlock(guide.block))} className="action-link">
                {START_LABELS[startBlock(guide.block)] ?? `Commencer par : ${BLOCK_LABELS[guide.block]}`}
              </button>
              {guide.block === "image" && (
                <button type="button" onClick={() => addBlock("image")} className="action-link">Importer une image</button>
              )}
            </div>
          </div>
          {guide.example && (
            <div className="space-y-2 rounded-xl border border-line bg-inset p-4">
              <p className="text-small font-semibold text-ink">Voir un exemple</p>
              <p className="border-l-2 border-line-strong pl-3 text-small text-ink-soft">{guide.example}</p>
              <div className="flex flex-wrap items-center justify-between gap-x-4">
                <p className="text-xs text-ink-faint">Votre client ne le voit pas tant que vous ne l'avez pas modifié.</p>
                <button type="button" className="action-link" onClick={() => { const b = exampleBlock(guide.block, guide.example!); addBlock(b.type, b.content); }}>
                  Insérer cet exemple
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add block button */}
      {canEdit && (
        <div className="relative">
          <button
            ref={addBtnRef}
            data-tour="ajouter-bloc"
            onClick={() => setShowMenu(v => !v)}
            className="min-h-12 w-full rounded-xl border border-dashed border-line-strong text-small font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink"
          >
            + Ajouter un bloc
          </button>
          <BlockPicker
            open={showMenu}
            onClose={() => setShowMenu(false)}
            onSelect={(type) => addBlock(type)}
            anchorRef={addBtnRef}
            suggested={guide?.block}
          />
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// BLOCK RENDERER
// ═══════════════════════════════════════════════════════════════
function BlockRenderer({ block, canEdit, onSave, brandBookId }: { block: Block; canEdit: boolean; onSave: (id: string, content: any) => void; brandBookId?: string | null }) {
  switch (block.block_type) {
    case "text": return <TextBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "heading": return <HeadingBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "image": return <ImageBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "video": return <VideoBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "audio": return <AudioBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "file": return <FileBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "code": return <CodeBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "color_swatch": return <ColorSwatchBlock block={block} />;
    case "colors_pro":
      return (
        <ColorBlockPro
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "tokens":
      return (
        <TokenBlock
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "dodont":
      return (
        <DoDontBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "component_card":
      return (
        <ComponentCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "pattern_card":
      return (
        <PatternCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "icon_library":
      return (
        <IconLibraryBlock
          blockId={block.id}
          brandBookId={brandBookId}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "elevation":
      return (
        <ElevationBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "accessibility":
      return (
        <AccessibilityBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "persona":
      return <PersonaBlock blockId={block.id} content={block.content || {}} canEdit={canEdit} onChange={(next) => onSave(block.id, next)} />;
    case "illustrations":
      return (
        <IllustrationsBlock
          blockId={block.id}
          brandBookId={brandBookId}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "typography":
      return <TypographyBlock blockId={block.id} content={block.content || {}} canEdit={canEdit} onChange={(next) => onSave(block.id, next)} />;
    case "link":
      return <LinkBlock content={block.content || {}} canEdit={canEdit} onChange={(next) => onSave(block.id, next)} />;
    case "spacing":
      return <SpacingBlock content={block.content || {}} canEdit={canEdit} onChange={(next) => onSave(block.id, next)} />;
    case "divider": return <DividerBlock />;
    default:
      return (
        <div className="rounded-xl bg-inset px-4 py-6 text-center text-xs text-ink-faint">
          Ce type de bloc n'est pas pris en charge. Vous pouvez le supprimer.
        </div>
      );
  }
}

// ═══════════════════════════════════════════════════════════════
// TEXT BLOCK
// ═══════════════════════════════════════════════════════════════
function TextBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // Le HTML n'est posé qu'une fois : le réécrire à chaque enregistrement déplacerait le curseur.
  const initialHtml = useRef(sanitizeHtml(block.content?.html));
  const lastHtml = useRef<string | null>(null);
  useEffect(() => {
    lastHtml.current = ref.current?.innerHTML ?? null;
  }, []);

  const handleBlur = () => {
    if (!ref.current || ref.current.innerHTML === lastHtml.current) return;
    lastHtml.current = ref.current.innerHTML;
    onSave(block.id, {
      ...block.content,
      html: ref.current.innerHTML,
      text: ref.current.innerText,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.currentTarget.blur();
      return;
    }
    if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleBlur();
    }
  };

  if (!canEdit) {
    return (
      <div
        className="rich text-sm leading-[1.7] text-foreground"
        style={{ fontFamily: block.content?.fontFamily }}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.content?.html) }}
      />
    );
  }

  return (
    <div className="group relative rounded-xl ring-1 ring-transparent transition-colors hover:ring-brand/30">
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        role="textbox"
        aria-multiline="true"
        aria-label="Texte du bloc"
        data-placeholder="Commencez à écrire…"
        className="rich empty:before:text-ink-faint min-h-[60px] rounded-lg p-2 text-sm leading-relaxed text-ink outline-none transition-colors focus:bg-line-soft empty:before:content-[attr(data-placeholder)]"
        style={{ fontFamily: block.content?.fontFamily }}
        dangerouslySetInnerHTML={{ __html: initialHtml.current }}
      />

      <TextFormatToolbar editorRef={ref} />
    </div>
  );
}

function ToolBtn({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={title} className="p-1 rounded hover:bg-muted-foreground/20 transition-colors">
      {children}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
// HEADING BLOCK
// ═══════════════════════════════════════════════════════════════
function HeadingBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [level, setLevel] = useState<"h2" | "h3">(block.content?.level || "h2");
  const ref = useRef<HTMLDivElement>(null);
  const initialHtml = useRef(sanitizeHtml(block.content?.html));
  const lastHtml = useRef<string | null>(null);
  useEffect(() => {
    lastHtml.current = ref.current?.innerHTML ?? null;
  }, []);

  const handleBlur = () => {
    if (!ref.current || ref.current.innerHTML === lastHtml.current) return;
    lastHtml.current = ref.current.innerHTML;
    onSave(block.id, { html: ref.current.innerHTML, level });
  };

  const toggleLevel = () => {
    const newLevel = level === "h2" ? "h3" : "h2";
    setLevel(newLevel);
    onSave(block.id, { html: ref.current?.innerHTML || "", level: newLevel });
  };

  const styles = level === "h2"
    ? { fontWeight: 700, fontSize: "22px", letterSpacing: "-0.01em", color: "hsl(var(--foreground))" }
    : { fontWeight: 600, fontSize: "16px", color: "hsl(var(--foreground))" };

  if (!canEdit) {
    return <div style={styles} dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.content?.html) }} />;
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <button
          onClick={toggleLevel}
          className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          {level.toUpperCase()}
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        style={styles}
        className="outline-none"
        dangerouslySetInnerHTML={{ __html: initialHtml.current }}
        onBlur={handleBlur}
        data-placeholder="Titre…"
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// IMAGE BLOCK
// ═══════════════════════════════════════════════════════════════
function ImageBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const align = block.content?.align || "center";
  const size = block.content?.size || "full";
  const caption = block.content?.caption || "";

  const handleUpload = async (file: File) => {
    if (file.size > 20 * 1024 * 1024) { toast.error("Image trop lourde (max 20 Mo)"); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { ...block.content, url: publicUrl, fileName: file.name });
    } catch { toast.error("Erreur upload image"); }
    setUploading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleUpload(file);
  };

  const maxW = size === "small" ? "240px" : size === "medium" ? "480px" : "100%";
  const margin = align === "center" ? "0 auto" : align === "right" ? "0 0 0 auto" : "0";

  if (!url) {
    if (!canEdit) return null;
    return (
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed h-[160px] cursor-pointer transition-colors ${
          dragOver ? "ring-primary bg-primary/5" : "ring-muted-foreground/15 bg-muted/30"
        }`}
      >
        {uploading ? (
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-small text-muted-foreground">Glisser une image ou cliquer pour choisir</p>
          </>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => {
          const f = e.target.files?.[0]; if (f) handleUpload(f);
        }} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ maxWidth: maxW, margin }}>
        <div className="relative group/img">
          <img src={url} alt={caption || "Image"} className="w-full rounded-lg" />
          {canEdit && (
            <div className="absolute top-2 left-2 right-2 flex items-center justify-between reveal">
              <div className="flex gap-1 rounded-lg bg-foreground p-1">
                <ToolBtn onClick={() => onSave(block.id, { ...block.content, align: "left" })} title="Gauche"><AlignLeft className="h-3 w-3 text-background" /></ToolBtn>
                <ToolBtn onClick={() => onSave(block.id, { ...block.content, align: "center" })} title="Centre"><AlignCenter className="h-3 w-3 text-background" /></ToolBtn>
                <ToolBtn onClick={() => onSave(block.id, { ...block.content, align: "right" })} title="Droite"><AlignRight className="h-3 w-3 text-background" /></ToolBtn>
                <div className="w-px h-4 bg-muted-foreground/30 mx-0.5" />
                <select
                  value={size}
                  onChange={e => onSave(block.id, { ...block.content, size: e.target.value })}
                  className="bg-transparent text-background text-xs outline-none cursor-pointer"
                >
                  <option value="small">Petit</option>
                  <option value="medium">Moyen</option>
                  <option value="full">Pleine</option>
                </select>
              </div>
              <button onClick={() => fileRef.current?.click()} className="rounded-lg bg-foreground px-2 py-1 text-xs text-background font-medium">
                Changer
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => {
                const f = e.target.files?.[0]; if (f) handleUpload(f);
              }} />
            </div>
          )}
        </div>
      </div>
      {canEdit ? (
        <input
          type="text"
          value={caption}
          onChange={e => onSave(block.id, { ...block.content, caption: e.target.value })}
          placeholder="Légende (optionnel)"
          className="mt-1.5 w-full bg-transparent text-xs italic text-muted-foreground outline-none"
        />
      ) : caption ? (
        <p className="mt-1.5 text-xs italic text-muted-foreground text-center">{caption}</p>
      ) : null}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// VIDEO BLOCK
// ═══════════════════════════════════════════════════════════════
function VideoBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const embedUrl = block.content?.embedUrl;

  const getYouTubeId = (u: string) => {
    const m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    return m?.[1];
  };
  const getVimeoId = (u: string) => {
    const m = u.match(/vimeo\.com\/(\d+)/);
    return m?.[1];
  };

  const handleUrl = () => {
    const ytId = getYouTubeId(urlInput);
    const vmId = getVimeoId(urlInput);
    if (ytId) {
      onSave(block.id, { embedUrl: `https://www.youtube.com/embed/${ytId}`, type: "youtube" });
    } else if (vmId) {
      onSave(block.id, { embedUrl: `https://player.vimeo.com/video/${vmId}`, type: "vimeo" });
    } else {
      toast.error("URL YouTube ou Vimeo invalide");
    }
    setUrlInput("");
  };

  const handleUpload = async (file: File) => {
    if (file.size > MAX_UPLOAD_BYTES) { toast.error(`Vidéo trop lourde (max ${MAX_UPLOAD_MB} Mo)`); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { url: publicUrl, fileName: file.name, type: "upload" });
    } catch { toast.error("Erreur upload vidéo"); }
    setUploading(false);
  };

  if (!url && !embedUrl) {
    if (!canEdit) return null;
    return (
      <div className="space-y-3">
        <div
          onClick={() => fileRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed ring-muted-foreground/15 bg-muted/30 h-[120px] cursor-pointer hover:ring-primary/30 transition-colors"
        >
          {uploading ? (
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Video className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-small text-muted-foreground">Glisser une vidéo ou cliquer pour choisir</p>
            </>
          )}
          <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={e => {
            const f = e.target.files?.[0]; if (f) handleUpload(f);
          }} />
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="Ou coller une URL YouTube / Vimeo…"
            className="flex-1 rounded-lg bg-muted px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button onClick={handleUrl} className="rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground">
            Ajouter
          </button>
        </div>
      </div>
    );
  }

  if (embedUrl) {
    return (
      <div className="aspect-video rounded-lg overflow-hidden">
        <iframe src={embedUrl} className="w-full h-full" allowFullScreen allow="autoplay; encrypted-media" />
      </div>
    );
  }

  return (
    <video controls preload="metadata" className="w-full rounded-lg">
      <source src={url} />
    </video>
  );
}

// ═══════════════════════════════════════════════════════════════
// AUDIO BLOCK
// ═══════════════════════════════════════════════════════════════
function AudioBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const fileName = block.content?.fileName || "Audio";
  const fileSize = block.content?.fileSize || 0;

  const handleUpload = async (file: File) => {
    if (file.size > 50 * 1024 * 1024) { toast.error("Audio trop lourd (max 50 Mo)"); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { url: publicUrl, fileName: file.name, fileSize: file.size });
    } catch { toast.error("Erreur upload audio"); }
    setUploading(false);
  };

  if (!url) {
    if (!canEdit) return null;
    return (
      <div
        onClick={() => fileRef.current?.click()}
        className="flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed ring-muted-foreground/15 bg-muted/30 h-[100px] cursor-pointer hover:ring-primary/30 transition-colors"
      >
        {uploading ? (
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <Music className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-small text-muted-foreground">Glisser un fichier audio ou cliquer</p>
          </>
        )}
        <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={e => {
          const f = e.target.files?.[0]; if (f) handleUpload(f);
        }} />
      </div>
    );
  }

  return (
    <div className="rounded-md bg-secondary p-3">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-figure">🎵</span>
        <div>
          <p className="text-small font-semibold text-foreground">{fileName}</p>
          {fileSize > 0 && <p className="text-xs text-muted-foreground">{formatBytes(fileSize)}</p>}
        </div>
      </div>
      <audio controls className="w-full">
        <source src={url} />
      </audio>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// FILE BLOCK
// ═══════════════════════════════════════════════════════════════
function FileBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const fileName = block.content?.fileName || "Fichier";
  const fileSize = block.content?.fileSize || 0;
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  const handleUpload = async (file: File) => {
    if (file.size > MAX_UPLOAD_BYTES) { toast.error(`Fichier trop lourd (max ${MAX_UPLOAD_MB} Mo)`); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { url: publicUrl, fileName: file.name, fileSize: file.size });
    } catch { toast.error("Erreur upload fichier"); }
    setUploading(false);
  };

  if (!url) {
    if (!canEdit) return null;
    return (
      <div
        onClick={() => fileRef.current?.click()}
        className="flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed ring-muted-foreground/15 bg-muted/30 h-[100px] cursor-pointer hover:ring-primary/30 transition-colors"
      >
        {uploading ? (
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <Paperclip className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-small text-muted-foreground">Glisser un fichier ou cliquer</p>
          </>
        )}
        <input ref={fileRef} type="file" className="hidden" onChange={e => {
          const f = e.target.files?.[0]; if (f) handleUpload(f);
        }} />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-md bg-muted/30 p-3.5 shadow-card">
      <span className="text-object">{getFileIcon(ext)}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-small font-semibold text-foreground truncate">{fileName}</p>
          <span className="rounded bg-secondary px-1.5 py-0.5 text-label uppercase font-medium text-muted-foreground">{ext}</span>
        </div>
        {fileSize > 0 && <p className="text-xs text-muted-foreground">{formatBytes(fileSize)}</p>}
      </div>
      <button
        onClick={() => window.open(url, "_blank")}
        className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary/80 transition-colors"
      >
        ⬇ Télécharger
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// CODE BLOCK
// ═══════════════════════════════════════════════════════════════
function CodeBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [code, setCode] = useState(block.content?.code || "");
  const [lang, setLang] = useState(block.content?.language || "jsx");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newCode = code.substring(0, start) + "  " + code.substring(end);
      setCode(newCode);
      setTimeout(() => { target.selectionStart = target.selectionEnd = start + 2; }, 0);
    }
  };

  const langColor = LANG_COLORS[lang] || "#9CA3AF";

  return (
    <div className="rounded-md overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#2D2D2D] px-3.5 py-2 rounded-t-[10px]">
        <div className="flex items-center gap-2">
          <span className="rounded px-1.5 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: langColor }}>
            {lang.toUpperCase()}
          </span>
          {canEdit && (
            <select
              value={lang}
              onChange={e => { setLang(e.target.value); onSave(block.id, { code, language: e.target.value }); }}
              className="bg-transparent text-white/60 text-xs outline-none cursor-pointer"
            >
              {CODE_LANGUAGES.map(l => <option key={l} value={l} className="bg-[#2D2D2D]">{l}</option>)}
            </select>
          )}
        </div>
        <button onClick={handleCopy} className="flex items-center gap-1 text-xs text-white/60 hover:text-white transition-colors">
          {copied ? <><Check className="h-3 w-3" /> Copié</> : <><Copy className="h-3 w-3" /> Copier</>}
        </button>
      </div>

      {/* Code area */}
      {canEdit ? (
        <textarea
          value={code}
          onChange={e => setCode(e.target.value)}
          onBlur={() => onSave(block.id, { code, language: lang })}
          onKeyDown={handleKeyDown}
          className="w-full min-h-[120px] resize-y bg-[#1E1E1E] text-[#D4D4D4] font-mono text-small p-4 outline-none rounded-b-[10px]"
          spellCheck={false}
        />
      ) : (
        <pre className="bg-[#1E1E1E] p-4 overflow-x-auto rounded-b-[10px]">
          <code
            className="font-mono text-small leading-relaxed"
            dangerouslySetInnerHTML={{ __html: highlightCode(code) }}
          />
        </pre>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// COLOR SWATCH BLOCK
// ═══════════════════════════════════════════════════════════════
function ColorSwatchBlock({ block }: { block: Block }) {
  const colors = block.content?.colors || [];
  if (colors.length === 0) {
    return <p className="text-xs text-muted-foreground italic">Aucune couleur définie dans ce bloc.</p>;
  }
  return (
    <div className="flex gap-3 flex-wrap">
      {colors.map((c: any, i: number) => (
        <div key={i} className="text-center">
          <div className="h-16 w-16 rounded-xl shadow-card" style={{ backgroundColor: c.hex }} />
          <p className="text-xs font-medium text-foreground mt-1">{c.name}</p>
          <p className="text-xs text-muted-foreground">{c.hex}</p>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// DIVIDER BLOCK
// ═══════════════════════════════════════════════════════════════
function DividerBlock() {
  return <div className="h-px bg-muted my-2" />;
}

export default SectionBlockEditor;
