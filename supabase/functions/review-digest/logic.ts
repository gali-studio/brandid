// Emails de BrandID envoyés par le serveur, sans accès réseau : testés par src/test/review-digest.test.ts.
// Maquette validée le 1er janvier 2027 : un seul bouton par email, couleurs du design system.

export const SITE = "https://brandid.online";
export const FROM = "BrandID <notifications@brandid.online>";
export const CONTACT = "contact@brandid.online";
const MAX_LINES = 15;
const REPLY_FOOT = "Vous recevez cet email parce que vous avez envoyé ce brand book en revue.";
const ACCOUNT_FOOT = "Vous recevez cet email parce que vous avez un compte BrandID.";

export interface Due {
  email: string;
  slug: string;
  brand_name: string;
  ids: string[];
  titles: string[];
}

export interface SystemDue {
  key: string;
  kind: "deletion" | "beta" | "paid" | "exp30" | "exp7" | "expired";
  email: string;
  data: { slug?: string; brand?: string; end?: string; beta?: boolean; amount?: number | null; reference?: string | null };
}

interface Content {
  subject: string;
  title: string;
  intro: string[];
  list?: string[];
  button: { label: string; path: string };
  foot: string;
}

// Les noms de marque et de client finissent dans le HTML : tout est échappé.
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

const date = (iso: string, plusDays = 0) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Abidjan" })
    .format(new Date(new Date(iso).getTime() + plusDays * 86_400_000));

function layout(c: Content, to: string, from: string, site: string) {
  const subject = oneLine(c.subject);
  const url = `${site.replace(/\/+$/, "")}${c.button.path}`;
  const intro = c.intro.map(oneLine);
  const list = (c.list ?? []).map(oneLine);

  const text = [c.title, "", ...intro, ...list.map((l) => `- ${l}`), "", `${c.button.label} : ${url}`, "", c.foot, `Une question ? ${CONTACT}`].join("\n");
  const html = `<div style="background:#F5F7FA;padding:24px 12px;font-family:'Funnel Sans',Arial,sans-serif;font-size:15px;line-height:1.55;color:#1A1A18">
<div style="max-width:520px;margin:0 auto">
<p style="margin:0 0 16px;font-family:Figtree,Arial,sans-serif;font-size:20px;font-weight:300">Brand<b style="font-weight:700;color:#FF5E1F">ID</b></p>
<div style="background:#FFFFFF;border:1px solid #E4E6E9;border-radius:16px;padding:24px">
<h1 style="font-size:22px;line-height:1.25;font-weight:600;margin:0 0 12px">${escape(oneLine(c.title))}</h1>
${intro.map((p) => `<p style="margin:0 0 12px">${escape(p)}</p>`).join("")}
${list.length ? `<div style="background:#EFF2F5;border-radius:12px;padding:4px 16px;margin:0 0 16px">${list.map((l, i) => `<p style="margin:0;padding:10px 0;${i ? "border-top:1px solid #DDE0E4" : ""}">${escape(l)}</p>`).join("")}</div>` : ""}
<a href="${url}" style="display:inline-block;background:#1B1B18;color:#FFFFFF;padding:12px 22px;border-radius:999px;font-weight:600;font-size:14px;text-decoration:none">${escape(c.button.label)}</a>
</div>
<p style="font-size:12px;color:#6B6967;margin:16px 0 0">${escape(c.foot)}<br>Une question ? <a href="mailto:${CONTACT}" style="color:#FF5E1F">${CONTACT}</a></p>
</div></div>`;

  return { from, to: [to], subject, text, html };
}

/** Réponses d'un client sur une marque, regroupées. */
export function buildEmail(due: Due, from = FROM, site = SITE) {
  const count = due.titles.length;
  const brand = oneLine(due.brand_name);
  const path = `/brand/${encodeURIComponent(due.slug)}`;
  // La base ajoute cette ligne quand toutes les sections remplies sont validées.
  const done = due.titles.find((t) => t.includes("a validé toutes les sections"));
  if (done) {
    return layout({
      subject: `${brand} : tout est validé`,
      title: "Tout est validé",
      intro: [done.replace(/\s*Vous pouvez publier\.$/, ""), `Vous pouvez publier ${brand}.`],
      button: { label: "Publier le brand book", path: `${path}?publier=1` },
      foot: REPLY_FOOT,
    }, due.email, from, site);
  }
  const shown = due.titles.slice(-MAX_LINES);
  const title = count > 1 ? `${count} réponses de votre client` : "Votre client a répondu";
  return layout({
    subject: `${brand} : ${count > 1 ? title : "votre client a répondu"}`,
    title,
    intro: [`Sur le brand book ${brand} :`, ...(count > shown.length ? [`Les ${shown.length} plus récentes :`] : [])],
    list: shown,
    button: { label: "Voir les réponses", path: `${path}?commentaires=1` },
    foot: REPLY_FOOT,
  }, due.email, from, site);
}

/** Emails de compte et de licence. */
export function buildSystemEmail(due: SystemDue, from = FROM, site = SITE) {
  const d = due.data;
  const brand = oneLine(d.brand ?? "");
  const end = d.end ?? new Date().toISOString();
  const path = `/brand/${encodeURIComponent(d.slug ?? "")}`;
  const what = d.beta ? "L'accès bêta" : "La licence";
  const renew = { label: d.beta ? "Prendre une licence" : "Renouveler la licence", path: `${path}/licence` };

  const contents: Record<SystemDue["kind"], () => Content> = {
    deletion: () => ({
      subject: "Votre compte BrandID sera supprimé",
      title: "Suppression programmée",
      intro: [`Vos marques et vos fichiers seront effacés le ${date(end)}. Les traces de paiement sont conservées.`, "Vous reconnecter avant cette date annule la suppression."],
      button: { label: "Garder mon compte", path: "/login" },
      foot: ACCOUNT_FOOT,
    }),
    beta: () => ({
      subject: `Accès bêta ouvert pour ${brand}`,
      title: "Accès bêta ouvert",
      intro: [`${brand} peut être publiée gratuitement jusqu'au ${date(end)}.`],
      button: { label: "Ouvrir la marque", path },
      foot: ACCOUNT_FOOT,
    }),
    paid: () => ({
      subject: `Licence activée pour ${brand}`,
      title: "Votre licence est active",
      intro: ["Merci, votre paiement est enregistré."],
      list: [
        `Marque : ${brand}`,
        ...(d.amount ? [`Montant : ${new Intl.NumberFormat("fr-FR").format(d.amount)} F CFA`] : []),
        `Valable jusqu'au ${date(end)}`,
        ...(d.reference ? [`Référence : ${d.reference}`] : []),
      ],
      button: { label: "Publier le brand book", path: `${path}?publier=1` },
      foot: "Cet email confirme l'activation. Il ne remplace pas la facture.",
    }),
    exp30: () => ({
      subject: `${brand} : ${what.toLowerCase()} se termine le ${date(end)}`,
      title: `${what} se termine bientôt`,
      intro: [`Le lien public de ${brand} reste en ligne jusqu'au ${date(end)}, puis 15 jours de plus.`],
      button: renew,
      foot: ACCOUNT_FOOT,
    }),
    exp7: () => contents.exp30(),
    expired: () => ({
      subject: `${brand} : ${what.toLowerCase()} est échu${d.beta ? "" : "e"}`,
      title: d.beta ? "Accès bêta terminé" : "Licence échue",
      intro: [`Le lien public de ${brand} s'arrêtera le ${date(end, 15)}. Votre contenu est conservé.`],
      button: renew,
      foot: ACCOUNT_FOOT,
    }),
  };

  return layout(contents[due.kind](), due.email, from, site);
}
