import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const navLinks = [
  { label: "Fonctionnalités", href: "/fonctionnalites" },
  { label: "Tarifs", href: "/pricing" },
  { label: "Templates", href: "/templates" },
  { label: "Blog", href: "/blog" },
];

/**
 * Titan Pro navbar — invisible (fond identique à la page #EDEDEC).
 * Pas de border-bottom, pas de shadow, pas de blur.
 */
const PublicNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  return (
    <>
      <nav
        className="sticky top-0 z-50 w-full bg-[#EDEDEC] flex items-center justify-between px-6 md:px-10 py-4"
      >
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="text-base font-bold text-[#1A1A18] tracking-[-0.01em]"
        >
          BrandId
        </button>

        {/* Center links — desktop */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((l) => {
            const active = location.pathname === l.href;
            return (
              <Link
                key={l.href}
                to={l.href}
                className={`text-sm font-normal transition-colors ${
                  active ? "text-[#1A1A18] font-medium" : "text-[#6B6967] hover:text-[#1A1A18]"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {signedIn ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center px-5 py-2 text-sm font-semibold text-white bg-[#1A1A18] rounded-full hover:opacity-85 transition-opacity"
            >
              Mes marques
            </Link>
          ) : (
            <>
          <Link
            to="/login"
            className="hidden sm:inline-flex items-center px-5 py-2 text-sm font-medium text-[#1A1A18] rounded-full border-[0.5px] border-[rgba(0,0,0,0.10)] hover:border-[rgba(0,0,0,0.16)] hover:bg-[rgba(0,0,0,0.02)] transition-colors"
          >
            Se connecter
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#FF5A1F] to-[#FFA94D] rounded-full shadow-[0_8px_24px_-8px_rgba(255,90,31,0.55)] hover:from-[#F04B14] hover:to-[#FF9933] active:scale-[0.97] transition-all"
          >
            Commencer
          </Link>
            </>
          )}
          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-full text-[#6B6967] hover:bg-[rgba(0,0,0,0.04)]"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <>
          <div className="fixed inset-0 top-[64px] z-40 bg-black/30" onClick={() => setOpen(false)} />
          <div className="fixed inset-y-0 left-0 top-[64px] z-50 w-72 bg-white p-4 animate-slideInLeft md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <button
                  key={l.href}
                  onClick={() => { navigate(l.href); setOpen(false); }}
                  className="flex w-full items-center px-4 py-3 text-sm font-medium text-[#6B6967] hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1A1A18] rounded-2xl transition-colors"
                >
                  {l.label}
                </button>
              ))}
              <button
                onClick={() => { navigate(signedIn ? "/dashboard" : "/login"); setOpen(false); }}
                className="mt-4 flex w-full items-center px-4 py-3 text-sm text-[#6B6967] hover:bg-[rgba(0,0,0,0.04)] rounded-2xl"
              >
                {signedIn ? "Mes marques" : "Se connecter"}
              </button>
            </nav>
          </div>
        </>
      )}
    </>
  );
};

export default PublicNavbar;
