import { readableOn } from "@/lib/color-utils";
import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUp, BookOpen } from "lucide-react";
import BrandMenu from "./BrandMenu";
import { BRAND_VIEWS, inView, viewPath, type BrandView } from "@/lib/brandViews";
import BrandCard from "./BrandCard";
import { sortBrands, type BrandSort, type ListPrefs } from "@/lib/brandList";
import { INDUSTRIES } from "@/data/industries";
import { licenceLabel, licenceState, shortDate, type Licence } from "@/lib/licence";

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

/** Ce que la grille ajoute à une marque : ses logos et les choix faits à la création. */
export interface CardInfo {
  logos?: { name: string; file_url: string | null; format: string }[];
  created?: { type?: unknown; template?: unknown };
}

interface Props {
  cards?: Record<string, CardInfo>;
  projects: ProjectRow[];
  loading?: boolean;
  totalSectionsByProject?: Record<string, { done: number; total: number }>;
  licences?: Record<string, Licence>;
  reviewing?: Set<string>;
  view?: BrandView;
  prefs?: ListPrefs;
  onSort?: (next: ListPrefs) => void;
}

const STATUS: Record<string, { label: string; className: string }> = {
  published: { label: "Publié", className: "bg-success-soft text-success" },
  archived: { label: "Archivé", className: "bg-line text-ink-soft" },
  draft: { label: "Brouillon", className: "border border-repere/40 bg-repere-soft text-repere-ink" },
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

/** Licence d'une marque publiée : ne parle que si l'agence doit agir. */
const renewal = (p: ProjectRow, licence?: Licence) => {
  const l = p.status === "published" ? licenceState(licence) : null;
  if (!l || l.state === "ok") return null;
  if (l.state === "cut") return { label: "Hors ligne", className: "bg-danger-soft text-danger", step: "Renouveler la licence" };
  const until = l.state === "grace" ? l.cutoff : l.end;
  return { label: l.state === "grace" ? "Échue" : "Publié", className: l.state === "grace" ? "bg-warning-soft text-warning" : STATUS.published.className, step: `Renouveler avant le ${shortDate(until)}` };
};

/** Ce qu'il reste à faire, déduit du statut et des sections validées. */
const nextStep = (status: string, done: number, total: number): string => {
  if (status === "archived") return "Restaurer";
  if (status === "published") return "Voir la marque";
  if (total === 0) return "Créer le plan";
  if (done === total) return "Publier";
  if (done === 0) return "Remplir les sections";
  return `Faire valider ${total - done} section${total - done > 1 ? "s" : ""}`;
};

const COLS = "grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-4 gap-y-3 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_150px_150px_90px_100px_190px_36px]";

/** Les colonnes triables ; `asc` : le premier clic trie en ordre croissant. */
const HEADERS: { sort: BrandSort; label: string; asc: boolean }[] = [
  { sort: "nom", label: "Marque", asc: true },
  { sort: "avancement", label: "Sections validées", asc: false },
  { sort: "statut", label: "Statut", asc: true },
  { sort: "recentes", label: "Modifié", asc: false },
  { sort: "etape", label: "Prochaine étape", asc: true },
];

/** Liste complète des marques, seul point d'accès à chaque brand book. */
const RecentProjectsTable = ({ cards, projects, loading, totalSectionsByProject = {}, licences = {}, reviewing = new Set(), view = "toutes", prefs = { sort: "recentes", layout: "liste" }, onSort }: Props) => {
  const navigate = useNavigate();
  const current = BRAND_VIEWS.find((v) => v.id === view)!;
  const label = (p: ProjectRow) => {
    const sec = totalSectionsByProject[p.id] ?? { done: 0, total: 0 };
    const due = renewal(p, licences[p.id]);
    return prefs.sort === "statut" ? (due ?? STATUS[p.status] ?? STATUS.draft).label : due?.step ?? nextStep(p.status, sec.done, sec.total);
  };
  const items = sortBrands(projects.filter((p) => inView(p, view, { reviewing, licences })), prefs.sort, totalSectionsByProject, prefs.reverse, label);

  if (loading) {
    return <div className="h-40 animate-pulse rounded-xl bg-white" aria-label="Chargement des marques" />;
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-card border border-line bg-white px-6 py-14 text-center">
        <BookOpen className="mb-4 h-8 w-8 text-brand-ink" strokeWidth={1.5} aria-hidden />
        <h2 className="text-lg font-bold text-ink">Créez votre première marque</h2>
        <p className="mb-6 mt-1 max-w-sm text-sm text-ink-soft">
          Un nom et un modèle suffisent pour commencer. Vous la ferez valider par votre client avant de la publier.
        </p>
        <button
          onClick={() => navigate("/brand/new")}
          className="btn-black"
        >
          Nouvelle marque
        </button>
      </div>
    );
  }

  /** Statut, adresse et prochaine étape : les mêmes en liste et en grille. */
  const describe = (p: ProjectRow) => {
    const sec = totalSectionsByProject[p.id] ?? { done: 0, total: 0 };
    const due = renewal(p, licences[p.id]);
    return {
      sec,
      status: due ?? STATUS[p.status] ?? STATUS.draft,
      step: due?.step ?? nextStep(p.status, sec.done, sec.total),
      to: `/brand/${p.slug}${p.status === "archived" ? "/settings?onglet=archiver" : due ? "?publier=1" : ""}`,
    };
  };

  if (items.length === 0) {
    return (
      <div className="rounded-card border border-line bg-white px-6 py-10 text-center">
        <p className="text-sm text-ink-soft">{current.empty}</p>
        {view !== "toutes" && <Link to={viewPath("toutes")} className="action-link mt-2">Voir toutes les marques</Link>}
      </div>
    );
  }

  if (prefs.layout === "grille") {
    return (
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => <BrandCard key={p.id} brand={p} info={cards?.[p.id]} {...describe(p)} licence={licenceLabel(licences[p.id])} edited={relTime(p.updated_at)} />)}
      </ul>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-line bg-white">
      <div className={`${COLS} hidden text-xs text-ink-faint lg:grid`}>
        {HEADERS.flatMap((h) => {
          const active = prefs.sort === h.sort;
          const ascending = h.asc !== Boolean(prefs.reverse);
          const Arrow = ascending ? ArrowUp : ArrowDown;
          const header = (
            <button
              key={h.sort}
              type="button"
              onClick={() => onSort?.({ ...prefs, sort: h.sort, reverse: active && !prefs.reverse })}
              aria-label={`Trier par ${h.label}${active ? `, ordre ${ascending ? "croissant" : "décroissant"}` : ""}`}
              aria-pressed={active}
              className={`flex min-h-11 items-center gap-1 text-left hover:text-ink ${active ? "font-semibold text-ink" : ""}`}
            >
              {h.label}
              {active && <Arrow size={12} className="shrink-0 text-repere" aria-hidden />}
            </button>
          );
          // « Licence » suit « Marque » ; elle ne se trie pas.
          return h.sort === "nom" ? [header, <span key="licence" className="flex min-h-11 items-center">Licence</span>] : [header];
        })}
        <span className="sr-only">Actions</span>
      </div>

      {items.map((p, i) => {
        const { sec, status, step, to } = describe(p);
        const sector = INDUSTRIES.find((x) => x.value === p.sector)?.label ?? p.sector;
        return (
          // Toute la ligne ouvre la marque ; le menu reste au-dessus du lien étendu.
          <div key={p.id} className={`${COLS} group relative border-line py-4 transition-colors hover:bg-page ${i === 0 ? "lg:border-t" : "border-t"}`}>
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                style={{ background: p.primary_color || "#1A1A18", color: readableOn(p.primary_color || "#1A1A18") }}
              >
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <Link
                  to={to}
                  className="block truncate text-sm font-medium text-ink after:absolute after:inset-0 after:content-['']"
                >
                  {p.name}
                </Link>
                {sector && <div className="truncate text-xs text-ink-soft">{sector}</div>}
              </div>
            </div>
            <div className={`order-5 col-span-3 text-xs lg:order-none lg:col-span-1 ${licenceLabel(licences[p.id]).className}`}>
              <span className="lg:hidden">Licence : </span>{licenceLabel(licences[p.id]).text}
            </div>
            <div className="order-3 flex items-center gap-2 lg:order-none">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-success" style={{ width: `${sec.total ? (sec.done / sec.total) * 100 : 0}%` }} />
              </div>
              <span className="text-xs tabular-nums text-ink-soft">{sec.done}/{sec.total}<span className="lg:hidden"> validées</span></span>
            </div>
            <div className="order-2 justify-self-end lg:order-none lg:justify-self-start">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status.className}`}>{status.label}</span>
            </div>
            <div className="hidden text-xs text-ink-soft lg:block">{relTime(p.updated_at)}</div>
            <div className="order-4 col-span-2 flex items-center gap-1.5 justify-self-end text-small font-semibold text-ink group-hover:underline lg:order-none lg:col-span-1 lg:justify-self-start">
              {step} <ArrowRight size={14} aria-hidden />
            </div>
            <div className="order-2 -mr-2 flex justify-self-end lg:order-none lg:mr-0"><BrandMenu brand={p} /></div>
          </div>
        );
      })}
    </div>
  );
};

export default RecentProjectsTable;
