import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="bg-surface-container-low py-16 px-8">
    <div className="max-w-7xl mx-auto">
      {/* Grid 4 cols */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
        {/* Brand */}
        <div>
          <div className="font-black text-xl text-foreground">BrandId</div>
          <p className="text-foreground/60 text-sm max-w-[200px] leading-relaxed mt-3">
            Pour les Agences, Créatifs & Freelances
          </p>
          <p className="text-foreground/40 text-xs mt-4">
            Par{" "}
            <a href="https://galistudioci.com" target="_blank" rel="noreferrer" className="text-primary-container hover:underline">
              Gali Studio
            </a>{" "}
            · Abidjan, CI
          </p>
        </div>

        {/* Product */}
        <div>
          <h5 className="uppercase tracking-[0.05em] text-foreground font-bold text-sm mb-6">Product</h5>
          <div className="flex flex-col gap-3">
            <Link to="/fonctionnalites" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Fonctionnalités</Link>
            <Link to="/pricing" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Tarifs</Link>
            <Link to="/changelog" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Changelog</Link>
            <Link to="/roadmap" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Roadmap</Link>
          </div>
        </div>

        {/* Resources */}
        <div>
          <h5 className="uppercase tracking-[0.05em] text-foreground font-bold text-sm mb-6">Resources</h5>
          <div className="flex flex-col gap-3">
            <Link to="/documentation" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Documentation</Link>
            <Link to="/templates" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Templates</Link>
            <Link to="/blog" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Blog</Link>
            <Link to="/aide" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Aide</Link>
          </div>
        </div>

        {/* Legal */}
        <div>
          <h5 className="uppercase tracking-[0.05em] text-foreground font-bold text-sm mb-6">Legal</h5>
          <div className="flex flex-col gap-3">
            <Link to="/cgu" className="text-foreground/60 hover:text-foreground transition-colors text-sm">CGU</Link>
            <Link to="/confidentialite" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Confidentialité</Link>
            <Link to="/mentions-legales" className="text-foreground/60 hover:text-foreground transition-colors text-sm">Mentions légales</Link>
            <a href="mailto:brandid@galistudioci.com" className="text-primary-container transition-colors text-sm mt-4">Contact</a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-12 pt-8 bg-surface-container rounded-xl px-6 py-4 flex flex-wrap justify-between items-center gap-2">
        <span className="text-xs text-foreground/40">© 2026 BrandId · Gali Studio · Abidjan, Côte d'Ivoire</span>
        <span className="text-xs text-foreground/40">Paiement sécurisé via CinetPay 🔒</span>
      </div>
    </div>
  </footer>
);

export default Footer;
