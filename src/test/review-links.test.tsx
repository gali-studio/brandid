import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

const rpc = vi.fn();
let rows: unknown[] = [];
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    from: () => ({ select: () => ({ eq: () => ({ order: async () => ({ data: rows, error: null }) }) }) }),
  },
}));

import ReviewLinksDialog from "@/components/viewer/ReviewLinksDialog";
import { reviewLinkState, reviewUrl, whatsappShareUrl, type ReviewLink } from "@/lib/review";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const TOKEN = "b".repeat(48);
const link = (over: Partial<ReviewLink> = {}): ReviewLink => ({
  id: "l1",
  reviewer_name: "Awa Koné",
  reviewer_email: "awa@ex.com",
  expires_at: "2099-01-01T00:00:00Z",
  revoked_at: null,
  completed_at: null,
  created_at: "2026-12-27T00:00:00Z",
  ...over,
});

let root: Root | null = null;
let host: HTMLElement;
const body = () => document.body.textContent ?? "";
const settle = async () => {
  for (let i = 0; i < 6; i++) await act(async () => { await Promise.resolve(); });
};
const setInput = async (el: HTMLInputElement, value: string) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
};

const renderDialog = async () => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root!.render(<ReviewLinksDialog open onOpenChange={() => {}} brandBookId="bb1" brandName="Marque Test" chapters={[]} onGoToSection={() => {}} />);
  });
  await settle();
};

beforeEach(() => {
  rpc.mockReset();
  rows = [];
});

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
});

describe("liens de revue — utilitaires", () => {
  it("calcule l'état d'un lien", () => {
    const now = new Date("2027-01-01T00:00:00Z");
    expect(reviewLinkState(link(), now)).toBe("active");
    expect(reviewLinkState(link({ completed_at: "2026-12-30" }), now)).toBe("completed");
    expect(reviewLinkState(link({ expires_at: "2026-12-31T00:00:00Z" }), now)).toBe("expired");
    expect(reviewLinkState(link({ revoked_at: "2026-12-30" }), now)).toBe("revoked");
  });

  it("construit l'URL de revue et le partage WhatsApp", () => {
    const url = reviewUrl(TOKEN, "https://brandid.online/");
    expect(url).toBe(`https://brandid.online/r/${TOKEN}`);
    const wa = whatsappShareUrl("Awa", "Marque Test", url);
    expect(wa.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(wa.split("text=")[1])).toContain(url);
  });
});

describe("liens de revue — dialogue « Envoyer en revue »", () => {
  it("crée un lien, l'affiche une fois et propose WhatsApp", async () => {
    rpc.mockResolvedValue({ data: { id: "l1", token: TOKEN, expires_at: "2027-01-26T00:00:00Z" }, error: null });
    await renderDialog();
    await setInput(document.getElementById("reviewer-name") as HTMLInputElement, "Awa Koné");
    await setInput(document.getElementById("reviewer-email") as HTMLInputElement, "awa@ex.com");
    rows = [link()];
    const form = document.getElementById("reviewer-name")!.closest("form")!;
    await act(async () => {
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await settle();
    expect(rpc).toHaveBeenCalledWith("create_review_link", {
      p_brand_book_id: "bb1",
      p_reviewer_name: "Awa Koné",
      p_reviewer_email: "awa@ex.com",
    });
    const shown = document.querySelector('input[aria-label="Lien de revue"]') as HTMLInputElement;
    expect(shown.value).toBe(`${window.location.origin}/r/${TOKEN}`);
    const wa = Array.from(document.querySelectorAll("a")).find((a) => a.textContent?.includes("WhatsApp"))!;
    expect(wa.getAttribute("href")).toContain(encodeURIComponent(shown.value));
    expect(body()).toContain("En cours");
  });

  it("n'affiche aucun lien si le serveur refuse l'email", async () => {
    rpc.mockResolvedValue({ data: { error: "invalid_email" }, error: null });
    await renderDialog();
    await setInput(document.getElementById("reviewer-name") as HTMLInputElement, "Awa");
    await setInput(document.getElementById("reviewer-email") as HTMLInputElement, "awa@ex.com");
    await act(async () => {
      document.getElementById("reviewer-name")!.closest("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await settle();
    expect(document.querySelector('input[aria-label="Lien de revue"]')).toBeNull();
  });

  it("liste les liens et désactive un lien actif", async () => {
    rows = [link(), link({ id: "l2", reviewer_name: "Kofi", revoked_at: "2026-12-26" })];
    rpc.mockResolvedValue({ data: { ok: true }, error: null });
    await renderDialog();
    expect(body()).toContain("Awa Koné");
    expect(body()).toContain("Désactivé");
    const buttons = Array.from(document.querySelectorAll("button")).filter((b) => b.textContent?.trim() === "Désactiver");
    expect(buttons).toHaveLength(1);
    await act(async () => buttons[0].click());
    await settle();
    expect(rpc).toHaveBeenCalledWith("revoke_review_link", { p_id: "l1" });
  });
});
