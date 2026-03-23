import { type ReactNode } from "react";
import { Link } from "react-router-dom";

const taglines = [
  "Votre charte.",
  "Vos clients.",
  "En un lien.",
  "En quelques minutes.",
  "Sans InDesign.",
];

const AuthLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left — Dark branding panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-inverse-surface">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-0">
          <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontWeight: 700, fontSize: 20, color: "#fff" }}>
            brand
          </span>
          <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontWeight: 700, fontSize: 20 }} className="text-primary">
            id
          </span>
        </Link>

        {/* Taglines */}
        <div className="flex flex-col gap-2">
          {taglines.map((line, i) => (
            <span
              key={i}
              className="animate-fadeIn"
              style={{
                fontFamily: "'Instrument Sans', sans-serif",
                fontWeight: 700,
                fontSize: 30,
                color: "#fff",
                letterSpacing: "-0.02em",
                animationDelay: `${i * 150}ms`,
                animationFillMode: "both",
              }}
            >
              {line}
            </span>
          ))}
        </div>

        {/* Avatars + social proof */}
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {["hsl(var(--primary))", "#7C3AED", "#0891B2"].map((bg, i) => (
              <div
                key={i}
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{ background: bg, boxShadow: "0 0 0 2px hsl(var(--inverse-surface))" }}
              >
                <span className="text-xs font-semibold text-white">
                  {["A", "M", "S"][i]}
                </span>
              </div>
            ))}
          </div>
          <span className="text-[13px] font-medium text-surface-container-highest">
            120+ agences
          </span>
        </div>
      </div>

      {/* Right — Form panel */}
      <div className="flex items-center justify-center px-6 py-12 bg-surface-container-low">
        <div className="w-full max-w-[360px]">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-0 mb-10">
            <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontWeight: 700, fontSize: 20 }} className="text-foreground">
              brand
            </span>
            <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontWeight: 700, fontSize: 20 }} className="text-primary">
              id
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
