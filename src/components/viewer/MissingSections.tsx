import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { missingSections, type MissingChapter } from "@/lib/missing";

interface Props {
  /** Vrai quand le panneau est ouvert : la liste est relue à chaque ouverture. */
  active: boolean;
  chapters: Parameters<typeof missingSections>[0];
  onGoTo: (sectionId: string) => void;
}

/** Alerte avant la revue ou la publication. Elle n'empêche rien. */
const MissingSections = ({ active, chapters, onGoTo }: Props) => {
  const [missing, setMissing] = useState<MissingChapter[]>([]);

  useEffect(() => {
    const ids = chapters.flatMap((c) => c.sections.map((s) => s.id));
    setMissing([]);
    if (!active || ids.length === 0) return;
    let live = true;
    supabase
      .from("section_blocks")
      .select("section_id, block_type, content")
      .in("section_id", ids)
      .then(({ data, error }) => {
        // En cas d'échec, mieux vaut ne rien annoncer que tout déclarer vide.
        if (live && !error && data) setMissing(missingSections(chapters, data as any));
      });
    return () => {
      live = false;
    };
  }, [active, chapters]);

  const total = missing.reduce((n, c) => n + c.sections.length, 0);
  if (total === 0) return null;

  return (
    <details className="group rounded-2xl border border-line bg-warning/10">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 py-2 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <span className="h-2 w-2 shrink-0 rounded-full bg-warning" aria-hidden />
        <span className="flex-1">Ce qu'il reste à remplir : {total} section{total > 1 ? "s" : ""}</span>
        <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="max-h-56 overflow-y-auto px-2 pb-2">
        <p className="px-2 pb-1 text-xs text-ink-soft">Vous pouvez continuer : les sections vides ne s'affichent pas chez votre client.</p>
        {missing.map((chapter) => (
          <div key={chapter.id}>
            <h4 className="px-2 pt-2 text-xs font-semibold text-ink-soft">{chapter.number} · {chapter.title}</h4>
            <ul>
              {chapter.sections.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => onGoTo(s.id)} className="flex min-h-11 w-full items-center rounded-xl px-2 text-left text-sm text-ink hover:bg-card">
                    {s.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
};

export default MissingSections;
