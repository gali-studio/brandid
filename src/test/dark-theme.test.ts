import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/index.css", "utf8");
const start = css.indexOf('html[data-theme="dark"] {');
const dark = css.slice(start, css.indexOf("\n}", start));

describe("thème sombre", () => {
  it("redéfinit chaque fond et chaque texte clair", () => {
    const light = [...css.slice(0, css.indexOf("/* Application :")).matchAll(/^\s*(--(?:surface|sidebar|card|popover|muted|secondary|accent|background|foreground|inverse-surface|on-surface)[a-z-]*):\s*\d/gm)]
      .map((m) => m[1])
      .filter((name) => name !== "--sidebar-ring");
    const all = css.slice(css.indexOf("html[data-theme=\"dark\"] {"));
    expect(light.length).toBeGreaterThan(15);
    expect(light.filter((name) => !dark.includes(`${name}:`) && !all.includes(`${name}:`))).toEqual([]);
  });
});
