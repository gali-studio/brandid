import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Users, Eye, Smartphone, Globe, Download, BarChart3, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { toast } from "sonner";
import PlanGate from "@/components/shared/PlanGate";

interface Session {
  id: string;
  visitor_name: string | null;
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
type Tab = "chart" | "geo" | "sections";

const PERIOD_LABELS: Record<Period, string> = { "7d": "7 jours", "30d": "30 jours", "3m": "3 mois" };
const PERIOD_DAYS: Record<Period, number> = { "7d": 7, "30d": 30, "3m": 90 };

const FLAG_MAP: Record<string, string> = {
  FR: "🇫🇷", US: "🇺🇸", GB: "🇬🇧", DE: "🇩🇪", ES: "🇪🇸", IT: "🇮🇹", CA: "🇨🇦", JP: "🇯🇵",
  BR: "🇧🇷", NL: "🇳🇱", SN: "🇸🇳", CI: "🇨🇮", CM: "🇨🇲", MA: "🇲🇦", TN: "🇹🇳", DZ: "🇩🇿",
  ML: "🇲🇱", BF: "🇧🇫", TG: "🇹🇬", BJ: "🇧🇯", GN: "🇬🇳", NE: "🇳🇪", CD: "🇨🇩", GA: "🇬🇦",
};

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m${s > 0 ? ` ${s}s` : ""}`;
}

const BrandAnalyticsPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { workspace, subscription } = useUser();

  const [brandBook, setBrandBook] = useState<any>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sectionViews, setSectionViews] = useState<SectionView[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<Period>("30d");
  const [tab, setTab] = useState<Tab>("chart");

  const isStarter = subscription?.plan === "starter";

  useEffect(() => {
    const fetchData = async () => {
      if (!workspace) return;
      setLoading(true);

      const { data: bb } = await supabase
        .from("brand_books").select("*").eq("slug", slug!).eq("workspace_id", workspace.id).maybeSingle();
      if (!bb) { setLoading(false); return; }
      setBrandBook(bb);

      const since = new Date();
      since.setDate(since.getDate() - PERIOD_DAYS[period]);

      const { data: sess } = await supabase
        .from("access_sessions").select("*")
        .eq("brand_book_id", (bb as any).id)
        .gte("created_at", since.toISOString())
        .order("created_at", { ascending: false });

      setSessions((sess as Session[]) || []);

      if (sess && sess.length > 0) {
        const sessionIds = (sess as any[]).map(s => s.id);
        const { data: views } = await supabase
          .from("session_section_views").select("*").in("session_id", sessionIds);
        setSectionViews((views as SectionView[]) || []);
      } else {
        setSectionViews([]);
      }
      setLoading(false);
    };
    fetchData();
  }, [workspace, slug, period]);

  // ─── Computed metrics ──────────────────────────────────────
  const totalViews = sessions.length;
  const uniqueVisitors = new Set(sessions.map(s => s.visitor_name)).size;
  const mobileRate = sessions.length > 0
    ? Math.round((sessions.filter(s => s.device === "mobile").length / sessions.length) * 100)
    : 0;

  // Top country
  const countryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    sessions.forEach(s => { const c = s.country || "Inconnu"; map[c] = (map[c] || 0) + 1; });
    return Object.entries(map).sort(([, a], [, b]) => b - a);
  }, [sessions]);
  const topCountry = countryCounts[0]?.[0] || "—";

  // ─── Chart data (views per day) ────────────────────────────
  const chartData = useMemo(() => {
    const map: Record<string, number> = {};
    sessions.forEach(s => {
      const day = new Date(s.created_at).toISOString().slice(0, 10);
      map[day] = (map[day] || 0) + 1;
    });
    const days = PERIOD_DAYS[period];
    const result: { date: string; count: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      result.push({ date: key, count: map[key] || 0 });
    }
    return result;
  }, [sessions, period]);
  const maxCount = Math.max(1, ...chartData.map(d => d.count));

  // ─── Section heatmap ──────────────────────────────────────
  const heatmapData = useMemo(() => {
    const map: Record<string, { title: string; views: number; duration: number }> = {};
    sectionViews.forEach(sv => {
      if (!map[sv.section_id]) map[sv.section_id] = { title: sv.section_title, views: 0, duration: 0 };
      map[sv.section_id].views += sv.view_count;
      map[sv.section_id].duration += sv.duration_seconds;
    });
    const arr = Object.entries(map).map(([id, d]) => ({ id, ...d }));
    arr.sort((a, b) => b.duration - a.duration);
    const maxDur = arr.length > 0 ? arr[0].duration : 1;
    return arr.map((item, i) => ({ ...item, rank: i + 1, pct: Math.round((item.duration / maxDur) * 100) }));
  }, [sectionViews]);

  // ─── CSV export ───────────────────────────────────────────
  const exportCsv = () => {
    const header = "Date,Visiteur,Pays,Device,Sections vues,Durée (s)\n";
    const rows = sessions.map(s =>
      `${s.created_at},${s.visitor_name || "anonyme"},${s.country || ""},${s.device},${s.sections_viewed},${s.duration_seconds}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `analytics-${slug}-${period}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Export prêt ✓");
  };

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

  const pageContent = (
    <div className="flex flex-col h-screen bg-[#EDEDEC] overflow-hidden">
      {/* Header */}
      <header className="h-[56px] shrink-0 flex items-center justify-between px-4 bg-[#EDEDEC]">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/brand/${slug}`)} className="flex items-center gap-1 text-sm text-[#6B6967] hover:text-[#1A1A18] transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Viewer
          </button>
          <span className="text-[rgba(0,0,0,0.15)]">|</span>
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md flex items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: bb.primary_color }}>
              {bb.name.charAt(0)}
            </div>
            <span className="text-sm font-semibold text-[#1A1A18]">{bb.name}</span>
            <span className="text-sm text-[#9E9A97]">· Analytics</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Period pills */}
          <div className="flex bg-white rounded-full p-1">
            {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  period === p ? "bg-[#1A1A18] text-white" : "text-[#6B6967] hover:text-[#1A1A18]"
                }`}
              >
                {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,0,0,0.12)] bg-transparent px-4 py-1.5 text-xs font-medium text-[#6B6967] hover:text-[#1A1A18] hover:bg-white transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-6 max-w-5xl mx-auto w-full">
        {/* Metric cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: <Eye className="h-4 w-4" />, label: "VUES TOTALES", value: totalViews },
            { icon: <Users className="h-4 w-4" />, label: "VISITEURS UNIQ.", value: uniqueVisitors },
            { icon: <Smartphone className="h-4 w-4" />, label: "TAUX MOBILE", value: `${mobileRate}%` },
            { icon: <Globe className="h-4 w-4" />, label: "PAYS TOP", value: topCountry },
          ].map(m => (
            <div key={m.label} className="rounded-2xl bg-white p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[#9E9A97]">{m.icon}</span>
                <p className="text-[10px] uppercase tracking-[0.1em] font-semibold text-[#9E9A97]">{m.label}</p>
              </div>
              <p className="text-3xl font-bold text-[#1A1A18] tracking-tight">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {sessions.length === 0 ? (
          <div className="text-center py-20">
            <BarChart3 className="h-[72px] w-[72px] mx-auto text-black/[0.1]" strokeWidth={1.5} />
            <p className="text-base font-semibold text-[#1A1A18] mt-4 mb-1">Aucune donnée</p>
            <p className="text-sm text-[#6B6967] mb-5 max-w-xs mx-auto">
              Partagez le lien public de votre brand book pour commencer à collecter des données.
            </p>
            <Button onClick={() => navigate(`/brand/${slug}`)} size="sm">
              Voir la page publique
            </Button>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex gap-1">
              {([
                { key: "chart" as Tab, icon: "📈", label: "Courbe de vues" },
                { key: "geo" as Tab, icon: "🌍", label: "Géographie" },
                { key: "sections" as Tab, icon: "📄", label: "Sections populaires" },
              ]).map(t => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`rounded-lg px-4 py-2 text-[12px] font-medium transition-colors ${
                    tab === t.key ? "bg-foreground text-background" : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* Chart tab */}
            {tab === "chart" && (
              <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-end gap-[4px]" style={{ height: 160 }}>
                  {chartData.map((d, i) => {
                    const h = d.count > 0 ? Math.max(4, (d.count / maxCount) * 160) : 0;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center justify-end group">
                        <div
                          className="w-full max-w-[24px] rounded-t bg-primary/70 hover:bg-primary transition-all duration-300 relative"
                          style={{ height: h }}
                        >
                          {d.count > 0 && (
                            <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                              {d.count}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Date labels */}
                <div className="flex gap-[4px] mt-2">
                  {chartData.map((d, i) => {
                    // Show every Nth label
                    const showLabel = period === "7d" || (period === "30d" && i % 5 === 0) || (period === "3m" && i % 15 === 0);
                    return (
                      <div key={i} className="flex-1 text-center">
                        {showLabel && (
                          <span className="text-[10px] text-muted-foreground" style={period !== "7d" ? { transform: "rotate(-45deg)", display: "inline-block" } : undefined}>
                            {new Date(d.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Geo tab */}
            {tab === "geo" && (
              <div className="space-y-2">
                {countryCounts.slice(0, 8).map(([country, count]) => {
                  const pct = Math.round((count / totalViews) * 100);
                  return (
                    <div key={country} className="flex items-center gap-3">
                      <span className="text-[16px] w-[24px]">{FLAG_MAP[country] || "🌍"}</span>
                      <span className="text-[13px] font-medium text-foreground w-[100px]">{country === "Inconnu" ? "Inconnu" : country}</span>
                      <div className="flex-1 h-[6px] rounded-full bg-secondary overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[12px] font-semibold text-foreground w-[40px] text-right">{count}</span>
                      <span className="text-[11px] text-muted-foreground w-[36px] text-right">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Sections tab */}
            {tab === "sections" && (
              <div className="space-y-3">
                <p className="text-[11px] text-muted-foreground italic">
                  Basé sur les sessions de plus de 5 secondes sur chaque section
                </p>
                {heatmapData.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-[14px] font-medium text-foreground mb-1">Données insuffisantes</p>
                    <p className="text-[12px] text-muted-foreground">Disponible après 10 visites</p>
                  </div>
                ) : (
                  heatmapData.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      <span className="text-[11px] font-bold text-muted-foreground w-[20px] text-right">#{item.rank}</span>
                      <span className="text-[12px] font-semibold text-foreground w-[180px] truncate">{item.title}</span>
                      <div className="flex-1 h-[6px] rounded-full bg-secondary overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${item.pct}%` }} />
                      </div>
                      <span className="text-[11px] text-muted-foreground w-[60px] text-right">{item.views} vues</span>
                      <span className="text-[10px] text-muted-foreground w-[50px] text-right">
                        {formatDuration(Math.round(item.duration / (item.views || 1)))}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );

  if (isStarter) {
    return (
      <PlanGate plan="Pro" onUpgrade={() => navigate("/pricing")}>
        {pageContent}
      </PlanGate>
    );
  }

  return pageContent;
};

export default BrandAnalyticsPage;
