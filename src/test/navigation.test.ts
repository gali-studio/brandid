import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) && !p.includes("/test/") ? [p] : [];
  });

const routes = [...readFileSync("src/App.tsx", "utf8").matchAll(/<Route path="([^"*]+)"/g)].map(
  ([, path]) => new RegExp(`^${path.replace(/:[a-z]+/gi, "[^/]+")}$`),
);

describe("Navigation", () => {
  it("chaque lien interne écrit en dur mène à une route existante", () => {
    const broken: string[] = [];
    for (const file of files("src")) {
      const source = readFileSync(file, "utf8");
      for (const [, target] of source.matchAll(/(?:navigate\(|\bgo\(|\bto=|\bto: |\bhref: )\{?["'](\/[^"'`$]*)["']/g)) {
        const path = target.split(/[?#]/)[0];
        if (!routes.some((r) => r.test(path))) broken.push(`${file} → ${target}`);
      }
    }
    expect(broken).toEqual([]);
  });
});

it("un effet ne renvoie jamais la valeur d'un appel", () => {
  // `useEffect(() => window.scrollTo(0, 0))` a planté l'assistant dans Chrome 159 : l'appel y renvoie une promesse.
  const risky = files("src").filter((f) => /use(?:Layout)?Effect\(\(\) => (?!\{)/.test(readFileSync(f, "utf8")));
  expect(risky).toEqual([]);
});
