import TopBar from "@/components/shared/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Bell, Shield, CreditCard, LogOut, Puzzle, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const settingsTabs = [
  { id: "profile", label: "Profil", icon: User },
  { id: "integrations", label: "Intégrations", icon: Puzzle },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Sécurité", icon: Shield },
  { id: "billing", label: "Facturation", icon: CreditCard },
];

interface Integration {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  tier: "starter" | "pro";
  connected: boolean;
  fields?: { key: string; label: string; placeholder: string }[];
}

const INTEGRATIONS: Integration[] = [
  { id: "figma", name: "Figma", emoji: "🎨", description: "Synchronisez vos composants design", color: "#F24E1E", tier: "pro", connected: false, fields: [{ key: "file_key", label: "Clé du fichier Figma", placeholder: "Ex: abc123..." }, { key: "team_id", label: "ID équipe", placeholder: "Ex: 12345" }] },
  { id: "canva", name: "Canva", emoji: "🖌", description: "Importez votre Brand Kit Canva", color: "#00C4CC", tier: "pro", connected: false },
  { id: "drive", name: "Google Drive", emoji: "📁", description: "Synchronisez un dossier Drive", color: "#4285F4", tier: "starter", connected: false, fields: [{ key: "folder_id", label: "ID du dossier Drive", placeholder: "Ex: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs" }] },
  { id: "slack", name: "Slack", emoji: "💬", description: "Notifications de validation", color: "#4A154B", tier: "starter", connected: false, fields: [{ key: "webhook", label: "URL Webhook", placeholder: "https://hooks.slack.com/..." }, { key: "channel", label: "Channel", placeholder: "#brand-updates" }] },
  { id: "notion", name: "Notion", emoji: "📝", description: "Exportez vos guidelines vers Notion", color: "#000000", tier: "pro", connected: false, fields: [{ key: "page_id", label: "ID de la page Notion", placeholder: "Ex: abc123..." }] },
  { id: "zapier", name: "Zapier", emoji: "⚡", description: "Automatisez vos workflows", color: "#FF4A00", tier: "starter", connected: false, fields: [{ key: "webhook", label: "URL Webhook Zapier", placeholder: "https://hooks.zapier.com/..." }] },
  { id: "adobe", name: "Adobe CC", emoji: "🔴", description: "Utilisez vos assets dans Creative Cloud", color: "#FF0000", tier: "pro", connected: false },
  { id: "webhook", name: "Custom Webhook", emoji: "🔗", description: "Envoyez des événements à votre API", color: "#6B7280", tier: "starter", connected: false, fields: [{ key: "url", label: "URL", placeholder: "https://api.example.com/hook" }, { key: "secret", label: "Secret HMAC", placeholder: "whsec_..." }] },
];

const EXPORTS = [
  { label: "⬇ Assets ZIP", format: "ZIP" },
  { label: "● Palette .ASE", format: "ASE" },
  { label: "T Variables CSS", format: "CSS" },
  { label: "◈ Brand Book PDF", format: "PDF" },
];

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  const [fieldValues, setFieldValues] = useState<Record<string, Record<string, string>>>({});

  const handleConnect = (id: string) => {
    const integ = integrations.find((i) => i.id === id);
    if (!integ) return;

    if (id === "adobe") {
      window.open("https://exchange.adobe.com/", "_blank");
      return;
    }

    if (["figma", "canva", "drive"].includes(id)) {
      toast(`Redirection OAuth ${integ.name}…`);
      setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, connected: true } : i));
      return;
    }

    // For field-based integrations
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, connected: true } : i));
    toast.success(`${integ.name} connecté`);
  };

  const handleDisconnect = (id: string) => {
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, connected: false } : i));
    toast(`Déconnecté de ${integrations.find((i) => i.id === id)?.name}`);
  };

  const handleTest = (id: string) => {
    const integ = integrations.find((i) => i.id === id);
    if (id === "slack") toast.success("Message de test envoyé ✓");
    else if (id === "zapier") toast.success("Webhook testé ✓");
    else if (id === "webhook") toast.success("Webhook Custom testé ✓");
    else if (id === "notion") toast("Export Notion en cours…");
    else if (id === "canva") toast("Sync Brand Kit en cours…");
    else if (id === "drive") toast("Sync du dossier en cours…");
    else if (id === "figma") toast("Sync Figma en cours…");
  };

  const setField = (integId: string, key: string, value: string) => {
    setFieldValues((prev) => ({
      ...prev,
      [integId]: { ...prev[integId], [key]: value },
    }));
  };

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
            {settingsTabs.map((tab) => (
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
                  <div className="space-y-2"><Label>Prénom</Label><Input defaultValue="Jean" /></div>
                  <div className="space-y-2"><Label>Nom</Label><Input defaultValue="Dupont" /></div>
                  <div className="space-y-2 sm:col-span-2"><Label>Email</Label><Input defaultValue="jean@entreprise.com" type="email" /></div>
                </div>
                <Button variant="premium">Sauvegarder</Button>
              </div>
            )}

            {activeTab === "integrations" && (
              <div className="space-y-6">
                {/* Integrations */}
                <div className="space-y-3">
                  <h2 className="font-display text-lg font-semibold text-foreground">Intégrations</h2>
                  {integrations.map((integ) => (
                    <div key={integ.id} className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl flex items-center justify-center text-[20px]" style={{ backgroundColor: integ.color + "15" }}>
                          {integ.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[13px] font-semibold text-foreground">{integ.name}</p>
                            {integ.tier === "pro" && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold text-accent-foreground">Pro</span>}
                          </div>
                          <p className="text-[11px] text-muted-foreground">{integ.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {integ.connected && (
                            <span className="text-[10px] font-medium text-success">● Connecté</span>
                          )}
                          {integ.connected ? (
                            <button
                              onClick={() => handleDisconnect(integ.id)}
                              className="rounded-lg bg-secondary px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-secondary/80 transition-colors"
                            >
                              Déconnecter
                            </button>
                          ) : (
                            <button
                              onClick={() => handleConnect(integ.id)}
                              className="rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:opacity-90"
                              style={{ backgroundColor: integ.color }}
                            >
                              Connecter
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Fields */}
                      {integ.connected && integ.fields && (
                        <div className="mt-3 pt-3 border-t border-border space-y-2">
                          {integ.fields.map((field) => (
                            <div key={field.key}>
                              <label className="text-[10px] font-medium text-muted-foreground mb-1 block">{field.label}</label>
                              <input
                                value={fieldValues[integ.id]?.[field.key] || ""}
                                onChange={(e) => setField(integ.id, field.key, e.target.value)}
                                placeholder={field.placeholder}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary"
                              />
                            </div>
                          ))}
                          <button
                            onClick={() => handleTest(integ.id)}
                            className="rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-secondary transition-colors mt-1"
                          >
                            {integ.id === "notion" ? "Exporter les guidelines →" : integ.id === "canva" ? "Sync Brand Kit →" : integ.id === "drive" ? "Sync le dossier →" : integ.id === "figma" ? "Sync Figma →" : "Tester"}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Exports */}
                <div className="space-y-3">
                  <h2 className="font-display text-lg font-semibold text-foreground">Exports</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {EXPORTS.map((exp) => (
                      <button
                        key={exp.format}
                        onClick={() => toast(`${exp.format} en cours de génération…`)}
                        className="rounded-xl border border-border bg-card p-3 flex items-center gap-2 text-[12px] font-medium text-foreground hover:bg-secondary/50 transition-colors"
                      >
                        <Download className="h-4 w-4 text-muted-foreground" />
                        {exp.label}
                      </button>
                    ))}
                  </div>
                </div>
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
