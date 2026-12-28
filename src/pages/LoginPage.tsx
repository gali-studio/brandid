import { useState, useEffect, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { safeRedirect, withRedirect } from "@/lib/redirect";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import AuthLayout from "@/components/auth/AuthLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useT } from "@/lib/i18n/LanguageContext";
import { getAuthError } from "@/lib/auth-errors";

const inputClass =
  "w-full rounded-full bg-inset border-[0.5px] border-line px-[18px] h-12 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-line-strong focus:bg-white transition-colors";
const labelClass =
  "block text-label font-medium uppercase tracking-wide text-ink-soft mb-1.5";

const LoginPage = () => {
  const t = useT("auth");
  usePageMeta({ title: t("login_title"), robots: "noindex, nofollow" });
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams.get("redirect"));
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "reset">("login");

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
      <h1 className="text-heading font-bold tracking-[-0.01em] text-ink text-center">
        {titles[mode]}
      </h1>
      <p className="mt-1 text-small text-ink-soft text-center">{subs[mode]}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className={labelClass} htmlFor="login-email">{t("email")}</label>
          <input
            id="login-email"
            type="email"
            className={inputClass}
            placeholder={t("placeholder_email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="email"
          />
        </div>

        {mode === "login" && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass + " mb-0"} htmlFor="login-password">{t("password")}</label>
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="text-xs font-medium text-brand-ink hover:underline"
              >
                {t("forgot")}
              </button>
            </div>
            <input
              id="login-password"
              type="password"
              className={inputClass}
              placeholder={t("placeholder_password")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="current-password"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-brand text-on-brand rounded-full px-6 min-h-12 py-2.5 text-sm font-semibold hover:bg-brand-hover active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
            <div className="h-px flex-1 bg-line" />
            <span className="text-label uppercase tracking-wide text-ink-faint">{t("or")}</span>
            <div className="h-px flex-1 bg-line" />
          </div>
          <button
            type="button"
            onClick={async () => {
              const { error } = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              });
              if (error) toast.error(getAuthError(error));
            }}
            className="w-full inline-flex items-center justify-center gap-2 bg-transparent text-ink border-[0.5px] border-line-strong rounded-full px-6 min-h-12 py-2.5 text-sm font-medium hover:border-line-strong hover:bg-line-soft transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            {t("google")}
          </button>
        </div>
      )}

      {mode === "reset" ? (
        <p className="mt-6 text-center">
          <button
            onClick={() => setMode("login")}
            className="text-xs font-medium text-brand-ink hover:underline"
          >
            {t("back_login")}
          </button>
        </p>
      ) : (
        <p className="mt-6 text-center text-xs text-ink-faint">
          {t("no_account")}{" "}
          <Link to={withRedirect("/register", redirect)} className="font-medium text-brand-ink hover:underline">
            {t("signup")}
          </Link>
        </p>
      )}
    </AuthLayout>
  );
};

export default LoginPage;
