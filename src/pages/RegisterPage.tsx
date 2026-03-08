import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import AuthLayout from "@/components/auth/AuthLayout";
import { usePageMeta } from "@/hooks/usePageMeta";

const inputClass =
  "w-full rounded-lg border border-border bg-card px-3 py-[9px] text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors";
const labelClass =
  "block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-1.5";

const RegisterPage = () => {
  usePageMeta({ title: "Inscription", robots: "noindex, nofollow" });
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

    // Create workspace if provided
    if (workspace && data.user) {
      const { error: wsError } = await supabase
        .from("workspaces")
        .insert({ name: workspace, owner_id: data.user.id });
      if (wsError) {
        toast.error(wsError.message);
      }
    }

    setLoading(false);
    toast.success("Vérifiez votre email pour confirmer votre compte.");
    navigate(redirect || "/login");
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
          color: "#0A0A0A",
        }}
      >
        Créer un compte
      </h1>
      <p className="mt-1 text-[13px] text-muted-foreground">
        Lancez votre premier brand book en 5 min
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className={labelClass}>Prénom & Nom</label>
          <input
            type="text"
            className={inputClass}
            placeholder="Jean Dupont"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div>
          <label className={labelClass}>Nom de l'agence</label>
          <input
            type="text"
            className={inputClass}
            placeholder="Studio Créatif"
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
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
        <div>
          <label className={labelClass}>Mot de passe</label>
          <input
            type="password"
            className={inputClass}
            placeholder="Min. 8 caractères"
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
          {loading ? "Création…" : "Créer mon compte →"}
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted-foreground">
        Déjà un compte ?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
