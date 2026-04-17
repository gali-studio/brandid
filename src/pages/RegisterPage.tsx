import { useState, useEffect, useMemo, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useT } from "@/lib/i18n/LanguageContext";
import { getAuthError } from "@/lib/auth-errors";

const inputClass =
  "w-full rounded-[14px] bg-surface-container-low px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary-container/30 focus:outline-none transition-colors";
const labelClass =
  "block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-1.5";

type Strength = { score: 0 | 1 | 2 | 3 | 4; label: string; color: string };

function getPasswordStrength(pw: string): Strength {
  const hasDigit = /\d/.test(pw);
  if (pw.length === 0) return { score: 0, label: "", color: "bg-surface-container-high" };
  if (pw.length < 5) return { score: 1, label: "Faible", color: "bg-red-400" };
  if (pw.length < 8) return { score: 2, label: "Moyen", color: "bg-amber-400" };
  if (pw.length < 12 || !hasDigit) return { score: 3, label: "Fort", color: "bg-green-400" };
  return { score: 4, label: "Très fort", color: "bg-green-600" };
}

const RegisterPage = () => {
  const t = useT("auth");
  usePageMeta({ title: t("register_title"), robots: "noindex, nofollow" });
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect");
  const navigate = useNavigate();

  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cguChecked, setCguChecked] = useState(false);
  const [loading, setLoading] = useState(false);

  const [showEmailConfirm, setShowEmailConfirm] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  // Redirect already-authenticated users away from /register
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) navigate(redirect || "/dashboard", { replace: true });
    });
  }, [navigate, redirect]);

  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const i = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(i);
  }, [resendCooldown]);

  const isValid =
    fullname.trim().length > 1 &&
    /^\S+@\S+\.\S+$/.test(email) &&
    password.length >= 8 &&
    cguChecked;

  const handleRegister = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!isValid || loading) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullname },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setLoading(false);
      toast.error(getAuthError(error));
      return;
    }

    if (data.user) {
      const workspaceName = `${fullname.split(" ")[0]} Workspace`;
      await supabase.from("profiles").upsert({ id: data.user.id, full_name: fullname });
      const { error: wsError } = await supabase
        .from("workspaces")
        .insert({ name: workspaceName, owner_id: data.user.id });
      if (wsError && !wsError.message.includes("duplicate")) {
        console.error("[Register] workspace creation failed:", wsError.message);
      }
    }

    setLoading(false);

    // If session is active (auto-confirm), go to dashboard directly
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      toast.success("Bienvenue sur BrandId !");
      navigate(redirect || "/dashboard?onboarding=true");
    } else {
      setShowEmailConfirm(true);
      setResendCooldown(60);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) toast.error(getAuthError(error));
    else {
      toast.success("Email renvoyé ✓");
      setResendCooldown(60);
    }
  };

  const handleGoogle = async () => {
    const { error } = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (error) toast.error(error.message);
  };

  // Email confirm screen
  if (showEmailConfirm) {
    return (
      <AuthLayout>
        <div className="text-center">
          <Mail className="mx-auto mb-4 h-12 w-12 text-primary-container" strokeWidth={1.5} />
          <h1
            style={{
              fontFamily: "'Instrument Sans', sans-serif",
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: "-0.01em",
              color: "hsl(var(--foreground))",
            }}
          >
            Vérifiez votre email
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Un lien a été envoyé à <span className="font-medium text-foreground">{email}</span>.
            Cliquez dessus pour activer votre compte.
          </p>

          <button
            onClick={handleResend}
            disabled={resendCooldown > 0}
            className="mt-6 w-full rounded-[14px] bg-surface-container-highest px-6 py-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-surface-container-high disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendCooldown > 0
              ? `Renvoyer dans ${resendCooldown}s`
              : "Renvoyer l'email"}
          </button>

          <button
            onClick={() => setShowEmailConfirm(false)}
            className="mt-3 block w-full text-[12px] text-muted-foreground/70 hover:text-foreground transition-colors"
          >
            Changer d'adresse email
          </button>
        </div>
      </AuthLayout>
    );
  }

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
        className="text-center"
      >
        Créer votre compte
      </h1>
      <p className="mt-1 text-center text-[13px] text-muted-foreground">
        Gratuit · 2 brand books · Sans carte bancaire
      </p>

      {/* Google */}
      <button
        type="button"
        onClick={handleGoogle}
        className="mt-6 w-full flex items-center justify-center gap-2 rounded-[14px] bg-surface-container-highest px-6 py-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-surface-container-high"
      >
        <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
        Continuer avec Google
      </button>

      <div className="flex items-center gap-3 my-5">
        <div className="h-px flex-1 bg-surface-container-high" />
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">ou</span>
        <div className="h-px flex-1 bg-surface-container-high" />
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="fullname">Prénom ou nom d'agence</label>
          <input
            id="fullname"
            type="text"
            className={inputClass}
            placeholder="Gali Studio"
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className={inputClass}
            placeholder="vous@agence.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            className={inputClass}
            placeholder="Minimum 8 caractères"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />

          {/* Password strength indicator */}
          <div className="mt-2 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((seg) => (
                <div
                  key={seg}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    seg <= strength.score ? strength.color : "bg-surface-container-high"
                  }`}
                />
              ))}
            </div>
            {strength.label && (
              <span className="text-[10px] font-medium text-muted-foreground tabular-nums w-16 text-right">
                {strength.label}
              </span>
            )}
          </div>
        </div>

        {/* CGU */}
        <label className="flex items-start gap-2 text-[12px] text-muted-foreground cursor-pointer select-none">
          <input
            type="checkbox"
            checked={cguChecked}
            onChange={(e) => setCguChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-primary-container shrink-0"
          />
          <span>
            J'accepte les{" "}
            <Link to="/cgu" className="text-foreground underline underline-offset-2 hover:text-primary">
              CGU
            </Link>{" "}
            et la{" "}
            <Link to="/privacy" className="text-foreground underline underline-offset-2 hover:text-primary">
              Politique de confidentialité
            </Link>
          </span>
        </label>

        <button
          type="submit"
          disabled={!isValid || loading}
          className="w-full rounded-[14px] bg-gradient-to-br from-primary to-primary-container px-6 py-3 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
        >
          {loading ? "Création…" : "Créer mon compte"}
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted-foreground">
        Déjà un compte ?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Se connecter →
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
