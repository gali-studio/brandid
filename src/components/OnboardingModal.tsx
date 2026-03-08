import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const steps = [
  {
    emoji: "🎨",
    title: "Bienvenue sur BrandId",
    desc: "BrandId transforme vos chartes en brand books web interactifs, accessibles depuis un simple lien.",
  },
  {
    emoji: "◈",
    title: "Créez votre premier projet",
    desc: "En 4 étapes : nommez, choisissez un template, invitez l'équipe, publiez. Moins de 5 minutes.",
  },
  {
    emoji: "↗",
    title: "Partagez un lien, pas un PDF",
    desc: "Générez un lien pour chaque client. Trackez qui consulte quoi, depuis quel outil.",
  },
  {
    emoji: "✦",
    title: "Fonctionnalités Pro",
    desc: "Live CDN Links, Analytics, Mode Présentation. Essai gratuit 14 jours.",
  },
];

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
}

const OnboardingModal = ({ open, onClose }: OnboardingModalProps) => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  if (!open) return null;

  const isLast = step === steps.length - 1;

  const handleNext = () => {
    if (isLast) {
      localStorage.setItem("brandid_onboarding_done", "true");
      onClose();
      navigate("/dashboard");
    } else {
      setStep(step + 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("brandid_onboarding_done", "true");
    onClose();
  };

  const current = steps[step];

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={handleSkip} />
      <div className="relative w-full max-w-[440px] rounded-2xl border border-border bg-card p-8 shadow-2xl animate-scaleIn">
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-accent text-[32px]">
            {current.emoji}
          </div>
          <h2 className="text-[20px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
            {current.title}
          </h2>
          <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed max-w-[340px] mx-auto">
            {current.desc}
          </p>
        </div>

        <Button
          onClick={handleNext}
          className={`w-full h-10 text-[13px] font-semibold ${
            isLast
              ? "bg-foreground text-background hover:bg-foreground/90"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          {isLast ? "Commencer →" : "Suivant →"}
        </Button>

        {/* Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-5">
          {steps.map((_, i) => (
            <div
              key={i}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === step ? 20 : 6,
                backgroundColor: i === step ? "hsl(var(--primary))" : "hsl(var(--border))",
              }}
            />
          ))}
        </div>

        <button
          onClick={handleSkip}
          className="block mx-auto mt-3 text-[12px] text-muted-foreground/50 hover:text-muted-foreground transition-colors"
        >
          Passer cette intro
        </button>
      </div>
    </div>
  );
};

export default OnboardingModal;
