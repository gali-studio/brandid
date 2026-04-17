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

const RegisterPage = () => {
  const t = useT("auth");
  usePageMeta({ title: t("register_title"), robots: "noindex, nofollow" });
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect");
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect already-authenticated users away from /register
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) navigate(redirect || "/dashboard", { replace: true });
    });
  }, [navigate, redirect]);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!email || !password || !name) return;
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setLoading(false);
      toast.error(getAuthError(error));
      return;
    }

    // Auto-create workspace + profile for new user
    if (data.user) {
      const workspaceName =
        workspace.trim() || `Agence de ${name.split(" ")[0]}`;

      // Upsert profile first (trigger may have created it already)
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: name,
      });

      // Create workspace — ignore duplicate if already exists
      const { error: wsError } = await supabase
        .from("workspaces")
        .insert({ name: workspaceName, owner_id: data.user.id });

      if (wsError && !wsError.message.includes("duplicate")) {
        console.error("[Register] workspace creation failed:", wsError.message);
        // Don't block — useUser fallback will handle it
      }
    }

    setLoading(false);

    // If session is active (auto-confirm), go to dashboard directly
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      toast.success("Bienvenue sur BrandId !");
      navigate(redirect || "/dashboard");
    } else {
      toast.success(t("register_success"));
      navigate(redirect || "/login");
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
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
        {t("register_title")}
      </h1>
      <p className="mt-1 text-[13px] text-muted-foreground">
        {t("register_sub")}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className={labelClass}>{t("name")}</label>
          <input
            type="text"
            className={inputClass}
            placeholder={t("placeholder_name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div>
          <label className={labelClass}>{t("workspace")}</label>
          <input
            type="text"
            className={inputClass}
            placeholder={t("placeholder_workspace")}
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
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
        <div>
          <label className={labelClass}>{t("password")}</label>
          <input
            type="password"
            className={inputClass}
            placeholder={t("placeholder_password_min")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-[14px] bg-gradient-to-br from-primary to-primary-container px-6 py-3 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 active:scale-95"
        >
          {loading ? t("creating") : t("btn_register")}
        </button>
      </form>

      {/* Google OAuth */}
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
            if (error) toast.error(error.message);
          }}
          className="w-full flex items-center justify-center gap-2 rounded-[14px] bg-surface-container-highest px-6 py-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-surface-container-high"
        >
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          {t("google")}
        </button>
      </div>

      <p className="mt-6 text-center text-[13px] text-muted-foreground">
        {t("has_account")}{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          {t("signin")}
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
