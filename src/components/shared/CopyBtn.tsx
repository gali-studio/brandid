import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface CopyBtnProps {
  value: string;
  label?: string;
  small?: boolean;
  className?: string;
}

const CopyBtn = ({ value, label, small, className }: CopyBtnProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border border-border transition-colors",
        small ? "px-2 py-0.5 text-[10px]" : "px-3 py-1.5 text-[12px]",
        copied
          ? "bg-success/10 border-success/30 text-success font-semibold"
          : "bg-secondary text-foreground hover:bg-secondary/80 font-medium",
        className
      )}
    >
      {copied ? (
        <>
          <Check className={cn(small ? "h-2.5 w-2.5" : "h-3 w-3")} />
          Copié
        </>
      ) : (
        <>
          <Copy className={cn(small ? "h-2.5 w-2.5" : "h-3 w-3")} />
          {label || "Copier"}
        </>
      )}
    </button>
  );
};

export default CopyBtn;
