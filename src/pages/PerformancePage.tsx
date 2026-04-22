import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";

const CHAPTER_COLORS = ["#FF6600", "#16a34a", "#2563eb", "#a855f7", "#dc2626"];

interface BB {
  id: string;
  name: string;
  slug: string;
  score: number;
  chapters_count: number;
  created_at: string;
}

interface ChapterRow {
  id: string;
  brand_book_id: string;
}

interface SectionRow {
  id: string;
  chapter_id: string;
  validation_status: string;
}

const scoreColor = (s: number) =>
  s >= 80 ? "#FF6600" : s >= 60 ? "#16a34a" : s >= 40 ? "#d97706" : "#f87171";

const PerformancePage = () => {
  usePageMeta({ title: "Performances", robots: "noindex, nofollow" });
  const navigate = useNavigate();
  const { workspace } = useUser();
  const [books, setBooks] = useState<BB[]>([]);
  const [chapters, setChapters] = useState<ChapterRow[]>([]);
  const [sections, setSections] = useState<SectionRow[]>([]);

  const load = useCallback(async () => {
    if (!workspace) return;
    const { data: bbs } = await supabase
      .from("brand_books")
      .select("id, name, slug, score, chapters_count, created_at")
      .eq("workspace_id", workspace.id)
      .order("score", { ascending: false });
    const list = (bbs ?? []) as BB[];
    setBooks(list);
    if (list.length === 0) return;
    const ids = list.map((b) => b.id);
    const { data: chs } = await supabase
      .from("chapters")
      .select("id, brand_book_id")
      .in("brand_book_id", ids);
    setChapters((chs ?? []) as ChapterRow[]);
    const chapterIds = (chs ?? []).map((c) => c.id);
    if (chapterIds.length) {
      const { data: secs } = await supabase
        .from("sections")
        .select("id, chapter_id, validation_status")
        .in("chapter_id", chapterIds);
      setSections((secs ?? []) as SectionRow[]);
    }
  }, [workspace]);

  useEffect(() => {
    load();
  }, [load]);

  const avg = books.length ? Math.round(books.reduce((s, b) => s + (b.score ?? 0), 0) / books.length) : 0;
  const best = books[0];
  const worst = books.length ? [...books].sort((a, b) => a.score - b.score)[0] : undefined;

  // Per brand_book: chapters with at least one section + approved sections count
  const detailMap = useMemo(() => {
    const chByBook = new Map<string, Set<string>>();
    chapters.forEach((c) => {
      if (!chByBook.has(c.brand_book_id)) chByBook.set(c.brand_book_id, new Set());
      chByBook.get(c.brand_book_id)!.add(c.id);
    });
    const filledByBook = new Map<string, Set<string>>();
    const approvedByBook = new Map<string, number>();
    const chapToBook = new Map<string, string>();
    chapters.forEach((c) => chapToBook.set(c.id, c.brand_book_id));
    sections.forEach((s) => {
      const bb = chapToBook.get(s.chapter_id);
      if (!bb) return;
      if (!filledByBook.has(bb)) filledByBook.set(bb, new Set());
      filledByBook.get(bb)!.add(s.chapter_id);
      if (s.validation_status === "approved") {
        approvedByBook.set(bb, (approvedByBook.get(bb) ?? 0) + 1);
      }
    });
    return { chByBook, filledByBook, approvedByBook };
  }, [chapters, sections]);

  // Approximate weekly score history: linear progression from 0 → current score over weeks since creation (capped 12)
  const chartData = useMemo(() => {
    const top = books.slice(0, 5);
    if (top.length === 0) return [];
    const weeks = 8;
    const out: any[] = [];
    for (let i = weeks - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i * 7);
      const point: any = {
        date: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
      };
      top.forEach((b) => {
        const ageWeeks = Math.max(
          1,
          (Date.now() - new Date(b.created_at).getTime()) / (7 * 86400000),
        );
        const elapsed = ageWeeks - i;
        const ratio = Math.max(0, Math.min(1, elapsed / ageWeeks));
        point[b.name] = Math.round((b.score ?? 0) * ratio);
      });
      out.push(point);
    }
    return out;
  }, [books]);

  const top5 = books.slice(0, 5);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1A1A18]">Performances</h1>
        <p className="text-sm text-[#9E9A97] mt-1">Évolution du Brand Score sur tous vos projets</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 stagger-grid">
        <div className="bg-white rounded-[20px] p-6">
          <div className="text-xs uppercase tracking-wide text-[#9E9A97] mb-2">Score moyen</div>
          <div className="text-5xl font-bold text-[#FF6600]">{avg}%</div>
          <div className="h-2.5 rounded-full bg-[rgba(0,0,0,0.06)] mt-4 overflow-hidden">
            <div className="h-full bg-[#FF6600] rounded-full transition-all" style={{ width: `${avg}%` }} />
          </div>
          <div className="text-xs text-[#9E9A97] mt-2">Sur {books.length} projet{books.length > 1 ? "s" : ""}</div>
        </div>

        <div className="bg-white rounded-[20px] p-6">
          <div className="text-xs uppercase tracking-wide text-[#9E9A97] mb-2">Meilleur projet</div>
          {best ? (
            <>
              <div className="text-lg font-bold text-[#1A1A18] truncate">{best.name}</div>
              <span
                className="inline-flex items-center text-xs font-semibold rounded-full px-2.5 py-1 mt-3 bg-[rgba(22,163,74,0.1)] text-[#16a34a]"
              >
                {best.score}% — top performer
              </span>
            </>
          ) : (
            <div className="text-sm text-[#9E9A97]">—</div>
          )}
        </div>

        <div className="bg-white rounded-[20px] p-6">
          <div className="text-xs uppercase tracking-wide text-[#9E9A97] mb-2">À améliorer</div>
          {worst ? (
            <>
              <div className="text-lg font-bold text-[#1A1A18] truncate">{worst.name}</div>
              <div className="flex items-center justify-between mt-3">
                <span className="inline-flex items-center text-xs font-semibold rounded-full px-2.5 py-1 bg-[rgba(217,119,6,0.1)] text-[#d97706]">
                  {worst.score}%
                </span>
                <button
                  onClick={() => navigate(`/brand/${worst.slug}`)}
                  className="text-xs text-[#FF6600] font-medium hover:underline inline-flex items-center gap-1"
                >
                  Voir <ArrowRight size={12} />
                </button>
              </div>
            </>
          ) : (
            <div className="text-sm text-[#9E9A97]">—</div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[20px] p-6 mb-4">
        <div className="mb-5">
          <h3 className="text-sm font-semibold text-[#1A1A18]">Évolution des scores</h3>
          <p className="text-xs text-[#9E9A97]">Progression hebdomadaire (top 5)</p>
        </div>
        <div className="h-[220px]">
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-full text-sm text-[#9E9A97]">
              Aucune donnée disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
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
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                {top5.map((b, i) => (
                  <Line
                    key={b.id}
                    type="monotone"
                    dataKey={b.name}
                    stroke={CHAPTER_COLORS[i % CHAPTER_COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[20px] p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-sm font-semibold text-[#1A1A18]">Détail par projet</h3>
          <span className="bg-[rgba(0,0,0,0.06)] text-[#6B6967] rounded-full text-[10px] font-semibold px-2 py-0.5">
            {books.length}
          </span>
        </div>

        <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-4 pb-3 border-b border-[rgba(0,0,0,0.06)] text-[10px] uppercase tracking-wide text-[#9E9A97] font-semibold">
          <div>Projet</div>
          <div>Score</div>
          <div>Chapitres</div>
          <div>Sections approuvées</div>
          <div></div>
        </div>

        {books.length === 0 && (
          <div className="py-12 text-center text-sm text-[#9E9A97]">Aucun brand book pour l'instant</div>
        )}

        {books.map((b) => {
          const filled = detailMap.filledByBook.get(b.id)?.size ?? 0;
          const total = b.chapters_count ?? detailMap.chByBook.get(b.id)?.size ?? 0;
          const approved = detailMap.approvedByBook.get(b.id) ?? 0;
          const color = scoreColor(b.score ?? 0);
          return (
            <div
              key={b.id}
              className="grid grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-4 items-center py-3 border-b border-[rgba(0,0,0,0.04)] last:border-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-8 h-8 rounded-lg flex-shrink-0 text-white text-xs font-bold flex items-center justify-center"
                  style={{ background: color }}
                >
                  {b.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-sm font-medium text-[#1A1A18] truncate">{b.name}</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative h-1.5 rounded-full bg-[rgba(0,0,0,0.06)] flex-1 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${b.score ?? 0}%`, background: color }}
                  />
                </div>
                <span className="text-sm font-bold" style={{ color }}>
                  {b.score ?? 0}%
                </span>
              </div>
              <div className="text-xs text-[#9E9A97]">{filled}/{total} remplis</div>
              <div className="text-xs text-[#9E9A97]">{approved} approuvées</div>
              <button
                onClick={() => navigate(`/brand/${b.slug}`)}
                className="text-xs text-[#FF6600] font-medium hover:underline"
              >
                Ouvrir
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PerformancePage;
