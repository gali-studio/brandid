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
      <nav className="sticky top-0 z-[100] h-14 bg-card border-b border-border" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto flex h-full max-w-[1080px] items-center justify-between px-6 md:px-8">
          {/* Logo */}
          <button onClick={() => navigate("/")} className="flex items-center gap-0.5">
            <span className="text-[18px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>brand</span>
            <span className="text-[18px] font-bold text-primary" style={{ letterSpacing: "-0.01em" }}>id</span>
            <span className="hidden sm:inline ml-1.5 text-[11px] text-muted-foreground">· Brand Books</span>
          </button>

          {/* Center links — desktop */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => {
              const active = location.pathname === l.href;
              return (
                <Link
                  key={l.href}
                  to={l.href}
                  className="text-[13px] pb-0.5 transition-colors"
                  style={{
                    color: active ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))",
                    borderBottom: active ? "2px solid hsl(var(--primary))" : "2px solid transparent",
                  }}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-foreground bg-transparent border border-border rounded-lg hover:border-primary hover:text-primary transition-colors"
              style={{ borderWidth: "0.5px" }}
            >
              Se connecter
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-primary-foreground bg-primary rounded-lg hover:opacity-90 transition-opacity"
            >
              Commencer gratuitement →
            </Link>
            {/* Mobile hamburger */}
            <button
              onClick={() => setOpen(!open)}
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-x-0 top-14 z-[99] bg-card border-b border-border shadow-lg md:hidden animate-slideUp">
          <nav className="p-3 space-y-1">
            {navLinks.map((l) => (
              <button
                key={l.href}
                onClick={() => { navigate(l.href); setOpen(false); }}
                className="flex w-full items-center px-3 py-2.5 text-[14px] font-medium text-muted-foreground hover:bg-secondary/50 rounded-lg"
              >
                {l.label}
              </button>
            ))}
            <div className="pt-2 border-t border-border mt-2">
              <button
                onClick={() => { navigate("/login"); setOpen(false); }}
                className="flex w-full items-center px-3 py-2.5 text-[14px] text-muted-foreground hover:bg-secondary/50 rounded-lg"
              >
                Se connecter
              </button>
            </div>
          </nav>
        </div>
      )}
      {open && (
        <div className="fixed inset-0 top-14 z-[98] bg-foreground/20 backdrop-blur-sm md:hidden" onClick={() => setOpen(false)} />
      )}
    </>
  );
};

export default PublicNavbar;
