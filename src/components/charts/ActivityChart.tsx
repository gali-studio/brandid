import { useEffect, useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";

type Period = 7 | 30 | 90;

interface Props {
  workspaceId: string | null | undefined;
}

interface Point {
  date: string;
  blocks: number;
  validations: number;
}

const PERIODS: { label: string; value: Period }[] = [
  { label: "7j", value: 7 },
  { label: "30j", value: 30 },
  { label: "90j", value: 90 },
];

const ActivityChart = ({ workspaceId }: Props) => {
  const [period, setPeriod] = useState<Period>(30);
  const [rows, setRows] = useState<{ created_at: string; action: string; metadata: any }[]>([]);

  useEffect(() => {
    if (!workspaceId) return;
    const since = new Date(Date.now() - period * 24 * 60 * 60 * 1000).toISOString();
    let cancelled = false;
    (async () => {
      const { data: bbs } = await supabase
        .from("brand_books")
        .select("id")
        .eq("workspace_id", workspaceId);
      const ids = (bbs ?? []).map((b) => b.id);
      if (ids.length === 0) {
        if (!cancelled) setRows([]);
        return;
      }
      const { data } = await supabase
        .from("brand_book_changelog")
        .select("created_at, action, metadata")
        .in("brand_book_id", ids)
        .gte("created_at", since)
        .order("created_at", { ascending: true });
      if (!cancelled) setRows(data ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaceId, period]);

  const chartData = useMemo<Point[]>(() => {
    const days = period;
    const buckets = new Map<string, Point>();
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      buckets.set(key, {
        date: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
        blocks: 0,
        validations: 0,
      });
    }
    for (const r of rows) {
      const key = new Date(r.created_at).toISOString().slice(0, 10);
      const b = buckets.get(key);
      if (!b) continue;
      if (r.action === "status_changed") {
        if (r.metadata?.to === "approved") b.validations += 1;
      } else if (r.action === "create") b.blocks += 1;
    }
    return Array.from(buckets.values());
  }, [rows, period]);

  return (
    <div className="rounded-card border border-line bg-white p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-sm font-semibold text-ink">Activité</h3>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[hsl(var(--ink))]" aria-hidden /> Contenus ajoutés</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-success" aria-hidden /> Sections validées</span>
          </p>
        </div>
        <div className="flex bg-inset rounded-full p-1 gap-0.5">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`text-xs px-3 py-1 rounded-full transition-all ${
                period === p.value
                  ? "bg-white text-ink font-medium"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} barGap={1} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#6B6967" }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6B6967" }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: "hsl(var(--inset))" }}
              contentStyle={{
                background: "white",
                border: "0.5px solid rgba(0,0,0,0.08)",
                borderRadius: "12px",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="blocks" fill="hsl(var(--ink))" radius={[2, 2, 0, 0]} maxBarSize={10} name="Contenus ajoutés" />
            <Bar dataKey="validations" fill="hsl(var(--success))" radius={[2, 2, 0, 0]} maxBarSize={10} name="Sections validées" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ActivityChart;
