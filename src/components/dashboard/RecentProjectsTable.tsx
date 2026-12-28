import { readableOn } from "@/lib/color-utils";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { INDUSTRIES } from "@/data/industries";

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
  loading?: boolean;
  totalSectionsByProject?: Record<string, { done: number; total: number }>;
}

const STATUS: Record<string, { label: string; className: string }> = {
  published: { label: "Publié", className: "bg-success-soft text-[#15803d]" },
  archived: { label: "Archivé", className: "bg-line text-ink-soft" },
  draft: { label: "Brouillon", className: "bg-line text-ink-soft" },
};

const relTime = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `il y a ${d} j`;
  return `il y a ${Math.floor(d / 30)} mois`;
};

const COLS = "grid grid-cols-[1fr_24px] sm:grid-cols-[1fr_140px_90px_90px_24px] items-center gap-3";

/** Liste complète des marques, seul point d'accès à chaque brand book. */
const RecentProjectsTable = ({ projects, loading, totalSectionsByProject = {} }: Props) => {
  const navigate = useNavigate();
  const [showArchived, setShowArchived] = useState(false);
  const archived = projects.filter((p) => p.status === "archived");
  const items = showArchived ? archived : projects.filter((p) => p.status !== "archived");

  if (loading) {
    return <div className="h-40 animate-pulse rounded-xl bg-white" aria-label="Chargement des marques" />;
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl bg-white px-6 py-14 text-center">
        <BookOpen className="mb-4 h-8 w-8 text-brand-ink" strokeWidth={1.5} aria-hidden />
        <h2 className="text-lg font-bold text-ink">Créez votre première marque</h2>
        <p className="mb-6 mt-1 max-w-sm text-sm text-ink-soft">
          Un nom et un modèle suffisent pour commencer. Vous la ferez valider par votre client avant de la publier.
        </p>
        <button
          onClick={() => navigate("/brand/new")}
          className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-hover"
        >
          Nouvelle marque
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">
          {showArchived ? "Archives" : "Toutes les marques"} ({items.length})
        </h2>
        {(archived.length > 0 || showArchived) && (
          <button onClick={() => setShowArchived((v) => !v)} className="text-xs font-medium text-brand-ink hover:underline">
            {showArchived ? "Revenir aux marques" : `Voir les archives (${archived.length})`}
          </button>
        )}
      </div>

      <div className={`${COLS} px-2 pb-2 text-xs font-medium text-ink-soft`}>
        <div>Marque</div>
        <div className="hidden sm:block">Sections validées</div>
        <div className="hidden sm:block">Statut</div>
        <div className="hidden text-right sm:block">Modifié</div>
        <div />
      </div>

      {items.length === 0 && (
        <p className="py-8 text-center text-sm text-ink-soft">
          {showArchived ? "Aucune marque archivée." : "Toutes vos marques sont archivées."}
        </p>
      )}

      {items.map((p) => {
        const sec = totalSectionsByProject[p.id] ?? { done: 0, total: 0 };
        const status = STATUS[p.status] ?? STATUS.draft;
        const sector = INDUSTRIES.find((x) => x.value === p.sector)?.label ?? p.sector;
        return (
          <Link
            key={p.id}
            to={`/brand/${p.slug}${p.status === "archived" ? "/settings" : ""}`}
            className={`${COLS} rounded-xl px-2 py-3 transition-colors hover:bg-inset`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                style={{ background: p.primary_color || "#FF5E1F", color: readableOn(p.primary_color || "#FF5E1F") }}
              >
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-ink">{p.name}</div>
                {sector && <div className="truncate text-xs text-ink-soft">{sector}</div>}
              </div>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-black/[0.08]">
                <div className="h-full rounded-full bg-brand" style={{ width: `${sec.total ? (sec.done / sec.total) * 100 : 0}%` }} />
              </div>
              <span className="text-xs text-ink-soft">{sec.done}/{sec.total}</span>
            </div>
            <div className="hidden sm:block">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status.className}`}>{status.label}</span>
            </div>
            <div className="hidden text-right text-xs text-ink-soft sm:block">{relTime(p.updated_at)}</div>
            <ArrowRight size={14} className="text-ink-faint" aria-hidden />
          </Link>
        );
      })}
    </div>
  );
};

export default RecentProjectsTable;
