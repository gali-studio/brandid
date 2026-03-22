import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import AuthLayout from "@/components/auth/AuthLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useT } from "@/lib/i18n/LanguageContext";

const inputClass =
  "w-full rounded-lg border border-border bg-card px-3 py-[9px] text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors";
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
      toast.error(error.message);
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
          className="w-full rounded-lg bg-primary px-4 py-[9px] text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? t("creating") : t("btn_register")}
        </button>
      </form>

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
