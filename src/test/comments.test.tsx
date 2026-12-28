import { act } from "react";
import { createRoot } from "react-dom/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const lib = vi.hoisted(() => ({ addComment: vi.fn(async () => true), resolveComment: vi.fn(async () => true) }));
vi.mock("@/lib/comments", async (orig) => ({ ...(await orig<typeof import("@/lib/comments")>()), ...lib }));

import CommentsPanel from "@/components/viewer/CommentsPanel";
import { openCountBySection, type BrandComment } from "@/lib/comments";

const c = (id: string, over: Partial<BrandComment> = {}): BrandComment => ({
  id, section_id: "s1", brand_book_id: "b", user_id: null, review_link_id: "l", author_name: "Awa",
  parent_id: null, body: `corps ${id}`, resolved_at: null, created_at: "2026-12-28T00:00:00Z", ...over,
});

const comments = [
  c("client2", { section_id: "s2" }),
  c("client1"),
  c("reponse", { parent_id: "client1", user_id: "u", review_link_id: null }),
  c("traite", { resolved_at: "2026-12-28T01:00:00Z" }),
];

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement;
beforeEach(() => {
  document.body.innerHTML = "";
  host = document.body.appendChild(document.createElement("div"));
  vi.clearAllMocks();
});

const setup = async () => {
  const reload = vi.fn(async () => {});
  await act(async () => {
    createRoot(host).render(
      <CommentsPanel brandBookId="b" userId="u" comments={comments} state="ready" reload={reload}
        sections={[{ id: "s1", title: "Logo" }, { id: "s2", title: "Couleurs" }]}
        activeSectionId="s2" onlySectionId={null} onShowAll={() => {}} onGoToSection={() => {}} onClose={() => {}} />,
    );
  });
  return reload;
};
const button = (label: string) => [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === label)!;
const click = (b: HTMLElement) => act(async () => b.click());

describe("Commentaires de l'éditeur", () => {
  it("compte les commentaires à traiter, sans les réponses ni les traités", () => {
    expect(openCountBySection(comments)).toEqual({ s1: 1, s2: 1 });
  });

  it("montre les remarques de toutes les sections, dans l'ordre du plan", async () => {
    await setup();
    const text = host.textContent!;
    expect(text.indexOf("corps client1")).toBeGreaterThan(-1);
    expect(text.indexOf("corps client1")).toBeLessThan(text.indexOf("corps client2"));
    expect(text).not.toContain("corps traite");
    expect(text).toContain("À traiter (2)");
  });

  it("répond dans la section du commentaire, même si une autre est à l'écran", async () => {
    await setup();
    await click(button("Répondre"));
    const area = host.querySelector<HTMLTextAreaElement>("#reply-client1")!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(area, "Corrigé");
      area.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => {
      area.form!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    expect(lib.addComment).toHaveBeenCalledWith(
      expect.objectContaining({ sectionId: "s1", parentId: "client1", body: "Corrigé" }),
    );
  });

  it("marque le commentaire du client comme traité", async () => {
    const reload = await setup();
    await click(button("Marquer comme traité"));
    expect(lib.resolveComment).toHaveBeenCalledWith("client1", true);
    expect(reload).toHaveBeenCalled();
  });
});
