import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, Bell, Plus, AlignLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { useIsMobile } from "@/hooks/use-mobile";

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Brand Books",
  "/dashboard/analytics": "Analytics",
  "/dashboard/performance": "Performances",
  "/templates": "Templates",
  "/changelog": "Changelog",
  "/settings": "Paramètres",
  "/settings/members": "Membres",
  "/assets": "Assets Hub",
  "/documentation": "Documentation",
  "/aide": "Support",
  "/notifications": "Notifications",
  "/account/settings": "Mon compte",
};

const getTitle = (pathname: string) => {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  if (pathname.startsWith("/brand/new")) return "Nouvelle marque";
  if (pathname.startsWith("/brand/")) return "Brand Book";
  return "Dashboard";
};

interface AppTopbarProps {
  onMenuClick?: () => void;
}

const AppTopbar = ({ onMenuClick }: AppTopbarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const isMobile = useIsMobile();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("read", false)
      .then(({ count }) => {
        if (!cancelled) setUnread(count ?? 0);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, location.pathname]);

  const openCmdK = () => window.dispatchEvent(new CustomEvent("brandid:open-cmdk"));

  return (
    <header className="h-14 px-4 md:px-6 flex items-center gap-3 md:gap-4 bg-[#EDEDEC]">
      {isMobile && onMenuClick && (
        <button
          onClick={onMenuClick}
          className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center transition-colors flex-shrink-0"
          aria-label="Menu"
        >
          <AlignLeft size={20} className="text-[#6B6967]" />
        </button>
      )}
      <h1 className="text-lg font-bold text-[#1A1A18] truncate">{getTitle(location.pathname)}</h1>
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <button
          onClick={openCmdK}
          className="bg-white border border-[rgba(0,0,0,0.08)] rounded-full px-3 md:px-4 h-9 flex items-center gap-2 text-xs text-[#9E9A97] hover:border-[rgba(0,0,0,0.16)] transition-colors"
        >
          <Search size={14} />
          <span className="hidden md:inline">Rechercher…</span>
          <kbd className="hidden md:inline text-[9px] bg-[#F5F4F2] rounded px-1.5 py-0.5 text-[#6B6967]">⌘K</kbd>
        </button>

        <button
          onClick={() => navigate("/notifications")}
          className="relative w-9 h-9 rounded-full hover:bg-white flex items-center justify-center transition-colors"
          aria-label="Notifications"
        >
          <Bell size={18} className="text-[#6B6967]" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 w-[7px] h-[7px] bg-[#FF6600] rounded-full" />
          )}
        </button>

        <button
          onClick={() => navigate("/brand/new")}
          className="bg-gradient-to-br from-[#FF6600] to-[#FF8C00] text-white rounded-full px-3 md:px-4 h-9 text-sm font-semibold flex items-center gap-2 hover:opacity-95 transition-opacity"
        >
          <Plus size={14} />
          <span className="hidden md:inline">Nouvelle marque</span>
        </button>
      </div>
    </header>
  );
};

export default AppTopbar;
