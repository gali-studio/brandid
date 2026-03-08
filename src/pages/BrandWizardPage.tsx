import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ArrowRight, Check, Palette, Users, Settings, Sparkles } from "lucide-react";

const steps = [
  { id: 1, label: "Projet", icon: Settings },
  { id: 2, label: "Template", icon: Palette },
  { id: 3, label: "Accès", icon: Users },
  { id: 4, label: "Confirmer", icon: Check },
];

const templates = [
  { id: "minimal", name: "Minimal", desc: "Clean et épuré", color: "#E8A838" },
  { id: "corporate", name: "Corporate", desc: "Professionnel et structuré", color: "#3B82F6" },
  { id: "creative", name: "Créatif", desc: "Coloré et expressif", color: "#EC4899" },
  { id: "tech", name: "Tech", desc: "Moderne et innovant", color: "#8B5CF6" },
];

const BrandWizardPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [projectName, setProjectName] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("minimal");

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-2xl px-4 py-12">
        {/* Stepper */}
        <div className="flex items-center justify-center gap-2 mb-12">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition-all ${
                  step >= s.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {step > s.id ? <Check className="h-4 w-4" /> : s.id}
              </div>
              <span className={`hidden sm:inline text-sm ${step >= s.id ? "text-foreground" : "text-muted-foreground"}`}>
                {s.label}
              </span>
              {i < steps.length - 1 && (
                <div className={`h-px w-8 ${step > s.id ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="animate-scaleIn">
          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h2 className="font-display text-xl font-bold text-foreground">Créer un nouveau projet</h2>
                <p className="text-sm text-muted-foreground">Commençons par les informations de base</p>
              </div>
              <div className="space-y-2">
                <Label>Nom du projet</Label>
                <Input
                  placeholder="Ex: Ma marque"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Description (optionnel)</Label>
                <Input placeholder="Décrivez brièvement votre marque" />
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="font-display text-xl font-bold text-foreground">Choisissez un template</h2>
                <p className="text-sm text-muted-foreground">Un point de départ pour votre brand book</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTemplate(t.id)}
                    className={`rounded-xl border-2 p-6 text-left transition-all ${
                      selectedTemplate === t.id
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:border-primary/30"
                    }`}
                  >
                    <div
                      className="mb-3 h-3 w-12 rounded-full"
                      style={{ backgroundColor: t.color }}
                    />
                    <p className="font-display font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="font-display text-xl font-bold text-foreground">Accès et membres</h2>
                <p className="text-sm text-muted-foreground">Invitez des collaborateurs</p>
              </div>
              <div className="space-y-2">
                <Label>Inviter par email</Label>
                <Input placeholder="email@exemple.com" />
              </div>
              <p className="text-xs text-muted-foreground">
                Vous pourrez ajouter plus de membres après la création.
              </p>
            </div>
          )}

          {/* Step 4 */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-success/10">
                  <Check className="h-6 w-6 text-success" />
                </div>
                <h2 className="font-display text-xl font-bold text-foreground">Tout est prêt !</h2>
                <p className="text-sm text-muted-foreground">Vérifiez et créez votre projet</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Projet</span>
                  <span className="text-sm font-medium text-foreground">{projectName || "Sans nom"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Template</span>
                  <span className="text-sm font-medium text-foreground capitalize">{selectedTemplate}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-10 flex justify-between">
          <Button
            variant="ghost"
            onClick={() => step === 1 ? navigate("/dashboard") : setStep(step - 1)}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            {step === 1 ? "Annuler" : "Retour"}
          </Button>
          {step < 4 ? (
            <Button variant="premium" onClick={() => setStep(step + 1)} className="gap-2">
              Continuer <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="premium" onClick={() => navigate("/dashboard")} className="gap-2">
              <Check className="h-4 w-4" /> Créer le projet
            </Button>
          )}
        </div>
      </main>
    </div>
  );
};

export default BrandWizardPage;
