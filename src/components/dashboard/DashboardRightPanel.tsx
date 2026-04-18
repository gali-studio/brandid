import { useNavigate } from "react-router-dom";
import { Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExpiringAssetsPanel from "./ExpiringAssetsPanel";
import { useT } from "@/lib/i18n/LanguageContext";
import { useUser } from "@/hooks/useUser";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface MemberDisplay {
  initials: string;
  color: string;
}

const COLORS = ["hsl(var(--primary))", "#7C3AED", "#0891B2", "#EC4899", "#F59E0B", "#10B981"];

interface DashboardRightPanelProps {
  inline?: boolean;
}

const DashboardRightPanel = ({ inline }: DashboardRightPanelProps) => {
  const navigate = useNavigate();
  const t = useT("dashboard");
  const tSettings = useT("settings");
  const { user, workspace } = useUser();
  const [members, setMembers] = useState<MemberDisplay[]>([]);

  const fetchMembers = useCallback(async () => {
    if (!workspace || !user) return;

    const result: MemberDisplay[] = [];

    // Owner
    const { data: ownerProfile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", workspace.owner_id)
      .maybeSingle();
    const ownerName = ownerProfile?.full_name || user.email || "O";
    result.push({
      initials: ownerName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2),
      color: COLORS[0],
    });

    // Members
    const { data: membersData } = await supabase
      .from("workspace_members")
      .select("user_id, invited_email")
      .eq("workspace_id", workspace.id)
      .limit(5);

    if (membersData) {
      for (let i = 0; i < membersData.length; i++) {
        const m = membersData[i];
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", m.user_id)
          .maybeSingle();
        const name = profile?.full_name || m.invited_email || "M";
        result.push({
          initials: name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2),
          color: COLORS[(i + 1) % COLORS.length],
        });
      }
    }

    setMembers(result);
  }, [workspace, user]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Inline mode for mobile — just render content without aside wrapper
  if (inline) {
    return (
      <div className="space-y-4">
        <ExpiringAssetsPanel />
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {t("members")}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {members.map((m, i) => (
              <div
                key={i}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: m.color }}
              >
                {m.initials}
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            onClick={() => navigate("/settings?tab=members")}
            className="w-full h-8 gap-1.5 text-[12px] font-medium"
          >
            <Plus className="h-3 w-3" />
            {tSettings("invite_btn")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <aside className="w-[260px] shrink-0 bg-[#EDEDEC] overflow-y-auto px-4 py-4 hidden lg:block">
      {/* Expiring assets */}
      <ExpiringAssetsPanel />

      {/* Members */}
      <div>
        <div className="flex items-center gap-1.5 mb-3">
          <Users className="h-3.5 w-3.5 text-[#9E9A97]" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9E9A97]">
            {t("members")}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {members.map((m, i) => (
            <div
              key={i}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white"
              style={{ backgroundColor: m.color }}
            >
              {m.initials}
            </div>
          ))}
        </div>
        <button
          onClick={() => navigate("/settings?tab=members")}
          className="w-full flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm text-[#1A1A18] hover:bg-[#FAFAF9] transition-colors"
        >
          <Plus className="h-3 w-3" />
          {tSettings("invite_btn")}
        </button>
      </div>
    </aside>
  );
};

export default DashboardRightPanel;
