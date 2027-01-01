/** Ouvre l'impression (« Enregistrer au format PDF ») quand les polices et les images sont là. */
export async function printWhenReady(scope: string): Promise<void> {
  const images = [...document.querySelectorAll<HTMLImageElement>(`${scope} img`)].map((img) => {
    img.loading = "eager";
    return img.decode().catch(() => {});
  });
  // Une image trop lente ne bloque pas l'impression.
  const limit = new Promise((resolve) => setTimeout(resolve, 8000));
  await Promise.race([Promise.all([document.fonts?.ready, ...images]), limit]);
  window.print();
}

/** Demande de PDF faite depuis le chapitre « Téléchargements ». */
export const PDF_EVENT = "brandid:pdf";
