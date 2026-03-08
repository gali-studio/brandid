import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Users, Eye, Clock, Smartphone, Download, Lightbulb } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { toast } from "sonner";

interface Session {
  id: string;
  visitor_name: string | null;
  visitor_role: string | null;
  country: string | null;
  device: string;
  sections_viewed: number;
  duration_seconds: number;
  visits_count: number;
  created_at: string;
}

interface SectionView {
  section_title: string;
  section_id: string;
  view_count: number;
  duration_seconds: number;
}

type Period = "7d" | "30d" | "3m";
type Tab = "visitors" | "heatmap";

const PERIOD_LABELS: Record<Period, string> = { "7d": "7j", "30d": "30j", "3m": "3m" };
const PERIOD_DAYS: Record<Period, number> = { "7d": 7, "30d": 30, "3m": 90 };

const FLAG_MAP: Record<string, string> = {
  FR: "🇫🇷", US: "🇺🇸", GB: "🇬🇧", DE: "🇩🇪", ES: "🇪🇸", IT: "🇮🇹", CA: "🇨🇦", JP: "🇯🇵", BR: "🇧🇷", NL: "🇳🇱",
};

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m${s > 0 ? ` ${s}s` : ""}`;
}

function heatBarColor(pct: number) {
  if (pct > 70) return "bg-success";
  if (pct > 40) return "bg-warning";
  if (pct > 20) return "bg-[hsl(40,96%,64%)]";
  return "bg-border";
}

const BrandAnalyticsPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { workspace } = useUser();

  const [brandBook, setBrandBook] = useState<any>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sectionViews, setSectionViews] = useState<SectionView[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<Period>("30d");
  const [tab, setTab] = useState<Tab>("visitors");

  useEffect(() => {
    const fetchData = async () => {
      if (!workspace) return;
      setLoading(true);

      const { data: bb } = await supabase
        .from("brand_books")
        .select("*")
        .eq("slug", slug!)
        .eq("workspace_id", workspace.id)
        .maybeSingle();

      if (!bb) { setLoading(false); return; }
      setBrandBook(bb);

      const since = new Date();
      since.setDate(since.getDate() - PERIOD_DAYS[period]);

      const { data: sess } = await supabase
        .from("access_sessions")
        .select("*")
        .eq("brand_book_id", (bb as any).id)
        .gte("created_at", since.toISOString())
        .order("created_at", { ascending: false });

      setSessions((sess as Session[]) || []);

      if (sess && sess.length > 0) {
        const sessionIds = (sess as any[]).map((s) => s.id);
        const { data: views } = await supabase
          .from("session_section_views")
          .select("*")
          .in("session_id", sessionIds);
        setSectionViews((views as SectionView[]) || []);
      } else {
        setSectionViews([]);
      }

      setLoading(false);
    };
    fetchData();
  }, [workspace, slug, period]);

  const totalVisitors = sessions.length;
  const totalViews = sessions.reduce((s, v) => s + v.sections_viewed, 0);
  const avgDuration = sessions.length > 0
    ? Math.round(sessions.reduce((s, v) => s + v.duration_seconds, 0) / sessions.length)
    : 0;
  const mobileRate = sessions.length > 0
    ? Math.round((sessions.filter((s) => s.device === "mobile").length / sessions.length) * 100)
    : 0;

  const heatmapData = useMemo(() => {
    const map: Record<string, { title: string; views: number; duration: number }> = {};
    sectionViews.forEach((sv) => {
      if (!map[sv.section_id]) map[sv.section_id] = { title: sv.section_title, views: 0, duration: 0 };
      map[sv.section_id].views += sv.view_count;
      map[sv.section_id].duration += sv.duration_seconds;
    });
    const arr = Object.entries(map).map(([id, d]) => ({ id, ...d }));
    arr.sort((a, b) => b.views - a.views);
    const maxViews = arr.length > 0 ? arr[0].views : 1;
    return arr.map((item, i) => ({ ...item, rank: i + 1, pct: Math.round((item.views / maxViews) * 100) }));
  }, [sectionViews]);

  const lowViewSections = heatmapData.filter((s) => s.pct < 15);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!brandBook) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-background">
        <p className="text-[14px] font-medium text-foreground mb-2">Projet introuvable</p>
        <button onClick={() => navigate("/dashboard")} className="text-[12px] text-primary hover:underline">Retour</button>
      </div>
    );
  }

  const bb = brandBook as any;

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Header */}
      <header className="h-[52px] shrink-0 flex items-center justify-between px-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/brand/${slug}`)} className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Viewer
          </button>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="h-[22px] w-[22px] rounded-md flex items-center justify-center text-[10px] font-bold text-primary-foreground" style={{ backgroundColor: bb.primary_color }}>
              {bb.name.charAt(0)}
            </div>
            <span className="text-[13px] font-semibold text-foreground">{bb.name}</span>
            <span className="text-[12px] text-muted-foreground">· Analytics</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden">
            {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  period === p ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>
          <button
            onClick={() => toast("Export CSV arrive bientôt")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-secondary transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-6 max-w-5xl mx-auto w-full">
        {/* Metric cards */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { icon: <Users className="h-4 w-4" />, label: "Visiteurs", value: totalVisitors },
            { icon: <Eye className="h-4 w-4" />, label: "Vues sections", value: totalViews },
            { icon: <Clock className="h-4 w-4" />, label: "Durée moy.", value: formatDuration(avgDuration) },
            { icon: <Smartphone className="h-4 w-4" />, label: "Taux mobile", value: `${mobileRate}%` },
          ].map((m) => (
            <div key={m.label} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-muted-foreground">{m.icon}</span>
                <p className="text-[11px] text-muted-foreground">{m.label}</p>
              </div>
              <p className="text-[28px] font-bold text-foreground tracking-tight">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1">
          {([
            { key: "visitors" as Tab, label: "👤 Visiteurs" },
            { key: "heatmap" as Tab, label: "🔥 Heatmap sections" },
          ]).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-4 py-2 text-[12px] font-medium transition-colors ${
                tab === t.key ? "bg-foreground text-background" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === "visitors" && (
          <div className="space-y-2">
            {sessions.length === 0 ? (
              <div className="text-center py-16">
                <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-[14px] font-medium text-foreground mb-1">Aucun visiteur</p>
                <p className="text-[12px] text-muted-foreground">Partagez votre projet pour voir les analytics</p>
              </div>
            ) : (
              sessions.map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-xl border border-border bg-card px-[14px] py-[11px]">
                  <div className="h-[34px] w-[34px] rounded-full bg-primary/15 flex items-center justify-center text-[12px] font-bold text-primary shrink-0">
                    {(s.visitor_name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-foreground truncate">
                      {s.visitor_name || "Visiteur anonyme"}
                      {s.visitor_role && <span className="ml-1.5 text-[10px] font-normal text-muted-foreground">· {s.visitor_role}</span>}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {s.country && <span className="text-[11px]">{FLAG_MAP[s.country] || "🌍"} {s.country}</span>}
                      <span className="text-[10px] text-muted-foreground capitalize">{s.device}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                    <span>{s.sections_viewed} sections</span>
                    <span>{formatDuration(s.duration_seconds)}</span>
                    <span>{s.visits_count} visite{s.visits_count > 1 ? "s" : ""}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "heatmap" && (
          <div className="space-y-3">
            {heatmapData.length === 0 ? (
              <div className="text-center py-16">
                <Eye className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-[14px] font-medium text-foreground mb-1">Pas de données</p>
                <p className="text-[12px] text-muted-foreground">Les vues de sections apparaîtront ici</p>
              </div>
            ) : (
              <>
                {heatmapData.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <span className="text-[11px] font-bold text-muted-foreground w-[20px] text-right">#{item.rank}</span>
                    <span className="text-[12px] font-semibold text-foreground w-[180px] truncate">{item.title}</span>
                    <div className="flex-1 h-[6px] rounded-full bg-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${heatBarColor(item.pct)}`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-muted-foreground w-[60px] text-right">{item.views} vues</span>
                    <span className="text-[10px] text-muted-foreground w-[50px] text-right">{formatDuration(Math.round(item.duration / (item.views || 1)))}</span>
                  </div>
                ))}

                {lowViewSections.length > 0 && (
                  <div className="rounded-xl bg-[hsl(48,100%,96%)] border border-[hsl(48,96%,89%)] p-4 flex items-start gap-3 mt-4">
                    <Lightbulb className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                    <p className="text-[12px] text-foreground leading-relaxed">
                      <strong>{lowViewSections.length} section{lowViewSections.length > 1 ? "s" : ""}</strong> reçoi{lowViewSections.length > 1 ? "vent" : "t"} moins de 15% de vues.
                      Pensez à réorganiser votre contenu ou à mettre en avant ces sections pour améliorer l'engagement.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default BrandAnalyticsPage;
