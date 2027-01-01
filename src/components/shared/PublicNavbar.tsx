import Logo from "@/components/brand/Logo";
import ThemeSwitch from "@/components/shared/ThemeSwitch";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const navLinks = [
  { label: "Fonctionnalités", href: "/fonctionnalites" },
  { label: "Tarifs", href: "/pricing" },
  { label: "Modèles", href: "/templates" },
  { label: "Blog", href: "/blog" },
];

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
        aria-label="Navigation principale"
        className="sticky top-0 z-50 w-full bg-page/95 backdrop-blur border-b border-line flex items-center justify-between px-4 md:px-10 h-[68px]"
      >
        {/* Logo */}
        <Logo />

        {/* Center links — desktop */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((l) => {
            const active = location.pathname === l.href;
            return (
              <Link
                key={l.href}
                to={l.href}
                aria-current={active ? "page" : undefined}
                className="tab-line h-[68px] transition-colors"
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <ThemeSwitch className="hidden lg:inline-flex" />
          {signedIn ? (
            <Link
              to="/dashboard"
              className="inline-flex h-11 md:h-10 items-center px-5 text-sm font-semibold text-white bg-ink rounded-full hover:opacity-85 transition-opacity"
            >
              Mes marques
            </Link>
          ) : (
            <>
          <Link
            to="/login"
            className="hidden sm:inline-flex h-11 md:h-10 items-center px-5 text-sm font-medium text-ink rounded-full border-[0.5px] border-line-strong hover:border-line-strong hover:bg-line-soft transition-colors"
          >
            Se connecter
          </Link>
          <Link
            to="/register"
            className="inline-flex h-11 md:h-10 items-center px-5 text-sm font-semibold text-white bg-ink rounded-full hover:opacity-85 transition-opacity"
          >
            Créer un compte
          </Link>
            </>
          )}
          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="flex md:hidden h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-line-soft"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <>
          <div className="fixed inset-0 top-[68px] z-40 bg-black/30" onClick={() => setOpen(false)} />
          <div className="fixed inset-y-0 left-0 top-[68px] z-50 w-72 bg-white p-4 animate-slideInLeft md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <button
                  key={l.href}
                  onClick={() => { navigate(l.href); setOpen(false); }}
                  className="flex w-full items-center px-4 py-3 text-sm font-medium text-ink-soft hover:bg-line-soft hover:text-ink rounded-2xl transition-colors"
                >
                  {l.label}
                </button>
              ))}
              <button
                onClick={() => { navigate(signedIn ? "/dashboard" : "/login"); setOpen(false); }}
                className="mt-4 flex w-full items-center px-4 py-3 text-sm text-ink-soft hover:bg-line-soft rounded-2xl"
              >
                {signedIn ? "Mes marques" : "Se connecter"}
              </button>
              <ThemeSwitch className="mt-4 self-start" />
            </nav>
          </div>
        </>
      )}
    </>
  );
};

export default PublicNavbar;
