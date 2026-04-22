import { useCallback, useEffect, useMemo, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Eye, Users, Smartphone, Globe2, Download, BarChart2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import KpiCard from "@/components/dashboard/KpiCard";
import { EmptyState } from "@/components/ui/EmptyState";

type Period = 7 | 30 | 90;
const PERIODS: { label: string; value: Period }[] = [
  { label: "7j", value: 7 },
  { label: "30j", value: 30 },
  { label: "3m", value: 90 },
];

interface Session {
  id: string;
  brand_book_id: string;
  visitor_name: string | null;
  device: string | null;
  country: string | null;
  created_at: string;
}

interface ChangelogEntry {
  id: string;
  action: string;
  entity_label: string | null;
  brand_book_id: string;
  created_at: string;
}

const FLAG: Record<string, string> = {
  FR: "🇫🇷", BE: "🇧🇪", CH: "🇨🇭", CA: "🇨🇦", US: "🇺🇸", GB: "🇬🇧", DE: "🇩🇪", ES: "🇪🇸",
  IT: "🇮🇹", NL: "🇳🇱", PT: "🇵🇹", MA: "🇲🇦", SN: "🇸🇳", CI: "🇨🇮", TN: "🇹🇳",
};
const COUNTRY_NAME: Record<string, string> = {
  FR: "France", BE: "Belgique", CH: "Suisse", CA: "Canada", US: "États-Unis", GB: "Royaume-Uni",
  DE: "Allemagne", ES: "Espagne", IT: "Italie", NL: "Pays-Bas", PT: "Portugal", MA: "Maroc",
  SN: "Sénégal", CI: "Côte d'Ivoire", TN: "Tunisie",
};

const relTime = (iso: string) => {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `il y a ${Math.max(1, m)}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h}h`;
  return `il y a ${Math.floor(h / 24)}j`;
};

const PAGE_SIZE = 10;

const WorkspaceAnalyticsPage = () => {
  usePageMeta({ title: "Analytics", robots: "noindex, nofollow" });
  const { workspace } = useUser();
  const [period, setPeriod] = useState<Period>(30);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [validations, setValidations] = useState<ChangelogEntry[]>([]);
  const [bbMap, setBbMap] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    if (!workspace) return;
    const { data: bbs } = await supabase
      .from("brand_books")
      .select("id, name")
      .eq("workspace_id", workspace.id);
    const ids = (bbs ?? []).map((b) => b.id);
    setBbMap(Object.fromEntries((bbs ?? []).map((b) => [b.id, b.name])));
    if (ids.length === 0) {
      setSessions([]);
      setValidations([]);
      return;
    }
    const since = new Date(Date.now() - period * 86400000).toISOString();
    const [{ data: ses }, { data: vals }] = await Promise.all([
      supabase
        .from("access_sessions")
        .select("id, brand_book_id, visitor_name, device, country, created_at")
        .in("brand_book_id", ids)
        .gte("created_at", since)
        .order("created_at", { ascending: false }),
      supabase
        .from("brand_book_changelog")
        .select("id, action, entity_label, brand_book_id, created_at")
        .in("brand_book_id", ids)
        .in("action", ["validated", "approved", "rejected", "review"])
        .order("created_at", { ascending: false })
        .limit(200),
    ]);
    setSessions(ses ?? []);
    setValidations(vals ?? []);
    setPage(1);
  }, [workspace, period]);

  useEffect(() => {
    load();
  }, [load]);

  const totalViews = sessions.length;
  const uniqueVisitors = new Set(sessions.map((s) => s.visitor_name ?? s.id)).size;
  const mobileRate = sessions.length
    ? Math.round((sessions.filter((s) => (s.device ?? "").toLowerCase() === "mobile").length / sessions.length) * 100)
    : 0;

  const topCountry = useMemo(() => {
    const counts: Record<string, number> = {};
    sessions.forEach((s) => {
      if (s.country) counts[s.country] = (counts[s.country] ?? 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0] ? COUNTRY_NAME[sorted[0][0]] ?? sorted[0][0] : "—";
  }, [sessions]);

  const chartData = useMemo(() => {
    const buckets = new Map<string, { date: string; views: number }>();
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    for (let i = period - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      buckets.set(d.toISOString().slice(0, 10), {
        date: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
        views: 0,
      });
    }
    sessions.forEach((s) => {
      const k = new Date(s.created_at).toISOString().slice(0, 10);
      const b = buckets.get(k);
      if (b) b.views += 1;
    });
    return Array.from(buckets.values());
  }, [sessions, period]);

  const topProjects = useMemo(() => {
    const counts: Record<string, number> = {};
    sessions.forEach((s) => {
      counts[s.brand_book_id] = (counts[s.brand_book_id] ?? 0) + 1;
    });
    const arr = Object.entries(counts)
      .map(([id, views]) => ({ id, views, name: bbMap[id] ?? "—" }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
    return { items: arr, max: arr[0]?.views ?? 1 };
  }, [sessions, bbMap]);

  const topCountries = useMemo(() => {
    const counts: Record<string, number> = {};
    let withC = 0;
    sessions.forEach((s) => {
      if (s.country) {
        counts[s.country] = (counts[s.country] ?? 0) + 1;
        withC += 1;
      }
    });
    const arr = Object.entries(counts)
      .map(([code, count]) => ({ code, count, pct: withC ? (count / withC) * 100 : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
    return { items: arr, max: arr[0]?.count ?? 1, hasData: withC > 0 };
  }, [sessions]);

  const totalVal = validations.length;
  const pageItems = validations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(totalVal / PAGE_SIZE));

  const exportCSV = () => {
    const header = ["date", "brand_book", "visitor", "device", "country"];
    const rows = sessions.map((s) => [
      new Date(s.created_at).toISOString(),
      bbMap[s.brand_book_id] ?? s.brand_book_id,
      s.visitor_name ?? "",
      s.device ?? "",
      s.country ?? "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-${period}j-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex justify-between items-start mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A18]">Analytics</h1>
          <p className="text-sm text-[#9E9A97] mt-1">Suivi des visites et validations client</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white rounded-full p-1 flex gap-0.5 border border-[rgba(0,0,0,0.06)]">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`text-sm rounded-full px-4 py-1.5 transition-colors ${
                  period === p.value ? "bg-[#1A1A18] text-white" : "text-[#9E9A97] hover:text-[#1A1A18]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 bg-white border border-[rgba(0,0,0,0.08)] rounded-full px-4 py-2 text-sm text-[#6B6967] hover:bg-[rgba(0,0,0,0.02)] transition-colors"
          >
            <Download size={16} />
            CSV
          </button>
        </div>
      </div>

      {totalViews === 0 ? (
        <div className="bg-white rounded-[20px]">
          <EmptyState
            icon={BarChart2}
            title="Aucune donnée disponible"
            description="Partagez le lien de votre brand book pour commencer à collecter des statistiques."
          />
        </div>
      ) : (
      <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 stagger-grid">
        <KpiCard label="Vues totales" value={totalViews} icon={Eye} trend={null} />
        <KpiCard label="Visiteurs uniq." value={uniqueVisitors} icon={Users} trend={null} />
        <KpiCard label="Taux mobile" value={`${mobileRate}%`} icon={Smartphone} trend={null} />
        <KpiCard label="Pays top" value={topCountry} icon={Globe2} trend={null} />
      </div>

      <div className="bg-white rounded-[20px] p-6 mb-4">
        <div className="mb-5">
          <h3 className="text-sm font-semibold text-[#1A1A18]">Vues au fil du temps</h3>
          <p className="text-xs text-[#9E9A97]">Trafic mensuel</p>
        </div>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6600" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#FF6600" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9E9A97" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9E9A97" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "white",
                  border: "0.5px solid rgba(0,0,0,0.08)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Area type="monotone" dataKey="views" stroke="#FF6600" strokeWidth={2} fill="url(#colorViews)" name="Vues" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="text-sm font-semibold text-[#1A1A18] mb-5">Top Brand Books</h3>
          {topProjects.items.length === 0 && (
            <div className="text-xs text-[#9E9A97] text-center py-8">Aucune visite sur cette période</div>
          )}
          {topProjects.items.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 py-2.5 border-b border-[rgba(0,0,0,0.04)] last:border-0">
              <div className="text-xs font-bold text-[#9E9A97] w-4">{String(i + 1).padStart(2, "0")}</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-[#1A1A18] truncate">{p.name}</div>
              </div>
              <div className="text-sm font-semibold text-[#1A1A18]">{p.views}</div>
              <div className="relative h-1.5 rounded-full bg-[rgba(0,0,0,0.06)] w-24 overflow-hidden">
                <div className="h-full bg-[#FF6600] rounded-full" style={{ width: `${(p.views / topProjects.max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[20px] p-6">
          <h3 className="text-sm font-semibold text-[#1A1A18] mb-5">Pays visiteurs</h3>
          {!topCountries.hasData ? (
            <div className="text-xs text-[#9E9A97] text-center py-8">
              Données de géolocalisation bientôt disponibles
            </div>
          ) : (
            topCountries.items.map((c) => (
              <div key={c.code} className="flex items-center gap-3 py-2.5">
                <span className="text-base">{FLAG[c.code] ?? "🌍"}</span>
                <div className="text-sm text-[#1A1A18] flex-1">{COUNTRY_NAME[c.code] ?? c.code}</div>
                <div className="text-xs text-[#9E9A97]">
                  {c.count} · {c.pct.toFixed(0)}%
                </div>
                <div className="relative h-1.5 rounded-full bg-[rgba(0,0,0,0.06)] w-24 overflow-hidden">
                  <div className="h-full bg-[#FF6600] rounded-full" style={{ width: `${(c.count / topCountries.max) * 100}%` }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white rounded-[20px] p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-sm font-semibold text-[#1A1A18]">Validations récentes</h3>
          <span className="bg-[rgba(0,0,0,0.06)] text-[#6B6967] rounded-full text-[10px] font-semibold px-2 py-0.5">
            {totalVal}
          </span>
        </div>

        <div className="w-full text-sm">
          <div className="grid grid-cols-[2fr_2fr_1fr_1fr] gap-4 pb-3 border-b border-[rgba(0,0,0,0.06)] text-[10px] uppercase tracking-wide text-[#9E9A97] font-semibold">
            <div>Section</div>
            <div>Brand Book</div>
            <div>Statut</div>
            <div className="text-right">Date</div>
          </div>

          {pageItems.length === 0 && (
            <div className="py-12 text-center text-sm text-[#9E9A97]">Aucune validation pour l'instant</div>
          )}

          {pageItems.map((v) => {
            const statusKey = v.action === "validated" ? "approved" : v.action;
            return (
              <div
                key={v.id}
                className="grid grid-cols-[2fr_2fr_1fr_1fr] gap-4 items-center py-3 border-b border-[rgba(0,0,0,0.04)] last:border-0"
              >
                <div className="text-sm text-[#1A1A18] truncate">{v.entity_label ?? "—"}</div>
                <div className="text-xs text-[#9E9A97] truncate">{bbMap[v.brand_book_id] ?? "—"}</div>
                <div>
                  {statusKey === "approved" && (
                    <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-[rgba(22,163,74,0.1)] text-[#16a34a]">
                      Approuvé
                    </span>
                  )}
                  {statusKey === "rejected" && (
                    <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-[rgba(239,68,68,0.1)] text-[#dc2626]">
                      À revoir
                    </span>
                  )}
                  {statusKey === "review" && (
                    <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-[rgba(0,0,0,0.06)] text-[#9E9A97]">
                      En revue
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#9E9A97] text-right">{relTime(v.created_at)}</div>
              </div>
            );
          })}
        </div>

        {totalVal > PAGE_SIZE && (
          <div className="flex justify-between items-center mt-5">
            <span className="text-xs text-[#9E9A97]">
              Affichage {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalVal)} sur {totalVal}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-full border border-[rgba(0,0,0,0.08)] text-sm px-4 py-1.5 text-[#6B6967] hover:bg-[rgba(0,0,0,0.02)] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Préc.
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-full border border-[rgba(0,0,0,0.08)] text-sm px-4 py-1.5 text-[#6B6967] hover:bg-[rgba(0,0,0,0.02)] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Suiv.
              </button>
            </div>
          </div>
        )}
      </div>
      </>
      )}
    </div>
  );
};

export default WorkspaceAnalyticsPage;
