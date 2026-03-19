import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="bg-foreground text-primary-foreground" style={{ padding: "48px 0 24px" }}>
    <div className="mx-auto max-w-[1080px] px-6 md:px-8">
      {/* Grid 4 cols */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-8 mb-10">
        {/* Brand */}
        <div>
          <div className="text-[18px] font-bold mb-2">
            brand<span className="text-primary">id</span>
          </div>
          <p className="text-[13px] text-muted-foreground leading-relaxed max-w-[200px]">
            Pour les Agences, Créatifs & Freelances
          </p>
          <p className="text-[12px] text-muted-foreground/70 mt-2.5">
            Par{" "}
            <a href="https://galistudioci.com" target="_blank" rel="noreferrer" className="text-primary hover:underline">
              Gali Studio
            </a>{" "}
            · Abidjan, CI
          </p>
        </div>

        {/* Produit */}
        <div>
          <h5 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Produit</h5>
          <div className="flex flex-col gap-2">
            <Link to="/fonctionnalites" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Fonctionnalités</Link>
            <Link to="/pricing" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Tarifs</Link>
            <Link to="/changelog" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Changelog</Link>
            <Link to="/roadmap" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Roadmap</Link>
          </div>
        </div>

        {/* Ressources */}
        <div>
          <h5 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Ressources</h5>
          <div className="flex flex-col gap-2">
            <Link to="/documentation" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Documentation</Link>
            <Link to="/templates" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Templates</Link>
            <Link to="/blog" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Blog</Link>
            <Link to="/aide" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Aide</Link>
          </div>
        </div>

        {/* Légal */}
        <div>
          <h5 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Légal</h5>
          <div className="flex flex-col gap-2">
            <Link to="/cgu" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">CGU</Link>
            <Link to="/confidentialite" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Confidentialité</Link>
            <Link to="/mentions-legales" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors">Mentions légales</Link>
            <a href="mailto:brandid@galistudioci.com" className="text-[13px] text-muted-foreground hover:text-primary-foreground transition-colors mt-3">Contact</a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-muted-foreground/20 pt-6 flex flex-wrap justify-between gap-2">
        <span className="text-[12px] text-muted-foreground">© 2026 BrandId · Gali Studio · Abidjan, Côte d'Ivoire</span>
        <span className="text-[12px] text-muted-foreground">Paiement sécurisé via CinetPay 🔒</span>
      </div>
    </div>
  </footer>
);

export default Footer;
