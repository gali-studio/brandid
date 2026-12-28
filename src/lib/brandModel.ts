import { BRAND_TYPES, CHAPTERS, type BrandTypeId } from "@/data/brandModel";
import { TEMPLATES } from "@/data/templates";

/** Plan retenu : titre du chapitre, puis titres des sections, dans l'ordre du catalogue. */
export type Plan = Record<string, string[]>;

/** Nombre de chapitres métier ajoutés à chaque modèle. Minimal reste minimal. */
const EXTRA: Record<string, number> = { minimal: 1, startup: 2, essential: 3, complete: 99 };
/** Chapitres ajoutés au modèle Complet, quel que soit le métier. */
const COMPLETE = ["Gouvernance", "Ressources et contact"];

export function defaultSections(chapter: string, type: BrandTypeId | null): string[] {
  const wanted = BRAND_TYPES.find((t) => t.id === type)?.sections ?? [];
  return CHAPTERS.find((c) => c.title === chapter)?.sections.filter((x) => !x.optional || wanted.includes(x.title)).map((x) => x.title) ?? [];
}

/** Plan proposé pour un modèle et un type de marque. Sans type, c'est le modèle seul. */
export function composePlan(templateId: string, type: BrandTypeId | null): Plan {
  const template = TEMPLATES.find((t) => t.id === templateId);
  if (!template) return {};
  const kind = BRAND_TYPES.find((t) => t.id === type);
  const titles = new Set(template.chapters.filter((c) => !kind?.skip?.includes(c)));
  kind?.chapters.slice(0, EXTRA[templateId] ?? 0).forEach((c) => titles.add(c));
  if (kind && templateId === "complete") COMPLETE.forEach((c) => titles.add(c));
  // Minimal garde ses sections de base : les facultatives restent à cocher.
  return Object.fromEntries(CHAPTERS.filter((c) => titles.has(c.title)).map((c) => [c.title, defaultSections(c.title, templateId === "minimal" ? null : type)]));
}

export function toggleChapter(plan: Plan, chapter: string, type: BrandTypeId | null): Plan {
  const next = { ...plan };
  if (next[chapter]) delete next[chapter];
  else next[chapter] = defaultSections(chapter, type).length ? defaultSections(chapter, type) : ["Introduction"];
  return next;
}

/** Une section décochée ; un chapitre sans section disparaît du plan. */
export function toggleSection(plan: Plan, chapter: string, section: string): Plan {
  const current = plan[chapter] ?? [];
  const wanted = current.includes(section) ? current.filter((x) => x !== section) : [...current, section];
  const next = { ...plan };
  if (wanted.length === 0) delete next[chapter];
  else {
    const order = CHAPTERS.find((c) => c.title === chapter)?.sections.map((x) => x.title) ?? wanted;
    next[chapter] = order.filter((x) => wanted.includes(x));
  }
  return next;
}

/** Chapitres du catalogue dans leur ordre, puis ceux que l'agence a nommés. */
export function orderedPlan(plan: Plan): { title: string; sections: string[] }[] {
  const known = CHAPTERS.map((c) => c.title);
  const titles = [...known.filter((t) => plan[t]), ...Object.keys(plan).filter((t) => !known.includes(t))];
  return titles.map((title) => ({ title, sections: plan[title] }));
}

export const planSize = (plan: Plan) => ({ chapters: Object.keys(plan).length, sections: Object.values(plan).flat().length });
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;
export const planLabel = (plan: Plan) => { const n = planSize(plan); return `${plural(n.chapters, "chapitre")} · ${plural(n.sections, "section")}`; };
