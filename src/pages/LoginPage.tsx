import { useState, useEffect, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import AuthLayout from "@/components/auth/AuthLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useT } from "@/lib/i18n/LanguageContext";
import { getAuthError } from "@/lib/auth-errors";

const inputClass =
  "w-full rounded-[14px] bg-surface-container-low px-3 py-[9px] text-sm text-foreground placeholder:text-muted-foreground focus:ring-1 focus:ring-primary-container focus:outline-none transition-colors";
const labelClass =
  "block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-1.5";

const LoginPage = () => {
  const t = useT("auth");
  usePageMeta({ title: t("login_title"), robots: "noindex, nofollow" });
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect");
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "reset">("login");

  // Redirect already-authenticated users away from /login
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) navigate(redirect || "/dashboard", { replace: true });
    });
  }, [navigate, redirect]);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!email) { toast.error(t("email_required")); return; }

    if (mode === "reset") {
      setLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setLoading(false);
      if (error) toast.error(getAuthError(error));
      else {
        toast.success(t("reset_sent"));
        setMode("login");
      }
      return;
    }

    if (!password) { toast.error(t("password_required")); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(getAuthError(error));
    } else {
      navigate(redirect || "/dashboard");
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
  };

  const titles = { login: t("login_title"), reset: t("reset_title") };
  const subs = { login: t("login_sub"), reset: t("reset_sub") };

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
          <label className={labelClass}>{t("email")}</label>
          <input
            type="email"
            className={inputClass}
            placeholder={t("placeholder_email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {mode === "login" && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass + " mb-0"}>{t("password")}</label>
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                {t("forgot")}
              </button>
            </div>
            <input
              type="password"
              className={inputClass}
              placeholder={t("placeholder_password")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-[14px] bg-gradient-to-br from-primary to-primary-container px-6 py-3 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 active:scale-95"
        >
          {loading
            ? t("btn_loading")
            : mode === "login"
            ? t("btn_login")
            : t("btn_reset")}
        </button>
      </form>

      {mode === "login" && (
        <div className="mt-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px flex-1 bg-surface-container-high" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{t("or")}</span>
            <div className="h-px flex-1 bg-surface-container-high" />
          </div>
          <button
            type="button"
            onClick={async () => {
              const { error } = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              });
              if (error) toast.error(getAuthError(error));
            }}
            className="w-full flex items-center justify-center gap-2 rounded-[14px] bg-surface-container-highest px-6 py-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-surface-container-high"
          >
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            {t("google")}
          </button>
        </div>
      )}

      {mode === "reset" ? (
        <p className="mt-6 text-center">
          <button
            onClick={() => setMode("login")}
            className="text-[13px] font-semibold text-primary hover:underline"
          >
            {t("back_login")}
          </button>
        </p>
      ) : (
        <p className="mt-6 text-center text-[13px] text-muted-foreground">
          {t("no_account")}{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            {t("signup")}
          </Link>
        </p>
      )}
    </AuthLayout>
  );
};

export default LoginPage;
