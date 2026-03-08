import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import AuthLayout from "@/components/auth/AuthLayout";

const inputClass =
  "w-full rounded-lg border border-border bg-card px-3 py-[9px] text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors";
const labelClass =
  "block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-1.5";

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "reset">("login");

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!email) { toast.error("Email requis"); return; }

    if (mode === "reset") {
      setLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      setLoading(false);
      if (error) toast.error(error.message);
      else {
        toast.success("Lien de réinitialisation envoyé ✓");
        setMode("login");
      }
      return;
    }

    if (!password) { toast.error("Mot de passe requis"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      navigate("/dashboard");
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
  };

  const titles = { login: "Connexion", reset: "Mot de passe oublié" };
  const subs = {
    login: "Accédez à votre espace de travail",
    reset: "Entrez votre email pour recevoir un lien de réinitialisation.",
  };

  return (
    <AuthLayout>
      <h1
        style={{
          fontFamily: "'Instrument Sans', sans-serif",
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: "-0.01em",
          color: "hsl(var(--foreground))",
        }}
      >
        {titles[mode]}
      </h1>
      <p className="mt-1 text-[13px] text-muted-foreground">{subs[mode]}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className={labelClass}>Email</label>
          <input
            type="email"
            className={inputClass}
            placeholder="vous@agence.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {mode === "login" && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass + " mb-0"}>Mot de passe</label>
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                Oublié ?
              </button>
            </div>
            <input
              type="password"
              className={inputClass}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary px-4 py-[9px] text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 btn-press"
        >
          {loading
            ? "Chargement…"
            : mode === "login"
            ? "Se connecter →"
            : "Envoyer le lien →"}
        </button>
      </form>

      {mode === "reset" ? (
        <p className="mt-6 text-center">
          <button
            onClick={() => setMode("login")}
            className="text-[13px] font-semibold text-primary hover:underline"
          >
            ← Retour à la connexion
          </button>
        </p>
      ) : (
        <p className="mt-6 text-center text-[13px] text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            S'inscrire
          </Link>
        </p>
      )}
    </AuthLayout>
  );
};

export default LoginPage;
