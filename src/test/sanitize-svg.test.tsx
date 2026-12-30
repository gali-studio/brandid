import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { sanitizeSvg } from "@/lib/sanitize";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import IconLibraryBlock from "@/components/blocks/IconLibraryBlock";

const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${inner}</svg>`;
const attacks = [
  wrap('<image href="x" onerror=alert(1)></image>'),
  wrap("<circle r=1 onload=alert(1) />"),
  wrap("<script>alert(1)</script>"),
  wrap('<foreignObject><img src=x onerror=alert(1)></foreignObject>'),
  wrap('<a href="javascript:alert(1)"><circle r="1"/></a>'),
  wrap("<style>body{display:none}</style>"),
  "<img src=x onerror=alert(1)>",
];

describe("SVG importés", () => {
  it("retire tout ce qui s'exécute ou sort de l'icône", () => {
    for (const a of attacks) expect(sanitizeSvg(a), a).not.toMatch(/onerror|onload|<script|javascript:|<style|<img|<image|foreignObject/i);
  });

  it("garde le dessin et suit la couleur du texte", () => {
    const out = sanitizeSvg(wrap('<path d="M1 1h2" stroke="#000" fill="none"/>'));
    expect(out).toContain('d="M1 1h2"');
    expect(out).toContain('stroke="currentColor"');
    expect(out).toContain('fill="none"');
    expect(out).toContain("viewBox");
  });

  it("nettoie aussi un SVG déjà enregistré", () => {
    const icons = [{ id: "1", name: "piege", url: "x", path: "x", svg: attacks[0] }];
    const html = renderToStaticMarkup(<IconLibraryBlock blockId="b" content={{ icons }} canEdit={false} onChange={() => {}} />);
    expect(html).not.toContain("onerror");
  });
});
