import { type ReactNode } from "react";
import { Link } from "react-router-dom";

/**
 * Titan Pro auth layout — page #EDEDEC, single white floating card centered.
 */
const AuthLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#EDEDEC] px-4 py-10">
      {/* Logo top */}
      <Link to="/" className="mb-6 text-base font-bold text-[#1A1A18]">
        BrandId
      </Link>

      {/* Card */}
      <div className="bg-white rounded-[28px] w-full max-w-[400px] p-10">
        {children}
      </div>

      {/* Footer link */}
      <Link
        to="/"
        className="mt-6 text-[11px] text-[#9E9A97] hover:text-[#1A1A18] transition-colors"
      >
        ← Retour à l'accueil
      </Link>
    </div>
  );
};

export default AuthLayout;
