import { forwardRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, BookOpen, UserPlus, Share2 } from "lucide-react";

const steps = [
  {
    Icon: CheckCircle2,
    fill: true,
    title: "Bienvenue dans BrandId !",
    text: "Votre workspace est prêt. Suivez ces 3 étapes pour créer et partager votre premier brand book.",
    cta: "Suivant →",
    action: "next" as const,
  },
  {
    Icon: BookOpen,
    fill: false,
    title: "Créez votre premier brand book",
    text: "Choisissez un template, remplissez vos sections, partagez un lien à votre client.",
    cta: "Créer maintenant",
    action: "create" as const,
    secondaryCta: "Voir la suite d'abord",
    secondaryAction: "next" as const,
  },
  {
    Icon: UserPlus,
    fill: false,
    title: "Invitez votre équipe",
    text: "Ajoutez des collaborateurs depuis les paramètres de chaque brand book.",
    cta: "Suivant →",
    action: "next" as const,
  },
  {
    Icon: Share2,
    fill: false,
    title: "Partagez avec votre client",
    text: "Publiez → copiez le lien → envoyez à votre client. Aucun compte requis de son côté.",
    cta: "C'est parti !",
    action: "done" as const,
  },
];

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
}

const OnboardingModal = forwardRef<HTMLDivElement, OnboardingModalProps>(({ open, onClose }, ref) => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  if (!open) return null;

  const current = steps[step];

  const finish = () => {
    localStorage.setItem("brandid_onboarding_done", "true");
    onClose();
  };

  const handleAction = (action: "next" | "create" | "done") => {
    if (action === "next") {
      setStep((s) => Math.min(s + 1, steps.length - 1));
    } else if (action === "create") {
      finish();
      navigate("/brand/new");
    } else {
      finish();
    }
  };

  return (
    <div ref={ref} className="fixed inset-0 z-[300] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
        onClick={finish}
      />
      <div className="relative w-full max-w-[520px] rounded-2xl bg-surface-container-lowest p-6 sm:p-8 shadow-[0_12px_40px_rgba(28,27,27,0.12)] animate-scaleIn">
        {/* Dots */}
        <div className="flex justify-center gap-2 mb-6 sm:mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step
                  ? "w-6 bg-primary-container"
                  : "w-2 bg-surface-container-highest"
              }`}
            />
          ))}
        </div>

        {/* Icon */}
        <div className="mx-auto mb-4 flex h-[64px] w-[64px] items-center justify-center rounded-full bg-primary-container/10">
          <current.Icon
            className="h-8 w-8 text-primary-container"
            strokeWidth={current.fill ? 2 : 1.75}
            fill={current.fill ? "currentColor" : "none"}
          />
        </div>

        <h2
          className="text-center text-[20px] sm:text-[22px] font-bold text-foreground mb-2"
          style={{ letterSpacing: "-0.01em" }}
        >
          {current.title}
        </h2>
        <p className="text-center text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed max-w-[400px] mx-auto mb-6">
          {current.text}
        </p>

        {/* CTAs */}
        <div className="space-y-2">
          <button
            onClick={() => handleAction(current.action)}
            className="w-full rounded-[14px] bg-gradient-to-br from-primary to-primary-container px-6 py-3 text-[13px] font-semibold text-on-primary transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            {current.cta}
          </button>
          {"secondaryCta" in current && current.secondaryCta && (
            <button
              onClick={() => handleAction(current.secondaryAction!)}
              className="w-full rounded-[14px] bg-transparent px-6 py-3 text-[13px] font-medium text-muted-foreground hover:bg-surface-container-low transition-colors"
            >
              {current.secondaryCta}
            </button>
          )}
        </div>

        {/* Skip */}
        <button
          onClick={finish}
          className="mt-4 block mx-auto text-[12px] text-muted-foreground/60 hover:text-foreground transition-colors"
        >
          Passer cette intro
        </button>
      </div>
    </div>
  );
});

OnboardingModal.displayName = "OnboardingModal";

export default OnboardingModal;
