import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildRequest, readOutcome, safeRedirect, toCents, validSignature } from "../../supabase/functions/jeko/logic";
import { LICENCE_PRICE, METHODS } from "@/lib/payment";
import migration from "../../supabase/migrations/20261228070000_pr_12_paiement_jeko.sql?raw";

const id = "3f1c2a5e-0b7d-4c1e-9a55-1f2e3d4c5b6a";
const order = { id, amount_xof: 35_000, storeId: "magasin" };
const paid = (over: Record<string, unknown> = {}) => ({
  id: "req", storeId: "magasin", reference: id, status: "success", errorReason: null,
  transaction: { amount: { amount: 3_500_000, currency: "XOF" } }, ...over,
});

describe("paiement Jèko", () => {
  it("envoie le montant en centimes, avec notre référence et un retour en HTTPS", () => {
    expect(toCents(35_000)).toBe(3_500_000);
    const r = buildRequest({ id, amount_xof: 35_000, slug: "maison-baobab" }, "wave", "magasin");
    expect(r).toMatchObject({ amountCents: 3_500_000, currency: "XOF", reference: id, storeId: "magasin" });
    expect(r.paymentDetails.data.successUrl).toBe(`https://brandid.online/brand/maison-baobab/licence?paiement=${id}`);
  });

  it("n'accepte un succès que si référence, magasin, montant et devise correspondent", () => {
    expect(readOutcome(paid(), order)).toEqual({ state: "success" });
    expect(readOutcome(paid({ reference: "autre" }), order).state).toBe("mismatch");
    expect(readOutcome(paid({ storeId: "autre" }), order).state).toBe("mismatch");
    expect(readOutcome(paid({ transaction: { amount: { amount: 35_000, currency: "XOF" } } }), order).state).toBe("mismatch");
    expect(readOutcome(paid({ transaction: { amount: { amount: 3_500_000, currency: "EUR" } } }), order).state).toBe("mismatch");
    expect(readOutcome(paid({ transaction: null }), order).state).toBe("mismatch");
  });

  it("distingue attente et échec, sans jamais inventer un succès", () => {
    expect(readOutcome({ status: "pending" }, order)).toEqual({ state: "pending" });
    expect(readOutcome({ status: "error", errorReason: "EXPIRED" }, order)).toEqual({ state: "error", reason: "EXPIRED" });
    expect(readOutcome(null, order)).toEqual({ state: "pending" });
  });

  it("vérifie la signature sur le corps brut", async () => {
    const body = '{"id":"txn_1"}';
    const good = createHmac("sha256", "secret").update(body).digest("hex");
    expect(await validSignature(body, good, "secret")).toBe(true);
    expect(await validSignature(`${body} `, good, "secret")).toBe(false);
    expect(await validSignature(body, good, "autre")).toBe(false);
    expect(await validSignature(body, null, "secret")).toBe(false);
    expect(await validSignature(body, createHmac("sha256", "x").update(body).digest("hex"), "")).toBe(false);
  });

  it("refuse une redirection qui n'est pas en HTTPS", () => {
    expect(safeRedirect("https://pay.jeko.africa/x")).toBe("https://pay.jeko.africa/x");
    expect(safeRedirect("javascript:alert(1)")).toBeNull();
    expect(safeRedirect(undefined)).toBeNull();
  });

  it("affiche le prix et les moyens de paiement que la base applique", () => {
    expect(migration).toContain(`else ${LICENCE_PRICE} end`);
    expect(migration).toContain(`p_method not in (${METHODS.map((m) => `'${m.id}'`).join(", ")})`);
  });
});
