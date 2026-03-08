import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { useT } from "@/lib/i18n/LanguageContext";

interface Activity {
  id: string;
  title: string;
  created_at: string;
  type: string;
  link_page: string | null;
  link_param: string | null;
}

const typeEmoji: Record<string, string> = {
  comment: "💬",
  validate: "✓",
  upload: "⬆",
  member: "👤",
  expire: "⚠",
  info: "ℹ",
};

const ActivityFeed = () => {
  const { user } = useUser();
  const t = useT("dashboard");
  const tNotif = useT("notifications");
  const navigate = useNavigate();
  const [activities, setActivities] = useState<Activity[]>([]);

  const fetchActivities = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("notifications")
      .select("id, title, created_at, type, link_page, link_param")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(6);
    if (data) setActivities(data as Activity[]);
  }, [user]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  function timeAgo(date: string) {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return tNotif("just_now");
    if (mins < 60) return `${tNotif("ago")} ${mins}min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${tNotif("ago")} ${hours}h`;
    return `${tNotif("ago")} ${Math.floor(hours / 24)}j`;
  }

  const handleClick = (a: Activity) => {
    if (a.link_page && a.link_param) navigate(`/${a.link_page}/${a.link_param}`);
  };

  return (
    <div className="space-y-1">
      <h3 className="font-display text-sm font-semibold text-foreground mb-3">
        {t("last_activity")}
      </h3>
      {activities.length === 0 ? (
        <p className="text-[12px] text-muted-foreground py-4 text-center">
          {tNotif("no_notifs_sub")}
        </p>
      ) : (
        activities.map((a) => (
          <button
            key={a.id}
            onClick={() => handleClick(a)}
            className="flex w-full items-start gap-3 rounded-lg px-3 py-2 hover:bg-secondary/50 transition-colors text-left"
          >
            <span className="mt-0.5 text-[13px] shrink-0">{typeEmoji[a.type] || "ℹ"}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground truncate">{a.title}</p>
              <p className="text-xs text-muted-foreground">{timeAgo(a.created_at)}</p>
            </div>
          </button>
        ))
      )}
    </div>
  );
};

export default ActivityFeed;
