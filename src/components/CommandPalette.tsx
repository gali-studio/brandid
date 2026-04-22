import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Plus,
  FileText,
  Settings,
  BookOpen,
  Upload,
  Share2,
  LogOut,
  Search,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

type Item = {
  icon: LucideIcon;
  label: string;
  shortcut?: string;
  onSelect: () => void;
};

type Group = {
  label: string;
  items: Item[];
};

const CommandPalette = ({ open, onClose }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const { workspace } = useUser();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<{ id: string; name: string; slug: string; share_token: string | null }[]>([]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !workspace?.id) return;
    supabase
      .from("brand_books")
      .select("id,name,slug,share_token")
      .eq("workspace_id", workspace.id)
      .order("updated_at", { ascending: false })
      .limit(3)
      .then(({ data }) => setRecent(data ?? []));
  }, [open, workspace?.id]);

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  const groups = useMemo<Group[]>(() => {
    const activeBrand = recent[0];
    return [
      {
        label: "Navigation rapide",
        items: [
          { icon: LayoutDashboard, label: "Dashboard", shortcut: "G D", onSelect: () => go("/dashboard") },
          { icon: Plus, label: "Nouvelle marque", shortcut: "N", onSelect: () => go("/brand/new") },
          { icon: FileText, label: "Changelog", onSelect: () => go("/changelog") },
          { icon: Settings, label: "Paramètres", onSelect: () => go("/settings") },
        ],
      },
      {
        label: "Projets récents",
        items: recent.map((b) => ({
          icon: BookOpen,
          label: b.name,
          onSelect: () => go(`/brand/${b.slug}`),
        })),
      },
      {
        label: "Actions",
        items: [
          {
            icon: Upload,
            label: "Importer des assets",
            onSelect: () => go(activeBrand ? `/brand/${activeBrand.slug}/assets` : "/dashboard"),
          },
          ...(activeBrand?.share_token
            ? [
                {
                  icon: Share2,
                  label: "Copier le lien de partage",
                  onSelect: () => {
                    navigator.clipboard.writeText(`${window.location.origin}/p/${activeBrand.share_token}`);
                    onClose();
                  },
                } as Item,
              ]
            : []),
          {
            icon: LogOut,
            label: "Se déconnecter",
            onSelect: async () => {
              await supabase.auth.signOut();
              onClose();
              navigate("/login");
            },
          },
        ],
      },
    ];
  }, [recent]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [groups, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#1A1A18]/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-[24px] max-w-lg w-[94vw] mx-auto mt-[18vh] shadow-[0_24px_64px_rgba(0,0,0,0.15)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-[rgba(0,0,0,0.06)] px-5 py-4 flex items-center gap-3">
          <Search size={18} className="text-[#9E9A97]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-base text-[#1A1A18] placeholder:text-[#9E9A97] flex-1"
            placeholder="Rechercher des pages, projets, actions..."
          />
          <kbd className="text-[10px] text-[#9E9A97] bg-[#F5F4F2] rounded px-1.5 py-0.5">Esc</kbd>
        </div>

        <div className="max-h-[320px] overflow-y-auto py-2">
          {filtered.length === 0 && (
            <div className="px-5 py-8 text-center text-sm text-[#9E9A97]">Aucun résultat</div>
          )}
          {filtered.map((group) => (
            <div key={group.label} className="py-1">
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9E9A97] px-5 py-1.5">
                {group.label}
              </div>
              {group.items.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={group.label + idx}
                    onClick={item.onSelect}
                    className="w-full flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-[#F5F4F2] rounded-lg mx-2 transition-colors"
                  >
                    <Icon size={16} className="text-[#9E9A97] flex-shrink-0" />
                    <span className="text-sm text-[#1A1A18] truncate text-left flex-1">{item.label}</span>
                    {item.shortcut && (
                      <kbd className="text-[10px] text-[#9E9A97] bg-[#F5F4F2] rounded px-1.5 py-0.5 ml-auto">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
