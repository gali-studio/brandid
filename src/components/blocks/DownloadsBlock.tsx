import { useContext, useEffect, useState } from "react";
import { Download, FileDown } from "lucide-react";
import { toast } from "sonner";
import { downloadFiles, type BrandFile } from "@/lib/brandFiles";
import { DownloadsContext, LOCKED_DOWNLOAD } from "@/lib/downloads";
import { safeUrl } from "@/lib/blocks";
import { PDF_EVENT } from "@/lib/printWhenReady";
import { loadFont } from "@/lib/fonts";
import { canDownload, fontStack, registerFontFiles, type TypographyContent } from "@/lib/typography";

const FontPreview = ({ font }: { font: TypographyContent }) => {
  const { family, role, files = [], url } = font;
  const link = safeUrl(url);
  useEffect(() => {
    if (files.length) registerFontFiles(files);
    else loadFont(family ?? "");
  }, [family, files]);

  return (
    <li className="space-y-2 rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-base font-semibold">{family}</p>
        {role && <p className="text-small text-ink-soft">{role}</p>}
      </div>
      <div style={{ fontFamily: fontStack(font) }}>
        <p className="text-4xl leading-tight">Aa</p>
        <p className="break-words text-base">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz éèêàçœ 0123456789</p>
      </div>
      {files.length > 0 && !canDownload(font) && <p className="text-small text-ink-soft">Fichiers non partagés : la licence de cette police ne le permet pas.</p>}
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="no-print inline-flex min-h-11 items-center text-small font-medium underline">Obtenir la police</a>
      )}
    </li>
  );
};

const DownloadsBlock = ({ content }: { content: { brandName: string; files: BrandFile[]; fonts: TypographyContent[] } }) => {
  const canGet = useContext(DownloadsContext);
  const [busy, setBusy] = useState(false);
  const { brandName, files, fonts } = content;
  const groups = [...new Set(files.map((f) => f.group))].map((name) => ({ name, files: files.filter((f) => f.group === name) }));

  const run = async (list: BrandFile[], zipName: string) => {
    setBusy(true);
    const failed = await downloadFiles(list, zipName);
    setBusy(false);
    if (failed === list.length) toast.error("Aucun fichier n'a pu être téléchargé.");
    else if (failed) toast.warning(`${failed} fichier${failed > 1 ? "s" : ""} non récupéré${failed > 1 ? "s" : ""}.`);
  };

  return (
    <div className="space-y-4">
      {canGet && (
        <div className="no-print space-y-2">
          <button type="button" onClick={() => window.dispatchEvent(new Event(PDF_EVENT))} className="btn-black w-full justify-center sm:w-auto">
            <FileDown className="h-4 w-4" aria-hidden /> Télécharger le PDF
          </button>
          <p className="text-small text-ink-soft">Tout le brand book, une section par page. Dans la fenêtre qui s'ouvre, choisissez « Enregistrer au format PDF ».</p>
        </div>
      )}
      {fonts.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2" aria-label="Aperçu des polices">
          {fonts.map((f) => <FontPreview key={f.family} font={f} />)}
        </ul>
      )}
      {files.length > 0 && <ul className="divide-y divide-line">
        {groups.map((g) => (
          <li key={g.name} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0">
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold">{g.name}</p>
              <p className="truncate text-small text-ink-soft">
                {g.files.length} fichier{g.files.length > 1 ? "s" : ""} · {g.files.map((f) => f.name).join(", ")}
              </p>
            </div>
            {canGet && (
              <button type="button" disabled={busy} onClick={() => run(g.files, `${brandName} - ${g.name}`)} className="no-print inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-semibold hover:bg-inset disabled:opacity-50">
                <Download className="h-4 w-4" aria-hidden /> Télécharger <span className="sr-only">{g.name}</span>
              </button>
            )}
          </li>
        ))}
      </ul>}
      {files.length === 0 ? null : canGet ? (
        <button type="button" disabled={busy} onClick={() => run(files, `${brandName} - fichiers`)} className="no-print inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line-strong px-5 text-sm font-semibold hover:bg-inset disabled:opacity-50 sm:w-auto">
          {busy ? "Préparation…" : `Tout télécharger (${files.length})`}
        </button>
      ) : (
        <p className="text-small text-ink-soft">{LOCKED_DOWNLOAD}</p>
      )}
    </div>
  );
};

export default DownloadsBlock;
