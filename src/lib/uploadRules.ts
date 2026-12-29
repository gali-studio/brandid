/** Limites d'envoi. 50 Mo : plafond par fichier de l'offre gratuite Supabase. */
export const MAX_UPLOAD_MB = 50;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

/** Formats de la page « Fichiers », tels qu'ils sont annoncés à l'écran. */
export const ASSET_ACCEPT: Record<string, string[]> = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/gif": [".gif"],
  "image/svg+xml": [".svg"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
};
export const ASSET_FORMATS = "PNG, JPG, GIF, SVG, WebP ou PDF";

/** La raison d'un refus, en français, d'après le code de react-dropzone. */
export function rejectionMessage(fileName: string, code: string): string {
  if (code === "file-too-large") return `${fileName} : fichier trop lourd (${MAX_UPLOAD_MB} Mo maximum)`;
  if (code === "file-invalid-type") return `${fileName} : format non accepté (${ASSET_FORMATS})`;
  return `${fileName} : envoi impossible`;
}

/** Chemin, dans le bucket « assets », d'un fichier désigné par son adresse publique. */
export function assetStoragePath(fileUrl: string | null): string | null {
  const path = fileUrl?.split("/storage/v1/object/public/assets/")[1]?.split("?")[0];
  return path ? decodeURIComponent(path) : null;
}
