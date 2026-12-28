import { supabase } from "@/integrations/supabase/client";
import { buildZip, uniqueEntryName, type ZipEntry } from "@/lib/zip";
import { track } from "@/lib/analytics";

export interface BrandPackResult {
  added: number;
  failed: number;
}

/**
 * Télécharge tous les assets d'un brand book dans une archive ZIP.
 * Réservé au créateur : la lecture de la table assets est limitée au propriétaire (RLS).
 */
export async function downloadBrandPack(brandBookId: string, brandName: string): Promise<BrandPackResult> {
  const { data, error } = await supabase
    .from("assets")
    .select("name, format, file_url")
    .eq("brand_book_id", brandBookId);
  if (error) throw error;

  const rows = (data ?? []).filter((a) => !!a.file_url);
  if (rows.length === 0) return { added: 0, failed: 0 };

  const used = new Set<string>();
  const entries: ZipEntry[] = [];
  let failed = 0;

  for (const asset of rows) {
    try {
      const res = await fetch(asset.file_url as string);
      if (!res.ok) throw new Error(String(res.status));
      const bytes = new Uint8Array(await res.arrayBuffer());
      const ext = asset.format ? `.${asset.format.toLowerCase()}` : "";
      const base = asset.name?.toLowerCase().endsWith(ext) ? asset.name : `${asset.name}${ext}`;
      entries.push({ name: uniqueEntryName(base, used), data: bytes });
    } catch {
      failed++;
    }
  }

  if (entries.length > 0) {
    track("brand_pack_downloaded", { files: entries.length });
    const blob = new Blob([buildZip(entries)], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(brandName || "brand-book").replace(/[\\/:*?"<>|]+/g, "-")} - fichiers.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { added: entries.length, failed };
}
