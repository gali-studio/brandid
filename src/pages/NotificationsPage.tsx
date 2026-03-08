import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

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
  comment: "💬",
  validate: "✓",
  upload: "⬆",
  member: "👤",
  expire: "⚠",
  info: "ℹ",
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins}min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Il y a ${days}j`;
}

const NotificationsPage = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    setNotifications((data || []) as any);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  const markAllRead = async () => {
    if (!user) return;
    await supabase
      .from("notifications")
      .update({ read: true } as any)
      .eq("user_id", user.id)
      .eq("read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClick = async (n: Notification) => {
    if (!n.read) {
      await supabase.from("notifications").update({ read: true } as any).eq("id", n.id);
      setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, read: true } : x));
    }
    if (n.link_page && n.link_param) {
      navigate(`/${n.link_page}/${n.link_param}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-[640px] px-4 py-8">
        <div className="flex items-center justify-between mb-6 animate-slideUp">
          <h1 className="text-[22px] font-bold text-foreground">🔔 Notifications</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={markAllRead}
            className="h-7 gap-1.5 text-[11px]"
          >
            <Check className="h-3 w-3" />
            Tout marquer lu
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20 animate-slideUp">
            <span className="text-[40px]">🔔</span>
            <p className="mt-3 text-[14px] font-medium text-foreground">Aucune notification</p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Vous recevrez des notifications pour les commentaires, validations et mises à jour.
            </p>
          </div>
        ) : (
          <div className="space-y-2 animate-slideUp">
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => handleClick(n)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all hover:border-primary/30",
                  n.read ? "border-border bg-card" : "border-border bg-[hsl(24_100%_50%/0.02)]"
                )}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-[16px] shrink-0">
                  {typeIcons[n.type] || "ℹ"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-[13px] text-foreground truncate", !n.read && "font-semibold")}>
                    {n.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{timeAgo(n.created_at)}</p>
                </div>
                {!n.read && (
                  <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default NotificationsPage;
