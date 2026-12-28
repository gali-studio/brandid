import LegalDocument, { LegalMail, LegalSection } from "@/components/public/LegalDocument";
import { usePageMeta } from "@/hooks/usePageMeta";

/** À tenir à jour avec le code : chaque ligne correspond à une valeur réellement enregistrée. */
const STORED = [
  { what: "Session de connexion", why: "Vous garder connecté à votre compte", until: "Jusqu'à la déconnexion" },
  { what: "Accès à un brand book protégé", why: "Ne pas redemander le mot de passe à chaque page", until: "Jusqu'à la fermeture de l'onglet" },
  { what: "Thème clair ou sombre", why: "Retenir votre choix d'affichage", until: "Jusqu'à ce que vous l'effaciez" },
  { what: "Langue", why: "Afficher BrandID dans la bonne langue", until: "Jusqu'à ce que vous l'effaciez" },
  { what: "Messages déjà lus", why: "Ne pas réafficher l'accueil ni l'information donnée aux relecteurs", until: "Jusqu'à ce que vous l'effaciez" },
];

const CookiesPage = () => {
  usePageMeta({ title: "Cookies · BrandID", description: "Ce que BrandID enregistre dans votre navigateur, et pourquoi.", robots: "index, follow" });

  return (
    <LegalDocument title="Cookies" version="28 décembre 2026">
      <p className="text-body text-ink">
        BrandID n'utilise aucun cookie publicitaire. Le site enregistre dans votre navigateur ce qu'il lui faut pour fonctionner, rien de plus.
      </p>
      <LegalSection title="Ce que nous enregistrons">
        <dl className="divide-y divide-line border-y border-line">
          {STORED.map((s) => (
            <div key={s.what} className="grid gap-1 py-4 md:grid-cols-[1fr_1.4fr_1fr] md:gap-6">
              <dt className="font-semibold text-ink">{s.what}</dt>
              <dd>{s.why}</dd>
              <dd>{s.until}</dd>
            </div>
          ))}
        </dl>
        <p>Ces éléments sont nécessaires au service : ils ne demandent pas votre accord. Notre hébergeur peut aussi déposer un cookie technique de sécurité.</p>
      </LegalSection>
      <LegalSection title="Contenus d'autres services">
        <p>
          Un brand book peut contenir une vidéo YouTube ou Vimeo, et vous pouvez vous connecter avec Google. Ces services peuvent alors
          déposer leurs propres cookies, selon leurs règles.
        </p>
      </LegalSection>
      <LegalSection title="Les effacer">
        <p>Effacez les données de brandid.online dans les réglages de votre navigateur. Vous serez déconnecté et vos préférences seront remises à zéro.</p>
      </LegalSection>
      <LegalSection title="Une question">
        <p>Écrivez à <LegalMail />.</p>
      </LegalSection>
    </LegalDocument>
  );
};

export default CookiesPage;
