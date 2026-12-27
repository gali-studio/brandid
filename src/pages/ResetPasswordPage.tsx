import { usePageMeta } from "@/hooks/usePageMeta";
import { useState, useEffect, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import AuthLayout from "@/components/auth/AuthLayout";
import { getAuthError } from "@/lib/auth-errors";

const inputClass =
  "w-full rounded-xl bg-surface-container-low px-3 py-[9px] text-sm text-foreground placeholder:text-muted-foreground focus:ring-1 focus:ring-primary-container focus:outline-none transition-colors";
const labelClass =
  "block text-label font-semibold uppercase tracking-wide text-muted-foreground mb-1.5";

const ResetPasswordPage = () => {
  usePageMeta({ title: "Nouveau mot de passe", robots: "noindex, nofollow" });
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    // Check for recovery event from the URL hash
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const type = hashParams.get("type");
    if (type === "recovery") {
      setIsRecovery(true);
    }

    // Also listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!password) {
      toast.error("Veuillez entrer un mot de passe");
      return;
    }
    if (password.length < 8) {
      toast.error("Minimum 8 caractères");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      toast.error(getAuthError(error));
    } else {
      toast.success("Mot de passe mis à jour avec succès !");
      navigate("/dashboard");
    }
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-[370px] mx-auto flex flex-col gap-5">
        <div className="text-center mb-2">
          <h1 className="text-heading font-bold text-foreground tracking-tight">
            Nouveau mot de passe
          </h1>
          <p className="text-small text-muted-foreground mt-1">
            {isRecovery
              ? "Entrez votre nouveau mot de passe ci-dessous."
              : "Vérifiez votre email pour le lien de réinitialisation, puis définissez votre nouveau mot de passe ici."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div>
            <label className={labelClass} htmlFor="new-password">Nouveau mot de passe</label>
            <input
              id="new-password"
              autoComplete="new-password"
              type="password"
              className={inputClass}
              placeholder="8 caractères minimum"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              minLength={8}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="confirm-password">Confirmer le mot de passe</label>
            <input
              id="confirm-password"
              autoComplete="new-password"
              type="password"
              className={inputClass}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-brand px-6 py-3 text-small font-semibold text-on-brand hover:opacity-90 transition-colors disabled:opacity-60 active:scale-95"
          >
            {loading ? "Mise à jour…" : "Mettre à jour le mot de passe"}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
