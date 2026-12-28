import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, Bell, Plus, AlignLeft, CircleHelp } from "lucide-react";
import Tip from "@/components/onboarding/Tip";
import { replayTour } from "@/lib/tours";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { useIsMobile } from "@/hooks/use-mobile";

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
    <header className="h-14 px-4 md:px-6 flex items-center gap-3 md:gap-4 bg-page border-b border-line">
      {isMobile && onMenuClick && (
        <button
          onClick={onMenuClick}
          className="w-11 h-11 md:w-9 md:h-9 rounded-full hover:bg-white flex items-center justify-center transition-colors flex-shrink-0"
          aria-label="Menu"
        >
          <AlignLeft size={20} className="text-ink-soft" />
        </button>
      )}
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <button
          onClick={openCmdK}
          aria-label="Rechercher"
          data-tour="recherche"
          className="bg-white border border-line rounded-full px-3 md:px-4 h-11 min-w-11 justify-center md:h-9 flex items-center gap-2 text-xs text-ink-faint hover:border-line-strong transition-colors"
        >
          <Search size={14} />
          <span className="hidden md:inline">Rechercher…</span>
          <kbd className="hidden md:inline text-xs bg-inset rounded px-1.5 py-0.5 text-ink-soft">⌘K</kbd>
        </button>

        {location.pathname === "/dashboard" && (
          <Tip label="Revoir la visite">
            <button onClick={replayTour} aria-label="Revoir la visite guidée" className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-white md:h-9 md:w-9">
              <CircleHelp size={18} aria-hidden />
            </button>
          </Tip>
        )}

        <Tip label="Notifications">
        <button
          data-tour="notifications"
          onClick={() => navigate("/notifications")}
          className="relative w-11 h-11 md:w-9 md:h-9 rounded-full hover:bg-white flex items-center justify-center transition-colors"
          aria-label={unread > 0 ? `Notifications, ${unread} non lues` : "Notifications"}
        >
          <Bell size={18} className="text-ink-soft" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 w-[7px] h-[7px] bg-brand rounded-full" />
          )}
        </button>
        </Tip>

        <button
          aria-label="Nouvelle marque"
          onClick={() => navigate("/brand/new")}
          data-tour="nouvelle-marque"
          className={`flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 transition-colors md:h-10 md:px-5 ${
            location.pathname === "/dashboard" ? "bg-brand text-base font-bold text-on-brand hover:bg-brand-hover" : "border border-line-strong bg-white text-sm font-semibold text-ink hover:bg-inset"
          }`}
        >
          <Plus size={16} aria-hidden />
          <span className="hidden md:inline">Nouvelle marque</span>
        </button>
      </div>
    </header>
  );
};

export default AppTopbar;
