import { licenceState, renewHref, shortDate, type Licence } from "@/lib/licence";

export interface TodoBrand {
  id: string;
  name: string;
  slug: string;
  primary_color: string;
  status: string;
}

export interface TodoContext {
  /** Sections par marque : total, validées, à modifier à la demande du client. */
  sections: Record<string, { done: number; total: number; rejected?: number }>;
  comments: Record<string, number>;
  reviewing: Set<string>;
  licences: Record<string, Licence>;
}

export interface Todo {
  key: string;
  brand: TodoBrand;
  label: string;
  href: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

/** Ce qui attend une action, le plus urgent d'abord : demandes du client, échéances, puis travail en cours. */
export function todoList(brands: TodoBrand[], ctx: TodoContext, now = Date.now()): Todo[] {
  const ranked: (Todo & { rank: number })[] = [];
  for (const brand of brands) {
    if (brand.status === "archived") continue;
    const add = (rank: number, kind: string, label: string, href: string) =>
      ranked.push({ rank, key: `${brand.id}-${kind}`, brand, label, href });
    const editor = `/brand/${brand.slug}`;
    const s = ctx.sections[brand.id];
    const rejected = s?.rejected ?? 0;

    if (rejected) add(0, "modifier", `${plural(rejected, "section", "sections")} à modifier`, editor);
    const comments = ctx.comments[brand.id] ?? 0;
    if (comments) add(1, "commentaires", `${plural(comments, "commentaire", "commentaires")} à traiter`, `${editor}?commentaires=1`);

    const licence = brand.status === "published" ? licenceState(ctx.licences[brand.id], now) : null;
    if (licence && licence.state !== "ok") {
      const label =
        licence.state === "soon" ? `Licence à renouveler avant le ${shortDate(licence.end)}`
          : licence.state === "grace" ? `Licence échue : lien coupé le ${shortDate(licence.cutoff)}`
            : "Licence échue : lien public coupé";
      add(2, "licence", label, renewHref(brand));
    }

    const waiting = ctx.reviewing.has(brand.id);
    if (waiting) add(3, "revue", "Réponse du client attendue", `${editor}?revue=1`);

    const pending = s ? s.total - s.done - rejected : 0;
    if (pending > 0 && !waiting) add(4, "valider", `${plural(pending, "section", "sections")} à valider`, editor);
  }
  return ranked.sort((a, b) => a.rank - b.rank).map(({ rank: _rank, ...todo }) => todo);
}
