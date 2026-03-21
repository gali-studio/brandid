import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Accueil", href: "/" },
  { label: "Fonctionnalités", href: "/fonctionnalites" },
  { label: "Tarifs", href: "/pricing" },
  { label: "Blog", href: "/blog" },
];

const PublicNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-0 w-full z-[100] h-20 bg-[#fcf8f8]/80 backdrop-blur-[24px] flex justify-between items-center px-8">
        {/* Logo */}
        <button onClick={() => navigate("/")} className="text-2xl font-bold tracking-[-0.02em] text-foreground">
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
                className={`text-sm font-medium tracking-tight transition-colors ${
                  active
                    ? "text-primary-container font-semibold border-b-2 border-primary-container pb-1"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden sm:inline-flex text-sm font-medium text-foreground/70 hover:opacity-100 transition-opacity"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="bg-primary-container text-on-primary px-6 py-2.5 rounded-[14px] font-bold text-sm active:scale-95 transition-transform duration-200"
          >
            Register
          </Link>
          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl text-foreground/60 hover:bg-surface-container-high"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <>
          <div className="fixed inset-0 top-20 z-[98] bg-foreground/40" onClick={() => setOpen(false)} />
          <div className="fixed inset-y-0 left-0 top-20 z-[99] w-72 bg-surface-container-lowest p-4 animate-slideInLeft md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <button
                  key={l.href}
                  onClick={() => { navigate(l.href); setOpen(false); }}
                  className="flex w-full items-center px-4 py-3 text-sm font-medium text-foreground/60 hover:bg-surface-container-high rounded-xl transition-colors"
                >
                  {l.label}
                </button>
              ))}
              <div className="mt-4 pt-4">
                <button
                  onClick={() => { navigate("/login"); setOpen(false); }}
                  className="flex w-full items-center px-4 py-3 text-sm text-foreground/60 hover:bg-surface-container-high rounded-xl"
                >
                  Se connecter
                </button>
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
};

export default PublicNavbar;
