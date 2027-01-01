import { Fragment } from "react";
import { Link } from "react-router-dom";
import { Check, Download, Eye, FileStack, Files, Link2, Lock, MessageSquare, RefreshCw, type LucideIcon } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GRACE_DAYS } from "@/lib/licence";
import { formatXof, LICENCE_PRICE } from "@/lib/payment";

const BETA_MAILTO = "mailto:contact@brandid.online?subject=Acc%C3%A8s%20b%C3%AAta%20BrandID";
const PACK_MAILTO = "mailto:contact@brandid.online?subject=Pack%20de%20licences%20BrandID";

const PREMIUM_MAILTO = "mailto:contact@brandid.online?subject=Premium%20Pack%20BrandID";

/** Grille décidée (D3, D17) : par an, prix affiché = prix payé. */
const PACKS = [
  { name: "Studio", brands: 5, price: 150_000 },
  { name: "Agence", brands: 15, price: 360_000 },
];

const PLANS: { name: string; tag: string; price: string; unit: string; desc: string; items: [LucideIcon, string][] }[] = [
  {
    name: "Création",
    tag: "Pour préparer",
    price: formatXof(0),
    unit: "",
    desc: "Construire un brand book et le faire valider.",
    items: [
      [Files, "Brouillons illimités"],
      [FileStack, "Modèles de brand book"],
      [Download, "Bibliothèque de fichiers"],
      [MessageSquare, "Revue et validation par votre client"],
    ],
  },
  {
    name: "Licence de publication",
    tag: "Pour livrer",
    price: formatXof(LICENCE_PRICE),
    unit: "par marque et par an",
    desc: "Mettre le brand book en ligne, en un lien.",
    items: [
      [Check, "Tout ce qui est compris dans Création"],
      [Link2, "Brand book publié en un lien"],
      [Lock, "Mot de passe et date de fin en option"],
      [RefreshCw, "Mises à jour pendant un an, même lien"],
      [Eye, "Vous payez seulement quand la marque est publiée"],
    ],
  },
];

/** [ligne, inclus sans licence, inclus avec licence] */
const DETAIL: [string, [string, boolean, boolean][]][] = [
  ["Création", [["Brouillons illimités", true, true], ["Modèles de brand book", true, true], ["Bibliothèque de fichiers", true, true]]],
  ["Validation", [["Lien de revue pour le client, sans compte", true, true], ["Validation et commentaires section par section", true, true]]],
  ["Publication", [["Lien public du brand book", false, true], ["Mot de passe et date de fin", false, true], ["Mises à jour sur le même lien", false, true], ["Téléchargement des fichiers par le client", false, true], ["PDF sans mention « Brouillon »", false, true], [`En ligne ${GRACE_DAYS} jours après l'échéance`, false, true]]],
];

const FAQS = [
  { q: "Quand est-ce que je paie ?", a: "Seulement quand vous publiez une marque. Créer et faire valider un brand book est gratuit." },
  { q: "Le prix affiché est-il le prix payé ?", a: "Oui. Les prix sont en francs CFA, tout compris, pour un an." },
  { q: "Comment payer ?", a: "Pendant la bêta, la publication se fait sur invitation, sans paiement. Au lancement, la Côte d'Ivoire paiera en ligne par mobile money ; les autres pays, sur facture." },
  { q: "Que se passe-t-il à la fin d'une licence ?", a: `Le lien public reste en ligne ${GRACE_DAYS} jours. Sans renouvellement, il affiche ensuite une page d'expiration. Votre contenu est conservé.` },
  { q: "Comment fonctionnent les packs ?", a: "Un pack réunit plusieurs licences, à attribuer à vos marques dans l'année. Au-delà de 15 marques, le Premium Pack est établi sur devis." },
  { q: "Mon client peut-il télécharger les fichiers ?", a: "Pendant la revue, il regarde, valide et commente. Les téléchargements s'ouvrent quand la marque a une licence valide." },
];

const Mark = ({ on }: { on: boolean }) =>
  on ? (
    <><Check className="mx-auto h-4 w-4 text-success" aria-hidden /><span className="sr-only">Compris</span></>
  ) : (
    <><span aria-hidden className="text-ink-faint">–</span><span className="sr-only">Non compris</span></>
  );

const Heading = ({ title, lead }: { title: string; lead?: string }) => (
  <div className="mx-auto mb-8 max-w-2xl text-center">
    <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink md:text-3xl">{title}</h2>
    {lead && <p className="titan-lead mt-2">{lead}</p>}
  </div>
);

const PricingPage = () => {
  usePageMeta({
    title: "Tarifs · BrandID",
    description: `Création gratuite. Licence de publication à ${formatXof(LICENCE_PRICE)} par marque et par an, prix tout compris.`,
    robots: "index, follow",
  });

  return (
    <div className="min-h-screen bg-page">
      <PublicNavbar />

      <section className="titan-container pb-10 pt-10 text-center md:pt-16">
        <p className="inline-block rounded-full bg-brand-soft px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-ink">Tarifs en francs CFA</p>
        <h1 className="titan-h1 mx-auto mt-5 max-w-3xl">Créez gratuitement.<br />Payez à la publication.</h1>
        <p className="titan-lead mx-auto mt-5 max-w-xl">Une licence par marque publiée, pour un an. Le prix affiché est le prix payé.</p>
      </section>

      <section className="titan-container">
        <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
          {PLANS.map((p, i) => (
            <div key={p.name} className={`titan-card flex flex-col ${i === 1 ? "!border-2 !border-ink" : ""}`}>
              <p className={`self-start rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${i === 1 ? "bg-brand-soft text-brand-ink" : "bg-inset text-ink-soft"}`}>{p.tag}</p>
              <h2 className="mt-4 text-lg font-bold text-ink">{p.name}</h2>
              <p className="mt-2 text-4xl font-bold tracking-[-0.03em] text-ink">{p.price}</p>
              <p className="min-h-5 text-sm text-ink-soft">{p.unit}</p>
              <p className="mt-3 text-sm text-ink-soft">{p.desc}</p>
              <ul className="my-8 flex flex-col gap-3">
                {p.items.map(([Icon, label]) => (
                  <li key={label} className="flex items-center gap-3 text-sm text-ink">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-inset"><Icon className="h-4 w-4" aria-hidden /></span>
                    {label}
                  </li>
                ))}
              </ul>
              {i === 0 ? (
                <Link to="/register" className="titan-cta-ghost mt-auto w-full">Commencer gratuitement</Link>
              ) : (
                <a href={BETA_MAILTO} className="titan-cta-orange mt-auto w-full">Demander l'accès bêta</a>
              )}
            </div>
          ))}
        </div>

        <div className="mx-auto mt-4 grid max-w-4xl gap-4 md:grid-cols-3">
          {PACKS.map((p) => (
            <div key={p.name} className="titan-card flex flex-col items-start justify-between gap-4 !p-6">
              <div>
                <h2 className="text-base font-bold text-ink">Pack {p.name} · {p.brands} marques</h2>
                <p className="text-sm text-ink-soft"><span className="font-semibold text-ink">{formatXof(p.price)}</span> par an</p>
              </div>
              <a href={PACK_MAILTO} className="titan-cta-ghost w-full">Nous écrire</a>
            </div>
          ))}
          <div className="titan-card flex flex-col items-start justify-between gap-4 !p-6">
            <div>
              <h2 className="text-base font-bold text-ink">Premium Pack · plus de 15 marques</h2>
              <p className="text-sm text-ink-soft">Pour les grandes agences, sur devis.</p>
            </div>
            <a href={PREMIUM_MAILTO} className="titan-cta-ghost w-full">Nous contacter</a>
          </div>
        </div>
      </section>

      <section className="titan-container mt-16 md:mt-24">
        <Heading title="Le détail, ligne par ligne" />
        <div className="titan-card mx-auto max-w-4xl !p-4 md:!p-8">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th scope="col" className="py-2 text-left"><span className="sr-only">Fonction</span></th>
                <th scope="col" className="w-24 py-2 md:w-32">Création</th>
                <th scope="col" className="w-24 py-2 md:w-32">Licence</th>
              </tr>
            </thead>
            <tbody>
              {DETAIL.map(([group, rows]) => (
                <Fragment key={group}>
                  <tr><th scope="rowgroup" colSpan={3} className="pb-1 pt-6 text-left text-xs font-bold uppercase tracking-wide text-brand-ink">{group}</th></tr>
                  {rows.map(([label, free, paid]) => (
                    <tr key={label} className="border-b border-line">
                      <th scope="row" className="py-3 pr-3 text-left font-normal text-ink">{label}</th>
                      <td className="text-center"><Mark on={free} /></td>
                      <td className="text-center"><Mark on={paid} /></td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="titan-container mt-16 md:mt-24">
        <Heading title="Questions fréquentes" />
        <div className="titan-card mx-auto max-w-3xl !py-2">
          <Accordion type="single" collapsible>
            {FAQS.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="last:border-b-0">
                <AccordionTrigger className="min-h-11 text-left text-base font-semibold text-ink">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-ink-soft">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PricingPage;
