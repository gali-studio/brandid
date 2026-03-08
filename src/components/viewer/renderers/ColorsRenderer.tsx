import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface ColorSwatch {
  name: string;
  hex: string;
  type?: string;
}

interface ColorsRendererProps {
  colors: ColorSwatch[];
}

const ColorsRenderer = ({ colors }: ColorsRendererProps) => {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopied(hex);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="grid grid-cols-4 gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(colors.length, 5)}, 1fr)` }}>
      {colors.map((c) => (
        <div key={c.hex + c.name} className="group">
          <div
            className="w-full aspect-square rounded-xl border border-border transition-transform group-hover:scale-[1.03]"
            style={{ backgroundColor: c.hex, minHeight: 110, maxHeight: 110, minWidth: 110 }}
          />
          <div className="mt-2">
            <p className="text-[12px] font-semibold text-foreground">{c.name}</p>
            {c.type && <p className="text-[10px] text-muted-foreground">{c.type}</p>}
            <button
              onClick={() => handleCopy(c.hex)}
              className={`mt-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                copied === c.hex
                  ? "bg-success/10 text-success"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {copied === c.hex ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
              {c.hex.toUpperCase()}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ColorsRenderer;
