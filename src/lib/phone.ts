/** Indicatifs proposés. `trunk` : le 0 local disparaît à l'international. En Côte d'Ivoire ou au Bénin, il se garde. */
export const DIAL_CODES = [
  { code: "CI", label: "Côte d'Ivoire", dial: "+225" },
  { code: "SN", label: "Sénégal", dial: "+221" },
  { code: "ML", label: "Mali", dial: "+223" },
  { code: "BF", label: "Burkina Faso", dial: "+226" },
  { code: "BJ", label: "Bénin", dial: "+229" },
  { code: "TG", label: "Togo", dial: "+228" },
  { code: "NE", label: "Niger", dial: "+227" },
  { code: "GW", label: "Guinée-Bissau", dial: "+245" },
  { code: "GN", label: "Guinée", dial: "+224" },
  { code: "GH", label: "Ghana", dial: "+233", trunk: true },
  { code: "NG", label: "Nigeria", dial: "+234", trunk: true },
  { code: "CM", label: "Cameroun", dial: "+237" },
  { code: "GA", label: "Gabon", dial: "+241" },
  { code: "CG", label: "Congo-Brazzaville", dial: "+242" },
  { code: "CD", label: "RD Congo", dial: "+243", trunk: true },
  { code: "MA", label: "Maroc", dial: "+212", trunk: true },
  { code: "FR", label: "France", dial: "+33", trunk: true },
  { code: "BE", label: "Belgique", dial: "+32", trunk: true },
  { code: "CH", label: "Suisse", dial: "+41", trunk: true },
] as const;

export type DialCode = (typeof DIAL_CODES)[number]["code"] | "AUTRE";

export const dialCountry = (code: DialCode) => DIAL_CODES.find((c) => c.code === code);

/** Sépare un numéro enregistré en pays et numéro local. Sans « + », on suppose la Côte d'Ivoire. */
export function parsePhone(value: string): { code: DialCode; local: string } {
  const raw = value.trim();
  const plus = raw.replace(/^00/, "+");
  if (!plus.startsWith("+")) return { code: "CI", local: raw };
  const compact = plus.replace(/[\s.()-]/g, "");
  const found = DIAL_CODES.find((c) => compact.startsWith(c.dial));
  return found ? { code: found.code, local: compact.slice(found.dial.length) } : { code: "AUTRE", local: raw };
}

export function composePhone(code: DialCode, local: string): string {
  const text = local.trim();
  const country = dialCountry(code);
  if (!text || !country) return text;
  if (text.startsWith("+")) return text; // numéro complet collé dans le champ
  const digits = text.replace(/[^\d]/g, "");
  if (!digits) return "";
  return `${country.dial} ${"trunk" in country ? digits.replace(/^0/, "") : digits}`;
}
