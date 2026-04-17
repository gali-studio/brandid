import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import TopBar from "@/components/shared/TopBar";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { LogOut } from "lucide-react";

const AccountSettingsPage = () => {
  usePageMeta({ title: "Paramètres du compte", robots: "noindex, nofollow" });
  const navigate = useNavigate();
  const { user, subscription } = useUser();

  const [fullName, setFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) setFullName((user.user_metadata as any)?.full_name ?? "");
  }, [user]);

  const initials = (fullName || user?.email || "?").charAt(0).toUpperCase();

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (error) toast.error(error.message);
    else {
      // Sync profiles table
      if (user) {
        await supabase.from("profiles").update({ full_name: fullName }).eq("id", user.id);
      }
      toast.success("Profil mis à jour ✓");
    }
    setSavingProfile(false);
  };

  const handleChangeEmail = async () => {
    if (!newEmail.trim()) return toast.error("Email requis");
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) toast.error(error.message);
    else toast.success("Email de confirmation envoyé ✓");
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 8) return toast.error("8 caractères minimum");
    if (newPassword !== confirmPassword) return toast.error("Les mots de passe ne correspondent pas");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast.error(error.message);
    else {
      toast.success("Mot de passe modifié ✓");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const planLabel = (subscription?.plan ?? "starter").toUpperCase();

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar onUpgrade={() => navigate("/pricing")} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto px-8 pt-8 pb-16">
            <h1 className="text-3xl font-bold tracking-tight mb-8 text-foreground">
              Paramètres du compte
            </h1>

            {/* Profil */}
            <section className="bg-surface-container-lowest rounded-xl p-6 mb-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                {initials}
              </div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Nom</Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-2 mb-3"
                placeholder="Votre nom"
              />
              <Button onClick={handleSaveProfile} disabled={savingProfile} variant="outline" className="rounded-[14px]">
                Enregistrer
              </Button>
            </section>

            {/* Email */}
            <section className="bg-surface-container-lowest rounded-xl p-6 mb-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
              <h2 className="text-sm font-semibold text-foreground mb-3">Email</h2>
              <Input
                readOnly
                value={user?.email ?? ""}
                className="bg-surface-container-high text-muted-foreground mb-2"
              />
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Nouvel email"
                className="mb-3"
              />
              <Button onClick={handleChangeEmail} variant="outline" className="rounded-[14px]">
                Changer l'email
              </Button>
            </section>

            {/* Mot de passe */}
            <section className="bg-surface-container-lowest rounded-xl p-6 mb-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
              <h2 className="text-sm font-semibold text-foreground mb-3">Mot de passe</h2>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nouveau mot de passe"
                className="mb-2"
              />
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirmer"
                className="mb-3"
              />
              <Button onClick={handleChangePassword} variant="outline" className="rounded-[14px]">
                Changer
              </Button>
              <p className="text-xs text-muted-foreground/70 mt-3">
                Non applicable si vous avez créé votre compte via Google.
              </p>
            </section>

            {/* Plan & déco */}
            <section className="bg-surface-container-lowest rounded-xl p-6 mb-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
              <h2 className="text-sm font-semibold text-foreground mb-3">Plan & session</h2>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Plan actuel</span>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  {planLabel}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mb-4">
                Projets max : {subscription?.max_projects ?? "—"} · Membres max : {subscription?.max_collaborators ?? "—"}
              </div>
              <Button onClick={() => navigate("/pricing")} variant="outline" className="w-full rounded-[14px] mb-2">
                Voir les plans
              </Button>
              <Button
                onClick={handleSignOut}
                className="w-full mt-2 bg-surface-container-highest text-foreground hover:bg-surface-container-high rounded-[14px] gap-2"
              >
                <LogOut className="h-4 w-4" /> Se déconnecter
              </Button>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AccountSettingsPage;
