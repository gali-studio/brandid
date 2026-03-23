import { Download } from "lucide-react";
import { toast } from "sonner";

interface LogoRendererProps {
  primaryColor: string;
  projectName: string;
}

const formats = ["SVG", "PNG", "PDF", "EPS"];

const LogoRenderer = ({ primaryColor, projectName }: LogoRendererProps) => {
  const initial = projectName.charAt(0).toUpperCase();

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Light bg */}
        <div className="flex items-center justify-center rounded-[14px] bg-surface-container-low p-10">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl text-[28px] font-bold text-white" style={{ backgroundColor: primaryColor }}>
            {initial}
          </div>
        </div>
        {/* Dark bg */}
        <div className="flex items-center justify-center rounded-[14px] bg-inverse-surface p-10">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl ring-2 text-[28px] font-bold" style={{ "--tw-ring-color": primaryColor, color: primaryColor } as any}>
            {initial}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        {formats.map((fmt) => (
          <button
            key={fmt}
            onClick={() => toast.info(`Téléchargement ${fmt} en cours…`)}
            className="flex items-center gap-1 rounded-[14px] bg-surface-container-highest px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-surface-container-high transition-colors"
          >
            <Download className="h-3 w-3" /> {fmt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LogoRenderer;
