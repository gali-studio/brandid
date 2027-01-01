// Contenu de l'email envoyé à l'agence, sans accès réseau : testé par src/test/review-digest.test.ts.

export const SITE = "https://brandid.online";
export const FROM = "BrandID <notifications@brandid.online>";
const MAX_LINES = 15;

export interface Due {
  email: string;
  slug: string;
  brand_name: string;
  ids: string[];
  titles: string[];
}

// Le nom saisi pour le client et les titres de section finissent dans le HTML : tout est échappé.
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export function buildEmail(due: Due, from = FROM, site = SITE) {
  const count = due.titles.length;
  const link = `${site.replace(/\/+$/, "")}/brand/${encodeURIComponent(due.slug)}?commentaires=1`;
  const shown = due.titles.slice(-MAX_LINES);
  const more = count - shown.length;
  const brand = oneLine(due.brand_name);
  const subject = `${brand} : ${count > 1 ? `${count} réponses de votre client` : "votre client a répondu"}`;
  const footer = "Vous recevez cet email parce que vous avez envoyé ce brand book en revue. BrandID";

  const text = [subject, "", ...(more > 0 ? [`Les ${shown.length} plus récentes :`] : []), ...shown.map((t) => `- ${oneLine(t)}`), "", `Ouvrir le brand book : ${link}`, "", footer].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1a18">
<p><strong>${escape(subject)}</strong></p>
${more > 0 ? `<p>Les ${shown.length} plus récentes :</p>` : ""}<ul>${shown.map((t) => `<li>${escape(oneLine(t))}</li>`).join("")}</ul>
<p><a href="${link}" style="display:inline-block;background:#1a1a18;color:#ffffff;padding:12px 20px;border-radius:999px;text-decoration:none">Ouvrir le brand book</a></p>
<p style="font-size:12px;color:#6b6b66">${footer}</p>
</div>`;

  return { from, to: [due.email], subject, text, html };
}
