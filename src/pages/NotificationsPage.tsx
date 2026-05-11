import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, Pencil, UserPlus, Bell, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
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
  { id: "validation", label: "Validations" },
  { id: "member", label: "Membres" },
  { id: "system", label: "Système" },
];

const relTime = (iso: string) => {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h}h`;
  return `il y a ${Math.floor(h / 24)}j`;
};

const categorize = (type: string): Exclude<NotifCategory, "all"> => {
  if (["validate", "approved", "rejected", "comment"].includes(type)) return "validation";
  if (["member", "invite"].includes(type)) return "member";
  return "system";
};

const iconFor = (cat: Exclude<NotifCategory, "all">, type: string) => {
  if (cat === "validation" && type !== "comment")
    return { Icon: CheckCircle, bg: "bg-[rgba(22,163,74,0.1)]", color: "text-[#16a34a]" };
  if (type === "comment" || type === "update")
    return { Icon: Pencil, bg: "bg-[rgba(255,102,0,0.1)]", color: "text-[#FF6600]" };
  if (cat === "member")
    return { Icon: UserPlus, bg: "bg-[rgba(59,130,246,0.1)]", color: "text-[#2563eb]" };
  return { Icon: Bell, bg: "bg-[rgba(107,114,128,0.1)]", color: "text-[#6b7280]" };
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
  };

  const removeOne = async (id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    // notifications table has no DELETE policy → mark read instead as graceful fallback
    await supabase.from("notifications").update({ read: true }).eq("id", id);
  };

  const handleClick = async (n: Notif) => {
    if (!n.read) {
      await supabase.from("notifications").update({ read: true }).eq("id", n.id);
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    }
    if (n.link_page && n.link_param) navigate(`/${n.link_page}/${n.link_param}`);
  };

  const filtered = useMemo(() => {
    if (tab === "all") return items;
    return items.filter((n) => categorize(n.type) === tab);
  }, [items, tab]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A18]">Notifications</h1>
          <p className="text-sm text-[#9E9A97] mt-1">Activité récente de votre workspace</p>
        </div>
        <button onClick={markAllRead} className="text-sm text-[#FF6600] hover:underline font-medium">
          Tout marquer comme lu
        </button>
      </div>

      <div className="bg-white rounded-full p-1 flex gap-1 mb-6 w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`text-sm rounded-full px-4 py-1.5 transition-colors ${
              tab === t.id ? "bg-[#1A1A18] text-white" : "text-[#9E9A97] hover:text-[#1A1A18]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-[20px] p-5 flex items-start gap-4">
              <div className="skeleton w-10 h-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-3/4" />
                <div className="skeleton h-2 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-[20px] p-12 text-center">
          <Bell size={32} className="text-[#9E9A97] mx-auto mb-3" />
          <p className="text-sm font-medium text-[#1A1A18]">Aucune notification</p>
          <p className="text-xs text-[#9E9A97] mt-1">
            Vous serez prévenu·e des validations, commentaires et mises à jour.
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
                className={`bg-white rounded-[20px] p-5 flex items-start gap-4 transition-all ${
                  !n.read ? "border-l-2 border-[#FF6600]" : "opacity-70"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${bg}`}>
                  <Icon size={18} className={color} />
                </div>
                <button onClick={() => handleClick(n)} className="flex-1 text-left min-w-0">
                  <div className="text-sm font-medium text-[#1A1A18]">{n.title}</div>
                  <div className="text-[10px] text-[#9E9A97] mt-2">{relTime(n.created_at)}</div>
                </button>
                <button
                  onClick={() => removeOne(n.id)}
                  className="text-[#9E9A97] hover:text-[#1A1A18] transition-colors"
                  aria-label="Supprimer"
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
