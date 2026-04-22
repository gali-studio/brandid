import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface ProjectRow {
  id: string;
  name: string;
  slug: string;
  primary_color: string;
  status: string;
  score: number;
  sector: string | null;
  chapters_count: number;
  updated_at: string;
}

interface Props {
  projects: ProjectRow[];
  totalSectionsByProject?: Record<string, { done: number; total: number }>;
}

const scoreColor = (s: number) => (s >= 75 ? "#16a34a" : s >= 50 ? "#FF6600" : s >= 25 ? "#d97706" : "#dc2626");

const relTime = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h}h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `il y a ${d}j`;
  return `il y a ${Math.floor(d / 30)}mo`;
};

const RecentProjectsTable = ({ projects, totalSectionsByProject = {} }: Props) => {
  const navigate = useNavigate();
  const items = projects.slice(0, 5);

  return (
    <div className="bg-white rounded-[20px] p-6">
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-[#1A1A18]">Brand Books</h3>
          <span className="bg-[rgba(0,0,0,0.06)] text-[#6B6967] rounded-full text-[10px] font-semibold px-2 py-0.5">
            {projects.length}
          </span>
        </div>
        <button onClick={() => navigate("/dashboard")} className="text-xs text-[#FF6600] font-medium hover:underline">
          Voir tous →
        </button>
      </div>

      <div className="w-full">
        <div className="grid grid-cols-[1fr_60px_70px_90px_70px_24px] gap-3 px-1 pb-2 text-[10px] uppercase tracking-wide text-[#9E9A97] font-semibold">
          <div>Projet</div>
          <div className="text-right">Score</div>
          <div className="text-right">Sections</div>
          <div className="text-center">Statut</div>
          <div className="text-right">MAJ</div>
          <div />
        </div>

        {items.length === 0 && (
          <div className="py-12 text-center text-sm text-[#9E9A97]">Aucun projet pour l'instant</div>
        )}

        {items.map((p) => {
          const sec = totalSectionsByProject[p.id] ?? { done: 0, total: 0 };
          const initial = p.name.charAt(0).toUpperCase();
          return (
            <div
              key={p.id}
              className="grid grid-cols-[1fr_60px_70px_90px_70px_24px] gap-3 items-center py-3 border-b border-[rgba(0,0,0,0.04)] last:border-0 cursor-pointer hover:bg-[#F5F4F2]/40 rounded-lg px-1 transition-colors"
              onClick={() => navigate(`/brand/${p.slug}`)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-8 h-8 rounded-lg flex-shrink-0 text-white text-xs font-bold flex items-center justify-center"
                  style={{ background: p.primary_color || "#FF6600" }}
                >
                  {initial}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#1A1A18] truncate">{p.name}</div>
                  <div className="text-xs text-[#9E9A97] truncate">{p.sector || "—"}</div>
                </div>
              </div>
              <div className="text-sm font-bold text-right" style={{ color: scoreColor(p.score) }}>
                {p.score}%
              </div>
              <div className="text-xs text-[#9E9A97] text-right">
                {sec.done}/{sec.total || p.chapters_count}
              </div>
              <div className="flex justify-center">
                {p.status === "published" ? (
                  <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-[rgba(22,163,74,0.1)] text-[#16a34a]">
                    Publié
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-[rgba(0,0,0,0.06)] text-[#9E9A97]">
                    Brouillon
                  </span>
                )}
              </div>
              <div className="text-xs text-[#9E9A97] text-right">{relTime(p.updated_at)}</div>
              <ArrowRight size={14} className="text-[#9E9A97]" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentProjectsTable;
