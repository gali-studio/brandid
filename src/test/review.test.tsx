import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const rpc = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import ReviewPage from "@/pages/ReviewPage";
import { isReviewToken, reviewProgress } from "@/lib/review";

const TOKEN = "a".repeat(48);

const block = () => ({ id: "b", section_id: "s", block_type: "text", position: 0, content: { html: "<p>Contenu</p>" } });

const content = () => ({
  brand_book: { id: "bb1", name: "Marque Test", description: null, primary_color: "#FF6600", sector: null, updated_at: "2026-12-27" },
  review: { reviewer_name: "Awa Koné", expires_at: "2027-01-26T00:00:00Z", completed: false },
  chapters: [
    {
      id: "c1",
      title: "Identité",
      sort_order: 0,
      sections: [
        { id: "s1", title: "Logo", content_type: "blocks", content_json: null, sort_order: 0, validation_status: "pending", blocks: [block()] },
        { id: "s2", title: "Couleurs", content_type: "blocks", content_json: null, sort_order: 1, validation_status: "pending", blocks: [block()] },
      ],
    },
  ],
  comments: [
    { id: "k1", section_id: "s1", parent_id: null, body: "Logo trop petit", from_reviewer: true, author_name: "Awa Koné", resolved: false, created_at: "2026-12-27" },
  ],
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement;

const renderAt = async (token: string) => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[`/r/${token}`]}>
        <Routes>
          <Route path="/r/:token" element={<ReviewPage />} />
        </Routes>
      </MemoryRouter>,
    );
  });
};

const text = () => host.textContent ?? "";
const buttons = (label: RegExp | string) =>
  Array.from(host.querySelectorAll("button")).filter((b) =>
    typeof label === "string" ? b.textContent?.trim() === label : label.test(b.textContent ?? ""),
  );
const click = async (el: Element) => {
  await act(async () => {
    (el as HTMLElement).click();
  });
};
const settle = async () => {
  for (let i = 0; i < 5; i++) await act(async () => { await Promise.resolve(); });
};

beforeEach(() => {
  rpc.mockReset();
  window.localStorage.clear();
});

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
});

describe("revue client — utilitaires", () => {
  it("reconnaît un jeton de 48 caractères hexadécimaux", () => {
    expect(isReviewToken(TOKEN)).toBe(true);
    expect(isReviewToken("abc")).toBe(false);
    expect(isReviewToken("Z".repeat(48))).toBe(false);
    expect(isReviewToken(undefined)).toBe(false);
  });

  it("compte les sections validées et à modifier", () => {
    const c = content();
    c.chapters[0].sections[0].validation_status = "approved";
    c.chapters[0].sections[1].validation_status = "rejected";
    expect(reviewProgress(c.chapters)).toEqual({ total: 2, approved: 1, changes: 1 });
  });
});

describe("revue client — page /r/:token", () => {
  it("refuse un jeton mal formé sans appeler le serveur", async () => {
    await renderAt("pas-un-jeton");
    await settle();
    expect(text()).toContain("Lien indisponible");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("affiche un message clair pour un lien expiré", async () => {
    rpc.mockResolvedValue({ data: { error: "expired" }, error: null });
    await renderAt(TOKEN);
    await settle();
    expect(text()).toContain("Ce lien de revue a expiré");
  });

  it("affiche le brand book, le réviseur, la progression et les commentaires", async () => {
    rpc.mockResolvedValue({ data: content(), error: null });
    await renderAt(TOKEN);
    await settle();
    expect(text()).toContain("Marque Test");
    expect(text()).toContain("Revue de Awa Koné");
    expect(text()).toContain("0 sur 2 validées");
    expect(text()).toContain("Logo trop petit");
    expect(host.querySelector('[role="note"]')?.textContent).toContain("2013-450");
    expect(rpc).toHaveBeenCalledWith("get_review_content", { p_token: TOKEN });
  });

  it("ne montre pas les sections vides au client", async () => {
    const c = content();
    c.chapters[0].sections[1].blocks = [];
    rpc.mockResolvedValue({ data: c, error: null });
    await renderAt(TOKEN);
    await settle();
    expect(text()).toContain("0 sur 1 validées");
    expect(text()).toContain("Section 1 sur 1");
    expect(buttons("Valider")).toHaveLength(1);
  });

  it("valide une section, avance la progression et ouvre la suivante", async () => {
    rpc.mockImplementation(async (fn: string) =>
      fn === "set_review_decision" ? { data: { ok: true, completed: false }, error: null } : { data: content(), error: null },
    );
    await renderAt(TOKEN);
    await settle();
    await click(buttons(/Valider/)[0]);
    await settle();
    expect(rpc).toHaveBeenCalledWith("set_review_decision", { p_token: TOKEN, p_section_id: "s1", p_decision: "approved" });
    expect(text()).toContain("1 sur 2 validées");
    expect(text()).toContain("Section 2 sur 2");
    await click(buttons("Valider")[0]);
    await settle();
    expect(text()).toContain("Merci, tout est validé");
  });

  it("envoie un commentaire puis recharge la revue", async () => {
    rpc.mockImplementation(async (fn: string) =>
      fn === "add_review_comment" ? { data: { ok: true, id: "k2" }, error: null } : { data: content(), error: null },
    );
    await renderAt(TOKEN);
    await settle();
    await click(host.querySelector('[aria-label="Section suivante"]')!);
    await click(host.querySelector('[aria-label="Commenter"]')!);
    const area = host.querySelector("textarea") as HTMLTextAreaElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!;
      setter.call(area, "Plus de contraste");
      area.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await click(buttons("Envoyer")[0]);
    await settle();
    expect(rpc).toHaveBeenCalledWith("add_review_comment", { p_token: TOKEN, p_section_id: "s2", p_body: "Plus de contraste" });
    expect(rpc.mock.calls.filter(([fn]) => fn === "get_review_content")).toHaveLength(2);
  });

  it("exige une explication pour demander une modification, puis envoie la décision avant le texte", async () => {
    rpc.mockImplementation(async (fn: string) =>
      fn === "get_review_content" ? { data: content(), error: null } : { data: { ok: true, completed: false }, error: null },
    );
    await renderAt(TOKEN);
    await settle();
    await click(buttons("Demander une modification")[0]);
    expect((buttons("Envoyer la demande")[0] as HTMLButtonElement).disabled).toBe(true);
    const area = host.querySelector("textarea") as HTMLTextAreaElement;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(area, "Logo plus grand");
      area.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await click(buttons("Envoyer la demande")[0]);
    await settle();
    expect(rpc.mock.calls.map(([fn]) => fn).filter((fn) => fn !== "get_review_content")).toEqual(["set_review_decision", "add_review_comment"]);
  });
});
