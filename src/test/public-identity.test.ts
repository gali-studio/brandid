import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === "test" ? [] : files(p);
    return /\.(tsx?|html|css|txt|xml|json)$/.test(f) ? [p] : [];
  });

describe("Identité publique (D35)", () => {
  it("n'expose aucune information administrative de l'éditeur", () => {
    // « +225 » seul est l'indicatif proposé à l'inscription d'un numéro ; suivi de chiffres, c'est un numéro.
    const forbidden = /gali[\s-]?studio(?!\/)|\bSARL\b|\bRCCM\b|CI-ABJ|\bIDU\b|\+225[\s.()-]*\d|Palmeraie|\bgérant\b/i;
    const found = [...files("src"), ...files("public"), ...files("supabase/functions"), "index.html"].filter((f) =>
      forbidden.test(readFileSync(f, "utf8")),
    );
    expect(found).toEqual([]);
  });

  it("n'utilise que les trois adresses publiques", () => {
    const seen = new Set(
      files("src").flatMap((f) => readFileSync(f, "utf8").match(/[a-z0-9._-]+@brand[a-z]*\.online/gi) ?? []),
    );
    expect([...seen].sort()).toEqual(["contact@brandid.online", "legal@brandid.online", "product@brandid.online"]);
  });
});
