import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReadOnlyBlock, type Block } from "@/components/viewer/ReadOnlyBlock";
import { DownloadsContext, LOCKED_DOWNLOAD } from "@/lib/downloads";

const file = (content: Record<string, unknown>) =>
  ({ id: "1", section_id: "s", block_type: "file", position: 0, content }) as unknown as Block;

describe("livrables sans licence", () => {
  it("montre le fichier sans bouton de téléchargement", () => {
    const html = renderToStaticMarkup(
      <DownloadsContext.Provider value={false}>
        <ReadOnlyBlock block={file({ fileName: "logo.ai", locked: true })} />
      </DownloadsContext.Provider>,
    );
    expect(html).toContain("logo.ai");
    expect(html).toContain(LOCKED_DOWNLOAD);
    expect(html).not.toContain("<button");
  });

  it("garde le bouton quand la licence est valide", () => {
    const html = renderToStaticMarkup(<ReadOnlyBlock block={file({ fileName: "logo.ai", url: "https://exemple.test/logo.ai" })} />);
    expect(html).toContain("Télécharger</button>");
  });

  it("n'envoie pas l'adresse des fichiers depuis le serveur", () => {
    const sql = readFileSync("supabase/migrations/20270101010000_pr_14_revue_sans_telechargement.sql", "utf8");
    expect(sql).toContain("v_downloads := public.has_publish_licence(v_bb.id)");
    expect(sql).toContain("b.content::jsonb - 'url'");
    expect(sql).toContain("revoke execute on function public.get_review_content(text) from public");
  });
});
