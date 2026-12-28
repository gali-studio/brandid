// Règles de paiement Jèko, sans accès réseau : testées par src/test/jeko.test.ts.
// Documentation : docs/05-business/paiement-jeko.md

export const JEKO_API = "https://api.jeko.africa/partner_api";
export const SITE = "https://brandid.online";
export const ABANDON_AFTER_MS = 48 * 3_600_000;

/** Jèko compte en centimes : 35 000 F = 3 500 000. */
export const toCents = (xof: number) => xof * 100;

export function buildRequest(p: { id: string; amount_xof: number; slug: string }, method: string, storeId: string) {
  const back = `${SITE}/brand/${encodeURIComponent(p.slug)}/licence?paiement=${p.id}`;
  return {
    storeId,
    amountCents: toCents(p.amount_xof),
    currency: "XOF",
    reference: p.id,
    paymentDetails: { type: "redirect", data: { paymentMethod: method, successUrl: back, errorUrl: back } },
  };
}

/** Signature du webhook : HMAC-SHA256 du corps brut, en hexadécimal, comparée à temps constant. */
export async function validSignature(rawBody: string, signature: string | null, secret: string): Promise<boolean> {
  if (!signature || !secret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(rawBody)));
  const expected = Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
  const given = signature.trim().toLowerCase();
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export type Outcome = { state: "pending" } | { state: "success" } | { state: "error"; reason: string } | { state: "mismatch"; reason: string };

/** Lit la réponse de GET /payment_requests/{id}. Un succès ne compte que si tout correspond à notre commande. */
// deno-lint-ignore no-explicit-any
export function readOutcome(r: any, expected: { id: string; amount_xof: number; storeId: string }): Outcome {
  if (r?.status === "error") return { state: "error", reason: typeof r.errorReason === "string" ? r.errorReason : "FAILED" };
  if (r?.status !== "success") return { state: "pending" };
  const paid = r.transaction?.amount;
  if (r.reference !== expected.id) return { state: "mismatch", reason: "reference" };
  if (r.storeId !== expected.storeId) return { state: "mismatch", reason: "store" };
  if (paid?.currency !== "XOF" || Number(paid?.amount) !== toCents(expected.amount_xof)) return { state: "mismatch", reason: "amount" };
  return { state: "success" };
}

/** La page de paiement doit rester chez Jèko ou un opérateur, en HTTPS. */
export function safeRedirect(url: unknown): string | null {
  try {
    const u = new URL(String(url));
    return u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}
