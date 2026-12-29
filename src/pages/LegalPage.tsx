import { Link } from "react-router-dom";
import LegalDocument, { LegalMail, LegalSection } from "@/components/public/LegalDocument";
import { usePageMeta } from "@/hooks/usePageMeta";
import { CONTACT_EMAIL, EDITOR, PRODUCT_EMAIL } from "@/lib/contact";

const Mail = ({ to }: { to: string }) => (
  <a href={`mailto:${to}`} className="font-medium text-brand-ink hover:underline">{to}</a>
);

const LegalPage = () => {
  usePageMeta({ title: "Mentions légales · BrandID", description: "Mentions légales de BrandID.", robots: "index, follow" });

  return (
    <LegalDocument title="Mentions légales" version="29 décembre 2026">
      <LegalSection title="Éditeur">
        <p>Le site <strong>brandid.online</strong> et la marque BrandID sont édités par <strong>{EDITOR}</strong>.</p>
        <p>L'identité complète de l'éditeur est communiquée sur demande à <LegalMail />.</p>
      </LegalSection>
      <LegalSection title="Contact">
        <ul className="list-disc space-y-2 pl-5">
          <li>Question commerciale : <Mail to={CONTACT_EMAIL} /></li>
          <li>Aide et produit : <Mail to={PRODUCT_EMAIL} /></li>
          <li>Question juridique et données personnelles : <LegalMail /></li>
        </ul>
      </LegalSection>
      <LegalSection title="Hébergement">
        <p>Application web : Cloudflare. Base de données, fichiers et connexion : Supabase, région Europe.</p>
      </LegalSection>
      <LegalSection title="Propriété intellectuelle">
        <p>La marque BrandID, le site et ses éléments (textes, interfaces, logos, code) sont la propriété de {EDITOR}. Toute reproduction sans autorisation écrite est interdite.</p>
        <p>Les contenus publiés par les utilisateurs dans leurs brand books (logos, chartes, fichiers) restent la propriété de leurs auteurs ou de leurs clients.</p>
      </LegalSection>
      <LegalSection title="Données personnelles">
        <p>
          Voir la <Link to="/confidentialite" className="font-medium text-brand-ink hover:underline">politique de confidentialité</Link> et
          la page <Link to="/cookies" className="font-medium text-brand-ink hover:underline">Cookies</Link>. La loi ivoirienne n° 2013-450
          relative à la protection des données à caractère personnel s'applique.
        </p>
      </LegalSection>
      <LegalSection title="Droit applicable">
        <p>Les présentes mentions sont régies par le droit ivoirien.</p>
      </LegalSection>
    </LegalDocument>
  );
};

export default LegalPage;
