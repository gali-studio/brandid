import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Bell, Plus, Settings, LogOut, LayoutDashboard, CreditCard, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/useUser";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n/LanguageContext";
import LanguageSwitch from "@/components/shared/LanguageSwitch";

const TopBar = () => {
  const t = useT("nav");
  const navItems = [
    { icon: LayoutDashboard, label: t("dashboard"), href: "/dashboard" },
    { icon: Settings, label: t("settings"), href: "/settings" },
  ];

interface Notification {
  id: string;
  type: string;
  title: string;
  link_page: string | null;
  link_param: string | null;
  read: boolean;
  created_at: string;
}

const typeIcons: Record<string, string> = {
  comment: "💬", validate: "✓", upload: "⬆", member: "👤", expire: "⚠", info: "ℹ",
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins}min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  return `Il y a ${Math.floor(hours / 24)}j`;
}

  const location = useLocation();
  const navigate = useNavigate();
  const { user, workspace } = useUser();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.charAt(0).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() ?? "U";

  const fetchNotifs = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);
    setNotifications((data || []) as any);
  }, [user]);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) setShowAvatar(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setShowMobileMenu(false); }, [location.pathname]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    if (!user) return;
    await supabase
      .from("notifications")
      .update({ read: true } as any)
      .eq("user_id", user.id)
      .eq("read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleNotifClick = async (n: Notification) => {
    if (!n.read) {
      await supabase.from("notifications").update({ read: true } as any).eq("id", n.id);
      setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, read: true } : x));
    }
    setShowNotifs(false);
    if (n.link_page && n.link_param) navigate(`/${n.link_page}/${n.link_param}`);
  };

  return (
    <>
      <header className="sticky top-0 z-[100] h-[52px] bg-surface/80 backdrop-blur-[24px]">
        <div className="flex h-full items-center justify-between px-3 md:px-4">
          {/* Left */}
          <div className="flex items-center gap-2">
            {/* Mobile hamburger */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-container-high transition-colors"
            >
              {showMobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <Link to="/dashboard" className="flex items-center">
              <span className="text-[18px] md:text-[20px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>brand</span>
              <span className="text-[18px] md:text-[20px] font-bold text-primary" style={{ letterSpacing: "-0.01em" }}>id</span>
            </Link>
            {workspace && (
              <span className="hidden sm:block ml-2 text-[11px] text-muted-foreground truncate max-w-[120px]">{workspace.name}</span>
            )}
          </div>

          {/* Center — desktop only */}
          <div className="hidden md:flex items-center justify-center gap-1">
            {navItems.map((item) => {
              const active = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
              return (
                <button
                  key={item.href}
                  onClick={() => navigate(item.href)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors sidebar-link-transition",
                    active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right */}
          <div className="flex items-center gap-1.5 md:gap-2">
            {/* Language switch */}
            <LanguageSwitch size="sm" />
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setShowNotifs(!showNotifs); setShowAvatar(false); }}
                className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-container-high transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifs && (
                <div className="absolute right-0 top-10 z-50 w-[calc(100vw-24px)] sm:w-80 rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] animate-scaleIn origin-top-right">
                  <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-t-[14px]">
                    <p className="text-[12px] font-semibold text-foreground">{t("notifications")}</p>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-[10px] font-medium text-primary hover:underline">
                          {t("mark_all_read")}
                        </button>
                      )}
                      <button
                        onClick={() => { navigate("/notifications"); setShowNotifs(false); }}
                        className="text-[10px] font-medium text-muted-foreground hover:text-foreground"
                      >
                        {t("view_all")}
                      </button>
                    </div>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center">
                      <p className="text-[12px] text-muted-foreground">{t("no_notifications")}</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => handleNotifClick(n)}
                        className={cn(
                          "flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-surface-container-low",
                          !n.read && "bg-primary-container/[0.04]"
                        )}
                      >
                        <span className="text-[14px] shrink-0">{typeIcons[n.type] || "ℹ"}</span>
                        <div className="flex-1 min-w-0">
                          <span className={cn("text-[12px] text-foreground block truncate", !n.read && "font-semibold")}>
                            {n.title}
                          </span>
                          <span className="text-[10px] text-muted-foreground">{timeAgo(n.created_at)}</span>
                        </div>
                        {!n.read && <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* New project — hide label on mobile */}
            <Button
              onClick={() => navigate("/brand/new")}
              className="h-8 gap-1.5 rounded-[14px] bg-gradient-to-br from-primary to-primary-container px-2.5 md:px-3 text-[13px] font-semibold text-on-primary hover:opacity-90 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("new_project")}</span>
            </Button>

            {/* Avatar */}
            <div className="relative" ref={avatarRef}>
              <button
                onClick={() => { setShowAvatar(!showAvatar); setShowNotifs(false); }}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground"
              >
                {initials}
              </button>
              {showAvatar && (
                <div className="absolute right-0 top-9 z-50 w-48 rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] animate-scaleIn origin-top-right">
                  <button
                    onClick={() => { navigate("/notifications"); setShowAvatar(false); }}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-foreground hover:bg-surface-container-low transition-colors rounded-t-[14px]"
                  >
                    <Bell className="h-3.5 w-3.5" /> {t("notifications")}
                    {unreadCount > 0 && (
                      <span className="ml-auto flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => { navigate("/pricing"); setShowAvatar(false); }}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-foreground hover:bg-surface-container-low transition-colors"
                  >
                    <CreditCard className="h-3.5 w-3.5" /> {t("billing")}
                  </button>
                  <button
                    onClick={() => { navigate("/settings"); setShowAvatar(false); }}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-foreground hover:bg-surface-container-low transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5" /> {t("settings")}
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-destructive hover:bg-destructive/5 transition-colors rounded-b-[14px]"
                  >
                    <LogOut className="h-3.5 w-3.5" /> {t("logout")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile slide-down menu */}
      {showMobileMenu && (
        <div className="fixed inset-x-0 top-[52px] z-[99] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] md:hidden animate-slideUp">
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
              return (
                <button
                  key={item.href}
                  onClick={() => { navigate(item.href); setShowMobileMenu(false); }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-[14px] font-medium transition-colors",
                    active ? "bg-surface-container-high text-foreground" : "text-muted-foreground hover:bg-surface-container-low"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
            <div className="pt-2 mt-2">
              <button
                onClick={() => { navigate("/pricing"); setShowMobileMenu(false); }}
                className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-[14px] font-medium text-muted-foreground hover:bg-surface-container-low"
              >
                <CreditCard className="h-4 w-4" />
                {t("billing")}
              </button>
              <button
                onClick={() => { handleSignOut(); setShowMobileMenu(false); }}
                className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-[14px] font-medium text-destructive hover:bg-destructive/5"
              >
                <LogOut className="h-4 w-4" />
                {t("logout")}
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Backdrop */}
      {showMobileMenu && (
        <div
          className="fixed inset-0 top-[52px] z-[98] bg-foreground/20 backdrop-blur-sm md:hidden"
          onClick={() => setShowMobileMenu(false)}
        />
      )}
    </>
  );
};

export default TopBar;
