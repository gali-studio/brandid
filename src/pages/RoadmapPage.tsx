import { Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PageHero from "@/components/public/PageHero";
import { usePageMeta } from "@/hooks/usePageMeta";

const STAGES = [
  {
    title: "Disponible en bêta",
    dot: "bg-success",
    items: [
      { name: "Revue client par lien", desc: "Validation, demande de modification et commentaires, section par section." },
      { name: "Publication par lien stable", desc: "Mot de passe et date de fin en option, vérifiés côté serveur." },
      { name: "Éditeur sur téléphone", desc: "Remplir, faire valider et publier depuis un mobile." },
    ],
  },
  {
    title: "En cours",
    dot: "bg-ink",
    items: [{ name: "Licence par marque en F CFA", desc: "Création et revue gratuites. Licence annuelle pour livrer : en ligne par mobile money en Côte d'Ivoire, sur facture ailleurs." }],
  },
];

const RoadmapPage = () => {
  usePageMeta({ title: "Feuille de route · BrandID", description: "Ce qui est disponible et ce qui est en cours sur BrandID.", robots: "index, follow" });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <PageHero title="Où en est BrandID" lead="Le produit est en bêta. Nous n'annonçons que ce qui est livré ou réellement en chantier." />
        <div className="titan-container grid gap-4 lg:grid-cols-[2fr_1fr]">
          {STAGES.map((s) => (
            <section key={s.title} className="titan-card">
              <h2 className="flex items-center gap-3 text-heading font-bold text-ink">
                <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} aria-hidden /> {s.title}
              </h2>
              <ul className="mt-6 divide-y divide-line">
                {s.items.map((i) => (
                  <li key={i.name} className="py-4 first:pt-0 last:pb-0">
                    <h3 className="text-base font-semibold text-ink">{i.name}</h3>
                    <p className="mt-1 text-body text-ink-soft">{i.desc}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="titan-container mt-6 flex flex-wrap items-center gap-3">
          <a href="mailto:product@brandid.online?subject=Id%C3%A9e%20pour%20BrandId" className="titan-cta-ghost">Proposer une idée</a>
          <Link to="/changelog" className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-brand-ink hover:underline">Voir les nouveautés</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RoadmapPage;
