/** Empreinte courte du contenu : deux PDF portant le même code ont le même contenu. */
export function versionCode(chapters: { title: string; sections: { title: string; blocks: { block_type: string; content: unknown }[] }[] }[]): string {
  const text = JSON.stringify(chapters.map((c) => [c.title, c.sections.map((s) => [s.title, s.blocks.map((b) => [b.block_type, b.content])])]));
  let h = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0").slice(0, 6).toUpperCase();
}

/** Pied de page des PDF : le document et sa version à gauche, le moment du téléchargement à droite. */
export function footerText(title: string, version: string, at: Date): { left: string; right: string } {
  const date = at.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const time = at.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return { left: `${title} · Brand book · Version ${version}`, right: `${date} · ${time}` };
}
