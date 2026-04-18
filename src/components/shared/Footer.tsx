import { Link } from "react-router-dom";

/**
 * Titan Pro footer — fond identique à la page (#EDEDEC), épuré.
 */
const Footer = () => (
  <footer className="bg-[#EDEDEC] py-10 px-6 md:px-10 mt-8">
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6 md:gap-4 justify-between items-start md:items-center">
      {/* Left — Brand */}
      <div className="flex flex-col gap-1">
        <span className="text-sm font-bold text-[#1A1A18]">BrandId</span>
        <span className="text-xs text-[#9E9A97]">
          Par{" "}
          <a
            href="https://galistudioci.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#1A1A18] transition-colors"
          >
            Gali Studio
          </a>{" "}
          · Abidjan, CI
        </span>
      </div>

      {/* Center — Legal links */}
      <div className="flex flex-wrap items-center gap-6 text-xs text-[#9E9A97]">
        <Link to="/cgu" className="hover:text-[#1A1A18] transition-colors">CGU</Link>
        <Link to="/confidentialite" className="hover:text-[#1A1A18] transition-colors">Confidentialité</Link>
        <Link to="/mentions-legales" className="hover:text-[#1A1A18] transition-colors">Mentions légales</Link>
        <Link to="/changelog" className="hover:text-[#1A1A18] transition-colors">Changelog</Link>
      </div>

      {/* Right — Social */}
      <div className="flex items-center gap-6 text-xs text-[#9E9A97]">
        <a
          href="https://www.linkedin.com/company/galistudioci"
          target="_blank"
          rel="noreferrer"
          className="hover:text-[#1A1A18] transition-colors"
        >
          LinkedIn
        </a>
        <a
          href="https://instagram.com/galistudio"
          target="_blank"
          rel="noreferrer"
          className="hover:text-[#1A1A18] transition-colors"
        >
          Instagram
        </a>
        <a
          href="mailto:brandid@galistudioci.com"
          className="hover:text-[#1A1A18] transition-colors"
        >
          Contact
        </a>
      </div>
    </div>

    <div className="max-w-5xl mx-auto mt-6 pt-4 text-[11px] text-[#9E9A97]">
      © 2026 BrandId · Tous droits réservés
    </div>
  </footer>
);

export default Footer;
