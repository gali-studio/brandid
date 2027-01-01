import { Link } from "react-router-dom";
import { Blocks, CircleCheck, FileStack, FolderOpen, Link2, Lock, MessageSquare, Play, RefreshCw, Send, Download, Printer, type LucideIcon } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import FinalCta from "@/components/public/FinalCta";
import BrandBookPreview from "@/components/public/BrandBookPreview";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatXof, LICENCE_PRICE } from "@/lib/payment";

// N'annoncer ici que ce qui existe dans le produit (décision D10).
const FACTS = [
  { value: formatXof(0), label: "pour créer et faire valider" },
  { value: "8", label: "types de marque couverts par les modèles" },
  { value: "30 jours", label: "de validité pour un lien de revue" },
  { value: "1 lien", label: "stable par marque publiée" },
];

const GROUPS: { tag: string; title: string; lead: string; items: [LucideIcon, string, string][] }[] = [
  {
    tag: "Créer",
    title: "Une structure prête, adaptée à chaque marque",
    lead: "Partez d'un modèle, cochez vos chapitres, puis remplissez. Vous changez le plan quand vous voulez.",
    items: [
      [FileStack, "Quatre modèles", "Adaptés à huit types de marque, du SaaS à la grande distribution."],
      [Blocks, "Des blocs pour chaque sujet", "Texte, image, vidéo, couleurs, typographie, à faire et à éviter, tokens, icônes, illustrations."],
      [FolderOpen, "Bibliothèque de fichiers", "Logos, images et documents rangés par marque, exportables en ZIP."],
      [Play, "Mode présentation", "Parcourez le brand book en plein écran, face au client."],
    ],
  },
  {
    tag: "Faire valider",
    title: "Un avis clair par section, pas un fil d'emails",
    lead: "Votre client voit sa marque se construire et répond au bon endroit, sans créer de compte.",
    items: [
      [Send, "Lien personnel de revue", "Un lien par réviseur, que vous pouvez couper à tout moment."],
      [MessageSquare, "Valider, corriger, commenter", "Section par section, depuis un téléphone ou un ordinateur."],
      [CircleCheck, "Suivi de l'avancement", "Vous voyez ce qui est validé et ce qui reste à reprendre."],
    ],
  },
  {
    tag: "Livrer, avec la licence",
    title: "Un lien qui montre toujours la bonne version",
    lead: "La licence ouvre la livraison : publication, téléchargements du client et PDF propre.",
    items: [
      [Link2, "Page publique", "Lisible sur téléphone et ordinateur, en thème clair ou sombre."],
      [Download, "Téléchargements par le client", "Il récupère les fichiers lui-même, sans vous les redemander."],
      [Printer, "PDF sans mention « Brouillon »", "Sans licence, chaque impression porte cette mention."],
      [Lock, "Accès maîtrisé", "Mot de passe et date de fin en option. Dépubliez quand vous le souhaitez."],
      [RefreshCw, "Mises à jour", "Vous corrigez, le lien ne change pas."],
    ],
  },
];

const AUDIENCES = [
  { title: "Freelances", desc: "Une licence par marque, quand vous la livrez.", price: `${formatXof(LICENCE_PRICE)} par an` },
  { title: "Studios et agences", desc: "Des packs de 5 ou 15 licences, à attribuer dans l'année.", price: `À partir de ${formatXof(150_000)} par an` },
  { title: "Grandes agences", desc: "Plus de 15 marques : le Premium Pack, établi avec vous.", price: "Sur devis" },
];

const FeaturesPage = () => {
  usePageMeta({
    title: "Fonctionnalités · BrandID",
    description: "Créer et faire valider un brand book gratuitement, puis le livrer en un lien avec une licence par marque.",
    robots: "index, follow",
  });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <section className="titan-container pb-10 pt-10 text-center md:pt-16">
          <h1 className="titan-h1 mx-auto max-w-4xl">Livrez une marque, pas un PDF.</h1>
          <p className="titan-lead mx-auto mt-5 max-w-2xl">BrandID suit le chemin d'une livraison : construire la charte, obtenir l'accord du client, mettre la version finale entre ses mains.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="titan-cta-orange">Créer un brand book</Link>
            <Link to="/pricing" className="titan-cta-ghost">Voir les tarifs</Link>
          </div>
        </section>

        <div className="titan-container mx-auto max-w-3xl">
          <BrandBookPreview />
        </div>

        <section className="titan-container mt-16 md:mt-24" aria-label="En bref">
          <dl className="titan-card-dark grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-sm text-white/70">{f.label}</dt>
                <dd className="text-3xl font-bold tracking-[-0.02em] text-white">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {GROUPS.map((g, i) => (
          <section key={g.tag} className="titan-container mt-16 grid items-start gap-8 md:mt-24 lg:grid-cols-2 lg:gap-16">
            <div className={i % 2 ? "lg:order-2" : ""}>
              <p className="inline-block rounded-full bg-brand-soft px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-ink">{g.tag}</p>
              <h2 className="titan-h2 mt-4">{g.title}</h2>
              <p className="titan-lead mt-4">{g.lead}</p>
            </div>
            <ul className="titan-card divide-y divide-line !py-2">
              {g.items.map(([Icon, name, desc]) => (
                <li key={name} className="flex gap-4 py-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-inset text-ink"><Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden /></span>
                  <div>
                    <h3 className="text-base font-semibold text-ink">{name}</h3>
                    <p className="mt-1 text-sm text-ink-soft">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="titan-container mt-16 md:mt-24" aria-labelledby="pour-qui">
          <h2 id="pour-qui" className="titan-h2 text-center">Pour qui livre des marques</h2>
          <div className="cells mt-8 md:grid-cols-3">
            {AUDIENCES.map((a) => (
              <div key={a.title} className="p-6 md:p-8">
                <h3 className="text-heading text-ink">{a.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{a.desc}</p>
                <p className="mt-6 text-base font-semibold text-ink">{a.price}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center">
            <Link to="/templates" className="inline-flex min-h-11 items-center text-sm font-medium text-brand-ink hover:underline">Voir les modèles</Link>
          </p>
        </section>

        <FinalCta />
      </main>
      <Footer />
    </div>
  );
};

export default FeaturesPage;
