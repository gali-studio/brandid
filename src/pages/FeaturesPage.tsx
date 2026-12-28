import { Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PageHero from "@/components/public/PageHero";
import FinalCta from "@/components/public/FinalCta";
import { usePageMeta } from "@/hooks/usePageMeta";

// N'annoncer ici que ce qui existe dans le produit (décision D10).
const GROUPS = [
  {
    title: "Créer",
    lead: "Une structure prête, que vous adaptez à chaque marque.",
    items: [
      { name: "Quatre modèles", desc: "Adaptés à huit types de marque, du SaaS à la grande distribution. Vous cochez chapitres et sections avant de commencer, puis vous modifiez quand vous voulez." },
      { name: "Des blocs pour chaque sujet", desc: "Texte, image, vidéo, couleurs, typographie, à faire et à éviter, tokens, espacement, élévation, accessibilité, icônes, illustrations." },
      { name: "Bibliothèque de fichiers", desc: "Logos, images et documents rangés par marque, exportables en ZIP." },
      { name: "Mode présentation", desc: "Parcourez le brand book en plein écran, face au client." },
    ],
  },
  {
    title: "Faire valider",
    lead: "Un avis clair par section, au lieu d'un fil d'emails.",
    items: [
      { name: "Lien personnel de revue", desc: "Un lien par réviseur, valable 30 jours, que vous pouvez couper à tout moment." },
      { name: "Valider, corriger, commenter", desc: "Votre client répond section par section, sans créer de compte." },
      { name: "Suivi de l'avancement", desc: "Vous voyez ce qui est validé et ce qui reste à reprendre." },
    ],
  },
  {
    title: "Publier",
    lead: "Un lien stable, qui montre toujours la bonne version.",
    items: [
      { name: "Page publique", desc: "Lisible sur téléphone et ordinateur, en thème clair ou sombre." },
      { name: "Accès maîtrisé", desc: "Mot de passe et date de fin en option. Dépubliez quand vous le souhaitez." },
    ],
  },
];

const FeaturesPage = () => {
  usePageMeta({
    title: "Fonctionnalités · BrandID",
    description: "Créer, faire valider et publier un brand book en ligne : ce que BrandID permet aujourd'hui.",
    robots: "index, follow",
  });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <PageHero title="Ce que vous pouvez faire dès aujourd'hui" lead="BrandID suit le chemin réel d'une livraison : construire la charte, obtenir l'accord du client, partager la version finale.">
          <Link to="/templates" className="titan-cta-ghost">Voir les modèles</Link>
        </PageHero>
        <div className="titan-container space-y-4">
          {GROUPS.map((g) => (
            <section key={g.title} className="titan-card grid gap-8 lg:grid-cols-[1fr_2fr]">
              <div>
                <h2 className="titan-h2">{g.title}</h2>
                <p className="mt-3 text-body text-ink-soft">{g.lead}</p>
              </div>
              <dl className="divide-y divide-line">
                {g.items.map((f) => (
                  <div key={f.name} className="py-4 first:pt-0 last:pb-0 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-6">
                    <dt className="text-base font-semibold text-ink">{f.name}</dt>
                    <dd className="mt-1 text-body text-ink-soft sm:mt-0">{f.desc}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
};

export default FeaturesPage;
