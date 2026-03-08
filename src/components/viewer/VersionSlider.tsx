import { useState, useRef, useCallback } from "react";
import { X, GripVertical } from "lucide-react";

interface VersionSliderProps {
  assetName: string;
  oldVersion: { label: string; date: string; size: string; uploader: string; color: string };
  newVersion: { label: string; date: string; size: string; uploader: string; color: string };
  onClose: () => void;
  onRestore: () => void;
  onKeep: () => void;
}

const VersionSlider = ({ assetName, oldVersion, newVersion, onClose, onRestore, onKeep }: VersionSliderProps) => {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current || !dragging.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setPos(pct);
  }, []);

  const onMouseDown = () => {
    dragging.current = true;
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const onMouseUp = () => {
      dragging.current = false;
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-foreground/50 backdrop-blur-sm">
      <div className="w-[680px] max-h-[90vh] rounded-2xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-[15px] font-bold text-foreground">Comparaison de versions</h2>
            <p className="text-[12px] text-muted-foreground mt-0.5">Glisser le séparateur pour comparer</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Slider area */}
        <div ref={containerRef} className="relative h-[320px] mx-6 my-4 rounded-xl overflow-hidden select-none" style={{ cursor: dragging.current ? "col-resize" : "default" }}>
          {/* Old (full background) */}
          <div className="absolute inset-0 bg-secondary flex items-center justify-center">
            <div className="text-center">
              <div className="h-20 w-20 rounded-2xl bg-muted-foreground/10 mx-auto mb-3 flex items-center justify-center">
                <span className="text-[28px] font-bold text-muted-foreground">{assetName.charAt(0)}</span>
              </div>
              <span className="inline-flex rounded-full bg-muted-foreground/15 px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{oldVersion.label}</span>
            </div>
          </div>

          {/* New (clipped) */}
          <div
            className="absolute inset-0 bg-background flex items-center justify-center"
            style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          >
            <div className="text-center">
              <div className="h-20 w-20 rounded-2xl bg-primary/10 mx-auto mb-3 flex items-center justify-center">
                <span className="text-[28px] font-bold text-primary">{assetName.charAt(0)}</span>
              </div>
              <span className="inline-flex rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">{newVersion.label}</span>
            </div>
          </div>

          {/* Separator */}
          <div className="absolute top-0 bottom-0 w-0.5 bg-foreground" style={{ left: `${pos}%`, transform: "translateX(-50%)" }}>
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-6 w-6 rounded-full bg-foreground flex items-center justify-center cursor-col-resize shadow-lg"
              onMouseDown={onMouseDown}
            >
              <GripVertical className="h-3 w-3 text-background" />
            </div>
          </div>
        </div>

        {/* Version info */}
        <div className="grid grid-cols-2 gap-4 px-6 pb-4">
          <div className="rounded-lg bg-secondary/50 p-3">
            <p className="text-[11px] font-bold text-muted-foreground mb-1">{oldVersion.label}</p>
            <p className="text-[10px] text-muted-foreground">{oldVersion.date} · {oldVersion.size}</p>
            <p className="text-[10px] text-muted-foreground">{oldVersion.uploader}</p>
          </div>
          <div className="rounded-lg bg-primary/5 p-3 border border-primary/10">
            <p className="text-[11px] font-bold text-foreground mb-1">{newVersion.label}</p>
            <p className="text-[10px] text-muted-foreground">{newVersion.date} · {newVersion.size}</p>
            <p className="text-[10px] text-muted-foreground">{newVersion.uploader}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-border">
          <button
            onClick={onRestore}
            className="rounded-lg border border-border px-4 py-2 text-[12px] font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Restaurer {oldVersion.label}
          </button>
          <button
            onClick={onKeep}
            className="rounded-lg bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Garder {newVersion.label}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VersionSlider;
