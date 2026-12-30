/** Télécharge un fichier de la marque sous son vrai nom. Échoue si le fichier est absent ou illisible. */
export async function downloadAsset(asset: { name: string; format: string; file_url: string | null }): Promise<void> {
  if (!asset.file_url) throw new Error("Fichier absent");
  const res = await fetch(asset.file_url);
  if (!res.ok) throw new Error(String(res.status));
  const url = URL.createObjectURL(await res.blob());
  const ext = `.${asset.format.toLowerCase()}`;
  const link = document.createElement("a");
  link.href = url;
  link.download = asset.name.toLowerCase().endsWith(ext) ? asset.name : `${asset.name}${ext}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Télécharge un contenu fabriqué dans le navigateur. */
export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
