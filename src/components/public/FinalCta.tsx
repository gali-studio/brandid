import { Link } from "react-router-dom";

const FinalCta = () => (
  <section className="titan-container mt-16 md:mt-24">
    <div className="titan-card-dark flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 className="text-3xl font-bold md:text-4xl">Commencez par une marque.</h2>
        <p className="mt-3 text-base text-white/70">Création gratuite, sans carte bancaire. Vous payez à la publication.</p>
      </div>
      <Link to="/register" className="titan-cta-orange shrink-0">Créer un brand book</Link>
    </div>
  </section>
);

export default FinalCta;
