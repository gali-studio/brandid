import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";

interface CmdKPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface CmdItem {
  icon: string;
  label: string;
  action: () => void;
}

const CmdKPalette = ({ open, onClose }: CmdKPaletteProps) => {
  const navigate = useNavigate();
  const { workspace } = useUser();
  const [query, setQuery] = useState("");
  const [projects, setProjects] = useState<{ slug: string; name: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      setQuery("");
      // Fetch projects
      if (workspace) {
        supabase
          .from("brand_books")
          .select("slug, name")
          .eq("workspace_id", workspace.id)
          .order("updated_at", { ascending: false })
          .limit(10)
          .then(({ data }) => setProjects(data || []));
      }
    }
  }, [open, workspace]);

  const go = useCallback(
    (path: string) => {
      navigate(path);
      onClose();
    },
    [navigate, onClose]
  );

  if (!open) return null;

  const commands: CmdItem[] = [
    { icon: "⊟", label: "Dashboard", action: () => go("/dashboard") },
    { icon: "+", label: "Nouveau projet", action: () => go("/brand/new") },
    { icon: "⚙", label: "Paramètres", action: () => go("/settings") },
    { icon: "🔔", label: "Notifications", action: () => go("/notifications") },
    { icon: "📋", label: "Plans & Tarifs", action: () => go("/pricing") },
    ...projects.map((p) => ({
      icon: "◆",
      label: `Ouvrir ${p.name}`,
      action: () => go(`/brand/${p.slug}`),
    })),
  ];

  const filtered = query
    ? commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
    : commands;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "Enter" && filtered.length > 0) {
      filtered[0].action();
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center pt-[20vh]">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[520px] rounded-2xl border border-border bg-card shadow-2xl animate-scaleIn overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <span className="text-[16px]">🔍</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Rechercher une action ou un projet…"
            className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>

        {/* Results */}
        <div className="max-h-[320px] overflow-y-auto py-2">
          {filtered.length === 0 && (
            <div className="px-5 py-6 text-center text-[13px] text-muted-foreground">
              Aucun résultat
            </div>
          )}
          {filtered.map((cmd, i) => (
            <button
              key={i}
              onClick={cmd.action}
              className="flex w-full items-center gap-3 px-5 py-2.5 text-left text-[13px] text-foreground hover:bg-secondary/50 transition-colors"
            >
              <span className="w-7 text-center text-[14px]">{cmd.icon}</span>
              {cmd.label}
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-border px-5 py-2.5 text-center text-[10px] text-muted-foreground">
          ↑↓ naviguer · Entrée sélectionner · Esc fermer
        </div>
      </div>
    </div>
  );
};

export default CmdKPalette;
