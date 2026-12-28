import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const invoke = vi.fn();
let admin: boolean | null = true;
const brand = { id: "b1", name: "Maison Baobab", slug: "maison-baobab", status: "draft" };

vi.mock("@/hooks/useUser", () => ({ useUser: () => ({ user: USER, loading: false }) }));
const USER = { id: "u1" };
vi.mock("@/hooks/useIsAdmin", () => ({ useIsAdmin: () => admin }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: { invoke: (...a: unknown[]) => invoke(...a) },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({ maybeSingle: () => Promise.resolve({ data: brand }) }),
        in: () => Promise.resolve({ data: table === "licences" ? [{ brand_book_id: "b1", status: "active", period_end: "2028-03-02T12:00:00Z" }] : [] }),
      }),
    }),
  },
}));

import LicencePage from "@/pages/LicencePage";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLElement;

const settle = async () => {
  for (let i = 0; i < 6; i++) await act(async () => { await Promise.resolve(); });
};
const open = async (search = "") => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[`/brand/maison-baobab/licence${search}`]}>
        <Routes><Route path="/brand/:slug/licence" element={<LicencePage />} /></Routes>
      </MemoryRouter>,
    );
  });
  await settle();
};
const text = () => host.textContent ?? "";
const click = async (selector: string) => {
  await act(async () => host.querySelector<HTMLElement>(selector)!.click());
  await settle();
};
const alertText = () => host.querySelector('[role="alert"]')?.textContent ?? "";
const link = (label: string) => Array.from(host.querySelectorAll("a")).find((x) => x.textContent === label)?.getAttribute("href");

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  invoke.mockReset();
  admin = true;
});

describe("page de licence", () => {
  it("reste invisible tant que le paiement n'est pas ouvert, sauf pour un administrateur", async () => {
    admin = false;
    await open();
    expect(text()).not.toContain("Payer");
  });

  it("demande un moyen de paiement avant d'appeler le serveur", async () => {
    await open();
    await click("button");
    expect(alertText()).toContain("Choisissez");
    expect(invoke).not.toHaveBeenCalled();
  });

  it("n'envoie aucun montant, et explique un refus", async () => {
    invoke.mockResolvedValue({ data: { error: "provider" }, error: null });
    await open();
    await click('input[value="wave"]');
    await click("button");
    expect(invoke).toHaveBeenCalledWith("jeko", { body: { action: "create", brand_book_id: "b1", method: "wave" } });
    expect(alertText()).toContain("Vous n'avez pas été débité");
  });

  it("au retour, annonce la licence seulement après confirmation du serveur", async () => {
    invoke.mockResolvedValue({ data: { status: "pending" }, error: null });
    await open("?paiement=p1");
    expect(text()).toContain("Nous vérifions votre paiement");
    act(() => root.unmount());
    host.remove();
    invoke.mockResolvedValue({ data: { status: "accepted", reason: null }, error: null });
    await open("?paiement=p1");
    expect(text()).toContain("Paiement reçu");
    expect(text()).toContain("2 mars 2028");
    expect(link("Publier le brand book")).toBe("/brand/maison-baobab?publier=1");
  });

  it("propose de réessayer après un échec", async () => {
    invoke.mockResolvedValue({ data: { status: "refused", reason: "EXPIRED" }, error: null });
    await open("?paiement=p1");
    expect(text()).toContain("a expiré avant votre validation");
    expect(link("Réessayer")).toBe("/brand/maison-baobab/licence");
  });
});
