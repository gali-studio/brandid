import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Bell, Plus, Settings, LogOut, LayoutDashboard, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/useUser";
import { supabase } from "@/integrations/supabase/client";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Gem, label: "Projets", href: "/brand" },
  { icon: Settings, label: "Paramètres", href: "/settings" },
];

const mockNotifs = [
  { id: "1", text: 'Logo validé sur "Acme Corp"', href: "/brand/acme-corp", time: "Il y a 10min" },
  { id: "2", text: "Nouveau commentaire StartupX", href: "/brand/startupx", time: "Il y a 1h" },
  { id: "3", text: "Invitation acceptée par Julie", href: "/settings?tab=members", time: "Il y a 3h" },
];

const TopBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, workspace } = useUser();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.charAt(0).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() ?? "U";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) setShowAvatar(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-[100] h-[52px] border-b border-border bg-card">
      <div className="grid h-full items-center px-4 topbar-grid" style={{ gridTemplateColumns: "240px 1fr 240px" }}>
        {/* Left – Logo + workspace */}
        <div className="flex items-center gap-2">
          <Link to="/dashboard" className="flex items-center">
            <span className="text-[20px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
              brand
            </span>
            <span className="text-[20px] font-bold text-primary" style={{ letterSpacing: "-0.01em" }}>
              id
            </span>
          </Link>
          {workspace && (
            <span className="ml-2 text-[11px] text-muted-foreground truncate max-w-[120px]">
              {workspace.name}
            </span>
          )}
        </div>

        {/* Center – Nav */}
        <div className="flex items-center justify-center gap-1 topbar-center-nav">
          {navItems.map((item) => {
            const active = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
            return (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right */}
        <div className="flex items-center justify-end gap-2">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => { setShowNotifs(!showNotifs); setShowAvatar(false); }}
              className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary transition-colors"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                3
              </span>
            </button>
            {showNotifs && (
              <div className="absolute right-0 top-10 z-50 w-72 rounded-lg border border-border bg-card shadow-lg animate-scaleIn origin-top-right">
                <div className="p-3 border-b border-border">
                  <p className="text-[12px] font-semibold text-foreground">Notifications</p>
                </div>
                {mockNotifs.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => { navigate(n.href); setShowNotifs(false); }}
                    className="flex w-full flex-col gap-0.5 px-3 py-2.5 text-left hover:bg-secondary/50 transition-colors"
                  >
                    <span className="text-[12px] text-foreground">{n.text}</span>
                    <span className="text-[10px] text-muted-foreground">{n.time}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* New project */}
          <Button
            onClick={() => navigate("/brand/new")}
            className="h-8 gap-1.5 rounded-md bg-primary px-3 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Projet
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
              <div className="absolute right-0 top-9 z-50 w-44 rounded-lg border border-border bg-card shadow-lg animate-scaleIn origin-top-right">
                <button
                  onClick={() => { navigate("/settings"); setShowAvatar(false); }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Paramètres
                </button>
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-destructive hover:bg-destructive/5 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Déconnexion
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
