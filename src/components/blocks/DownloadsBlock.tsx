import { useContext, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { downloadFiles, type BrandFile } from "@/lib/brandFiles";
import { DownloadsContext, LOCKED_DOWNLOAD } from "@/lib/downloads";

const DownloadsBlock = ({ content }: { content: { brandName: string; files: BrandFile[] } }) => {
  const canGet = useContext(DownloadsContext);
  const [busy, setBusy] = useState(false);
  const { brandName, files } = content;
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
      <ul className="divide-y divide-line">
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
      </ul>
      {canGet ? (
        <button type="button" disabled={busy} onClick={() => run(files, `${brandName} - fichiers`)} className="no-print btn-black w-full justify-center sm:w-auto">
          {busy ? "Préparation…" : `Tout télécharger (${files.length})`}
        </button>
      ) : (
        <p className="text-small text-ink-soft">{LOCKED_DOWNLOAD}</p>
      )}
    </div>
  );
};

export default DownloadsBlock;
