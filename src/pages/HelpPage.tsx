import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PageHero from "@/components/public/PageHero";
import { usePageMeta } from "@/hooks/usePageMeta";

const GROUPS = [
  {
    title: "Créer un brand book",
    faqs: [
      { q: "Comment créer un brand book ?", a: "Dans Mes marques, choisissez « Nouvelle marque ». Donnez un nom, choisissez le type de marque et un modèle, cochez vos chapitres et vos sections, puis créez. Vous arrivez directement dans l'éditeur." },
      { q: "Puis-je changer les chapitres du modèle ?", a: "Oui. Dans l'éditeur, « Modifier », en haut du plan, permet de renommer, déplacer, ajouter ou supprimer des chapitres et des sections, ou d'en reprendre un dans le catalogue." },
      { q: "Comment modifier le nom, le secteur, le pays ou la couleur ?", a: "Ouvrez la marque, puis « Plus d'actions » et « Identité et paramètres ». Le lien déjà partagé ne change pas." },
      { q: "Puis-je travailler sur téléphone ?", a: "Oui. L'éditeur, la revue et la publication fonctionnent sur téléphone. L'ordinateur reste plus confortable pour les longues sessions." },
    ],
  },
  {
    title: "Faire valider par le client",
    faqs: [
      { q: "Mon client doit-il créer un compte ?", a: "Non. Il ouvre le lien personnel que vous lui envoyez depuis « Envoyer en revue ». Ce lien est valable 30 jours et vous pouvez le désactiver." },
      { q: "Mon client peut-il modifier le brand book ?", a: "Non. Il valide une section, demande une modification ou laisse un commentaire. Vous seul modifiez le contenu." },
      { q: "Mon client peut-il télécharger les fichiers pendant la revue ?", a: "Seulement si la marque a une licence valide. Sans licence, il voit le nom et le format des fichiers, valide et commente." },
      { q: "Que se passe-t-il si je modifie une section déjà validée ?", a: "Elle repasse « À relire ». Votre client peut la valider de nouveau avec le même lien, tant qu'il est actif. Déplacer un bloc ou changer sa largeur ne remet pas la validation en cause." },
      { q: "Pourquoi une section n'apparaît-elle pas chez mon client ?", a: "Une section vide n'apparaît pas sur la page publique. Ajoutez au moins un bloc rempli." },
    ],
  },
  {
    title: "Publier et payer",
    faqs: [
      { q: "Qu'est-ce qui est gratuit ?", a: "Créer des brouillons, les modifier, les envoyer en revue et recueillir les validations de votre client. La licence ouvre le lien public, les téléchargements par le client et le PDF sans mention « Brouillon »." },
      { q: "Pourquoi mon PDF porte-t-il « Brouillon » ?", a: "La marque n'a pas de licence valide. Dès qu'elle est active, la mention disparaît." },
      { q: "Proposez-vous des packs ?", a: "Oui : Studio pour 5 marques (150 000 F CFA par an), Agence pour 15 marques (360 000 F CFA par an) et, au-delà, un Premium Pack sur devis. Écrivez à contact@brandid.online." },
      { q: "Comment publier ?", a: "Dans l'éditeur, « Publier » crée le lien public. Vous pouvez ajouter un mot de passe et une date de fin. Le lien reste le même quand vous modifiez le contenu." },
      { q: "Combien coûte BrandID ?", a: "La création et la revue sont gratuites. La licence coûte 35 000 F CFA par marque et par an, tout compris. Pendant la bêta, l'accès à la publication se fait sur invitation : écrivez à contact@brandid.online." },
      { q: "Que se passe-t-il à la fin d'une licence ?", a: "Le lien public reste en ligne 15 jours. Sans renouvellement, vos lecteurs voient ensuite une page d'expiration avec le nom de votre agence et l'email de contact renseigné dans le menu de votre agence, « Mon agence ». Votre contenu est conservé." },
      { q: "Quels moyens de paiement seront acceptés ?", a: "Au lancement, en F CFA : en ligne par mobile money en Côte d'Ivoire, et sur facture dans les autres pays." },
    ],
  },
  {
    title: "Compte",
    faqs: [
      { q: "Comment supprimer mon compte ?", a: "Dans les réglages, onglet « Sécurité », saisissez le nom de votre espace de travail. Le compte est effacé 30 jours après ; vous reconnecter avant annule la suppression. Les liens publiés restent en ligne pendant ce délai." },
      { q: "Je ne reçois pas l'email de confirmation.", a: "Regardez dans les courriers indésirables, puis demandez un nouvel envoi. Si rien n'arrive, écrivez à product@brandid.online." },
    ],
  },
];

const HelpPage = () => {
  usePageMeta({ title: "Aide · BrandID", description: "Réponses aux questions fréquentes sur la création, la validation et la publication d'un brand book.", robots: "index, follow" });
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const groups = GROUPS.map((g) => ({ ...g, faqs: g.faqs.filter((f) => !q || `${f.q} ${f.a}`.toLowerCase().includes(q)) })).filter((g) => g.faqs.length);

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <PageHero title="Comment pouvons-nous vous aider ?">
          <label htmlFor="help-search" className="sr-only">Rechercher dans l'aide</label>
          <input
            id="help-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher : lien, mot de passe, revue…"
            className="h-12 w-full max-w-lg rounded-full border border-line-strong bg-white px-5 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none"
          />
        </PageHero>
        <div className="titan-container space-y-4">
          {groups.map((g) => (
            <section key={g.title} className="titan-card grid gap-6 lg:grid-cols-[1fr_2fr]">
              <h2 className="text-heading font-bold text-ink">{g.title}</h2>
              <div className="divide-y divide-line">
                {g.faqs.map((f) => (
                  <details key={f.q} className="group" open={!!q}>
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-body font-semibold text-ink [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <ChevronDown className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <p className="max-w-2xl pb-4 text-body text-ink-soft">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          {groups.length === 0 && (
            <p className="titan-card text-body text-ink-soft">Aucune réponse pour « {search} ». Écrivez-nous, nous vous répondrons.</p>
          )}
          <section className="titan-card flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-heading font-bold text-ink">Vous débutez ?</h2>
              <p className="mt-1 text-body text-ink-soft">Suivez la prise en main, ou écrivez à product@brandid.online.</p>
            </div>
            <Link to="/documentation" className="titan-cta-ghost shrink-0">Prise en main</Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HelpPage;
