import TopBar from "@/components/shared/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Bell, Shield, CreditCard, LogOut } from "lucide-react";
import { useState } from "react";

const tabs = [
  { id: "profile", label: "Profil", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Sécurité", icon: Shield },
  { id: "billing", label: "Facturation", icon: CreditCard },
];

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-4xl px-4 py-8 lg:px-6">
        <div className="mb-8 animate-slideUp">
          <h1 className="font-display text-2xl font-bold text-foreground">Paramètres</h1>
          <p className="text-sm text-muted-foreground">Gérez votre compte et vos préférences</p>
        </div>

        <div className="flex gap-8">
          {/* Sidebar */}
          <nav className="hidden sm:flex w-48 shrink-0 flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  activeTab === tab.id
                    ? "bg-secondary text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
            <button className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/5 mt-4">
              <LogOut className="h-4 w-4" />
              Déconnexion
            </button>
          </nav>

          {/* Content */}
          <div className="flex-1 animate-slideUp">
            {activeTab === "profile" && (
              <div className="rounded-xl border border-border bg-card p-6 space-y-6">
                <h2 className="font-display text-lg font-semibold text-foreground">Profil</h2>
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <span className="font-display text-xl font-bold text-primary">JD</span>
                  </div>
                  <Button variant="secondary" size="sm">Changer la photo</Button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Prénom</Label>
                    <Input defaultValue="Jean" />
                  </div>
                  <div className="space-y-2">
                    <Label>Nom</Label>
                    <Input defaultValue="Dupont" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Email</Label>
                    <Input defaultValue="jean@entreprise.com" type="email" />
                  </div>
                </div>
                <Button variant="premium">Sauvegarder</Button>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-display text-lg font-semibold text-foreground mb-4">Notifications</h2>
                <p className="text-sm text-muted-foreground">Configuration des notifications bientôt disponible.</p>
              </div>
            )}

            {activeTab === "security" && (
              <div className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-display text-lg font-semibold text-foreground mb-4">Sécurité</h2>
                <p className="text-sm text-muted-foreground">Gestion du mot de passe et 2FA bientôt disponible.</p>
              </div>
            )}

            {activeTab === "billing" && (
              <div className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-display text-lg font-semibold text-foreground mb-4">Facturation</h2>
                <p className="text-sm text-muted-foreground">Gestion de l'abonnement bientôt disponible.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
