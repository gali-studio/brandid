/**
 * Fichiers d'un brand book publié, rassemblés pour le chapitre « Téléchargements » et la numérotation des chapitres.
 * Tout vient des blocs déjà visibles du lecteur : aucune lecture supplémentaire en base.
 */
import { canDownload, type TypographyContent } from "@/lib/typography";
import { buildZip, uniqueEntryName, type ZipEntry } from "@/lib/zip";
import { downloadBlob } from "@/lib/downloadAsset";
import type { Chapter } from "@/components/viewer/ReadOnlyBlock";

export interface BrandFile { group: string; name: string; url: string }

const GROUPS = ["Logos et images", "Polices", "Icônes", "Illustrations", "Documents"];

const extensionOf = (url: string) => url.split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i)?.[1].toLowerCase() ?? "";

const withExtension = (name: string, url: string) => {
  const ext = extensionOf(url);
  return !ext || name.toLowerCase().endsWith(`.${ext}`) ? name : `${name}.${ext}`;
};

export function collectFiles(chapters: Chapter[]): BrandFile[] {
  const seen = new Set<string>();
  const out: BrandFile[] = [];
  const add = (group: string, name: string | undefined, url: unknown) => {
    if (typeof url !== "string" || !/^https?:/i.test(url) || seen.has(url)) return;
    seen.add(url);
    out.push({ group, name: withExtension(name?.trim() || "fichier", url), url });
  };
  for (const block of chapters.flatMap((c) => c.sections).flatMap((s) => s.blocks)) {
    const c = block.content ?? {};
    if (c.isExample) continue;
    if (block.block_type === "image") add(GROUPS[0], c.fileName || c.caption || "image", c.url);
    if (block.block_type === "typography" && canDownload(c)) {
      for (const f of c.files ?? []) add(GROUPS[1], f.name, f.url);
      if (c.files?.length) add(GROUPS[1], `Licence ${c.family ?? ""}`, c.licenseUrl);
    }
    if (block.block_type === "icon_library") for (const i of c.icons ?? []) add(GROUPS[2], i.name, i.url);
    if (block.block_type === "illustrations") for (const i of c.items ?? []) add(GROUPS[3], i.name, i.url);
    if (block.block_type === "file") add(GROUPS[4], c.fileName, c.url);
  }
  return out.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
}

/** Toutes les polices de la marque, une fois chacune : leur aperçu est montré quelle que soit la licence. */
export function collectFonts(chapters: Chapter[]): TypographyContent[] {
  const byFamily = new Map<string, TypographyContent>();
  for (const block of chapters.flatMap((c) => c.sections).flatMap((s) => s.blocks)) {
    const c = (block.content ?? {}) as TypographyContent & { isExample?: boolean };
    if (block.block_type !== "typography" || c.isExample || !c.family) continue;
    if (!byFamily.has(c.family) || c.files?.length) byFamily.set(c.family, c);
  }
  return [...byFamily.values()];
}

/** Ajoute le chapitre « Téléchargements » à la fin, s'il y a au moins un fichier ou une police. */
export function withDownloads(chapters: Chapter[], brandName: string): Chapter[] {
  const files = collectFiles(chapters);
  const fonts = collectFonts(chapters);
  if (files.length === 0 && fonts.length === 0) return chapters;
  const block = { id: "downloads", section_id: "downloads", block_type: "downloads", position: 0, content: { brandName, files, fonts } };
  const section = { id: "downloads", title: "Polices et fichiers", content_type: "blocks", content_json: {}, sort_order: 0, validation_status: "approved", blocks: [block] };
  return [...chapters, { id: "downloads", title: "Téléchargements", sort_order: Number.MAX_SAFE_INTEGER, sections: [section] }];
}

export const chapterNumber = (index: number) => String(index + 1).padStart(2, "0");

export const numberChapters = <T extends { title: string }>(chapters: T[]): T[] =>
  chapters.map((c, i) => ({ ...c, title: `${chapterNumber(i)} · ${c.title}` }));

/** Réunit les fichiers dans un ZIP, un dossier par famille. Renvoie le nombre de fichiers illisibles. */
export async function downloadFiles(files: BrandFile[], zipName: string): Promise<number> {
  const used = new Set<string>();
  const entries: ZipEntry[] = [];
  for (const file of files) {
    try {
      const res = await fetch(file.url);
      if (!res.ok) throw new Error(String(res.status));
      const name = uniqueEntryName(file.name, used);
      entries.push({ name: `${file.group}/${name}`, data: new Uint8Array(await res.arrayBuffer()) });
    } catch {
      /* compté ci-dessous */
    }
  }
  if (entries.length) downloadBlob(new Blob([buildZip(entries)], { type: "application/zip" }), `${zipName.replace(/[\\/:*?"<>|]+/g, "-")}.zip`);
  return files.length - entries.length;
}
