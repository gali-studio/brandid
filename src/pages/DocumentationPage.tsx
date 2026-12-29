import { Link } from "react-router-dom";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PageHero from "@/components/public/PageHero";
import { usePageMeta } from "@/hooks/usePageMeta";

const STEPS = [
  {
    id: "marque",
    title: "Créez la marque",
    body: ["Dans Mes marques, choisissez « Nouvelle marque ». Seul le nom est obligatoire : le secteur, le pays et la couleur se complètent plus tard.", "Choisissez ensuite le type de marque : il adapte les chapitres. Prenez le modèle Minimal pour une première livraison, Complet pour une charte de référence, puis cochez ce que vous gardez."],
  },
  {
    id: "plan",
    title: "Ajustez le plan",
    body: ["« Modifier », en haut du plan, vous laisse renommer, déplacer, ajouter ou supprimer des chapitres et des sections.", "Retirez ce qui ne sert pas à votre client : un plan court est plus facile à valider."],
  },
  {
    id: "blocs",
    title: "Remplissez les sections",
    body: ["Chaque section reçoit des blocs : texte, image, couleurs, typographie, à faire et à éviter, tokens, liens, fichiers. L'enregistrement est automatique.", "Les logos et documents à télécharger se rangent dans les Assets de la marque."],
  },
  {
    id: "revue",
    title: "Envoyez en revue",
    body: ["« Envoyer en revue » crée un lien personnel pour votre client, valable 30 jours. Il valide ou demande une modification section par section, sans compte.", "Vous recevez une notification à chaque réponse et voyez l'avancement dans l'éditeur."],
  },
  {
    id: "publication",
    title: "Publiez",
    body: ["« Publier » crée le lien public de la marque, avec mot de passe et date de fin en option. Seules les sections remplies apparaissent.", "Le lien ne change pas quand vous corrigez le contenu : votre client a toujours la bonne version."],
  },
];

const DocumentationPage = () => {
  usePageMeta({ title: "Prise en main · BrandID", description: "Créer, faire valider et publier un brand book avec BrandID, en cinq étapes.", robots: "index, follow" });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <PageHero title="Votre premier brand book, étape par étape" lead="Cinq étapes, dans l'ordre où vous les ferez." />
        <div className="titan-container grid gap-6 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Étapes" className="hidden lg:block">
            <ol className="sticky top-24 space-y-1">
              {STEPS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex min-h-9 items-center rounded-md px-3 text-small text-ink-soft hover:bg-white hover:text-ink">{i + 1}. {s.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          <ol className="titan-card divide-y divide-line">
            {STEPS.map((s, i) => (
              <li key={s.id} id={s.id} className="scroll-mt-24 py-8 first:pt-0 last:pb-0">
                <h2 className="text-heading font-bold text-ink">{i + 1}. {s.title}</h2>
                <div className="mt-3 max-w-2xl space-y-3 text-body text-ink-soft">
                  {s.body.map((p) => <p key={p}>{p}</p>)}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="titan-container mt-6 flex flex-wrap gap-3">
          <Link to="/brand/new" className="titan-cta-orange">Créer une marque</Link>
          <Link to="/aide" className="titan-cta-ghost">Questions fréquentes</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default DocumentationPage;
