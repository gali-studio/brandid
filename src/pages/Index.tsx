import { Link } from "react-router-dom";
import { Check, Component, Image, ListChecks, Palette, Shapes, Type } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import FinalCta from "@/components/public/FinalCta";
import BrandBookPreview from "@/components/public/BrandBookPreview";
import { usePageMeta } from "@/hooks/usePageMeta";

const STEPS = [
  {
    title: "Créez",
    desc: "Partez d'un modèle de 4 à 12 chapitres, puis remplissez chaque section : texte, images, couleurs, typographies, règles d'usage.",
  },
  {
    title: "Faites valider",
    desc: "Votre client reçoit un lien personnel. Il valide ou demande une modification, section par section, sans créer de compte.",
  },
  {
    title: "Publiez",
    desc: "La marque obtient un lien stable. Vous corrigez, tout le monde voit la bonne version. Mot de passe et date de fin si besoin.",
  },
];

const CONTENT = [
  { icon: Palette, title: "Couleurs", desc: "Valeurs, rôles et contraste de chaque teinte." },
  { icon: Type, title: "Typographies", desc: "Spécimens et hiérarchie des textes." },
  { icon: Image, title: "Logos et images", desc: "Fichiers rangés et téléchargeables." },
  { icon: ListChecks, title: "À faire, à éviter", desc: "Les règles d'usage, montrées côte à côte." },
  { icon: Shapes, title: "Icônes et motifs", desc: "La bibliothèque graphique de la marque." },
  { icon: Component, title: "Tokens", desc: "Les valeurs prêtes à transmettre aux développeurs." },
];

const CREATE = ["Brouillons illimités", "Modèles de brand book", "Bibliothèque d'assets", "Revue et validation par votre client"];
const PUBLISH = ["Un lien public par marque", "Mot de passe et date de fin", "Mises à jour pendant un an"];

const Index = () => {
  usePageMeta({
    title: "BrandId · Le brand book en ligne des agences et freelances",
    description:
      "Créez le brand book de vos clients, faites-le valider section par section et publiez-le avec un lien. Création gratuite.",
    robots: "index, follow",
  });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <section className="titan-container grid items-center gap-12 [&>*]:min-w-0 pb-16 pt-10 md:pb-24 md:pt-16 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <h1 className="titan-h1">
              Votre brand book.
              <br />
              En un lien.
            </h1>
            <p className="titan-lead mt-6 max-w-lg">
              Agences, studios, freelances : documentez l'identité de vos clients, faites-la valider sans chaîne
              d'emails, et livrez un lien toujours à jour plutôt qu'un PDF.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="titan-cta-orange">Créer un brand book</Link>
              <Link to="/fonctionnalites" className="titan-cta-ghost">Voir ce qu'il contient</Link>
            </div>
            <p className="mt-4 text-small text-ink-faint">Création gratuite, sans carte bancaire. Produit en bêta.</p>
          </div>
          <BrandBookPreview />
        </section>

        <section className="titan-container" aria-labelledby="parcours">
          <div className="titan-card">
            <h2 id="parcours" className="titan-h2 max-w-xl">Du premier chapitre au lien livré</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((s, i) => (
                <li key={s.title} className="border-t-2 border-ink pt-5">
                  <h3 className="text-heading font-bold text-ink">{i + 1}. {s.title}</h3>
                  <p className="mt-2 text-body text-ink-soft">{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="titan-container mt-16 md:mt-24" aria-labelledby="contenu">
          <h2 id="contenu" className="titan-h2 max-w-2xl">Tout ce que votre client demande après la livraison</h2>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {CONTENT.map((c) => (
              <li key={c.title} className="flex gap-4">
                <c.icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-ink" strokeWidth={1.75} aria-hidden />
                <div>
                  <h3 className="text-base font-semibold text-ink">{c.title}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{c.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="titan-container mt-16 md:mt-24" aria-labelledby="tarifs">
          <h2 id="tarifs" className="titan-h2">Créez gratuitement. Payez à la publication.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              { title: "Création", price: "Gratuit", items: CREATE },
              { title: "Publication", price: "Une licence par marque, à l'année", items: PUBLISH },
            ].map((p) => (
              <div key={p.title} className="titan-card">
                <h3 className="text-base font-semibold text-ink-soft">{p.title}</h3>
                <p className="mt-1 text-object font-bold text-ink">{p.price}</p>
                <ul className="mt-6 space-y-3">
                  {p.items.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-ink-soft">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-small text-ink-soft">
            Prix en F CFA, tout compris, communiqués au lancement.{" "}
            <Link to="/pricing" className="font-medium text-brand-ink hover:underline">Comprendre la licence</Link>
          </p>
        </section>

        <FinalCta />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
