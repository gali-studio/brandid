import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, MessageCircle, Pencil, UserPlus, Bell, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { NOTIFICATIONS_READ } from "@/components/layout/AppTopbar";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";

type NotifCategory = "all" | "validation" | "member" | "system";

interface Notif {
  id: string;
  type: string;
  title: string;
  link_page: string | null;
  link_param: string | null;
  read: boolean;
  created_at: string;
}

const TABS: { id: NotifCategory; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "validation", label: "Réponses des clients" },
  { id: "system", label: "Autres" },
];

const relTime = (iso: string) => {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  return `il y a ${Math.floor(h / 24)} j`;
};

const categorize = (type: string): Exclude<NotifCategory, "all"> => {
  if (["validate", "approved", "rejected", "comment"].includes(type)) return "validation";
  if (["member", "invite"].includes(type)) return "member";
  return "system";
};

const iconFor = (cat: Exclude<NotifCategory, "all">, type: string) => {
  if (type === "rejected") return { Icon: Pencil, bg: "bg-warning-soft", color: "text-warning" };
  if (cat === "validation" && type !== "comment")
    return { Icon: CheckCircle, bg: "bg-success-soft", color: "text-success" };
  if (type === "comment" || type === "update")
    return { Icon: MessageCircle, bg: "bg-brand-soft", color: "text-brand-ink" };
  if (cat === "member")
    return { Icon: UserPlus, bg: "bg-line", color: "text-ink-soft" };
  return { Icon: Bell, bg: "bg-line", color: "text-ink-soft" };
};

const NotificationsPage = () => {
  usePageMeta({ title: "Notifications", robots: "noindex, nofollow" });
  const navigate = useNavigate();
  const { user } = useUser();
  const [items, setItems] = useState<Notif[]>([]);
  const [tab, setTab] = useState<NotifCategory>("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(80);
    setItems((data ?? []) as Notif[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    if (!user) return;
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    window.dispatchEvent(new Event(NOTIFICATIONS_READ));
  };

  const removeOne = async (id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    // notifications table has no DELETE policy → mark read instead as graceful fallback
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    window.dispatchEvent(new Event(NOTIFICATIONS_READ));
  };

  const handleClick = async (n: Notif) => {
    if (!n.read) {
      await supabase.from("notifications").update({ read: true }).eq("id", n.id);
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    }
    if (n.link_page && n.link_param) navigate(`/${n.link_page}/${n.link_param}${n.type === "comment" ? "?commentaires=1" : ""}`);
  };

  const filtered = useMemo(() => {
    if (tab === "all") return items;
    return items.filter((n) => (categorize(n.type) === "validation") === (tab === "validation"));
  }, [items, tab]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-ink">Notifications</h1>
          <p className="text-sm text-ink-faint mt-1">Les réponses de vos clients, au fil de leurs revues</p>
        </div>
        <button onClick={markAllRead} className="min-h-11 text-sm text-brand-ink hover:underline font-medium">
          Tout marquer comme lu
        </button>
      </div>

      <div className="mb-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-11 shrink-0 whitespace-nowrap text-sm rounded-full px-4 transition-colors md:min-h-9 ${
              tab === t.id ? "bg-ink text-white" : "text-ink-faint hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-line p-5 flex items-start gap-4">
              <div className="skeleton w-10 h-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-3/4" />
                <div className="skeleton h-2 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-line p-12 text-center">
          <Bell size={32} className="text-ink-faint mx-auto mb-3" />
          <p className="text-sm font-medium text-ink">Aucune notification</p>
          <p className="text-xs text-ink-faint mt-1">
            Envoyez un brand book en revue : chaque réponse de votre client apparaîtra ici.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((n) => {
            const cat = categorize(n.type);
            const { Icon, bg, color } = iconFor(cat, n.type);
            return (
              <div
                key={n.id}
                className={`bg-white rounded-xl border border-line p-5 flex items-start gap-4 transition-all ${
                  !n.read ? "border-l-2 border-brand" : ""
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${bg}`}>
                  <Icon size={18} className={color} />
                </div>
                <button onClick={() => handleClick(n)} className="flex-1 text-left min-w-0">
                  <div className={`text-sm text-ink ${n.read ? "" : "font-semibold"}`}>{n.title}</div>
                  <div className="text-xs text-ink-faint mt-2">{relTime(n.created_at)}</div>
                </button>
                <button
                  onClick={() => removeOne(n.id)}
                  className="-m-3 flex h-11 w-11 shrink-0 items-center justify-center text-ink-faint transition-colors hover:text-ink"
                  aria-label="Marquer comme lue et masquer"
                >
                  <X size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
