import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Diamond, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface Section {
  id: string;
  title: string;
  approved: boolean;
  comments: number;
}

interface Chapter {
  id: string;
  title: string;
  icon: string;
  sections: Section[];
}

interface ViewerSidebarProps {
  slug: string;
  projectName: string;
  primaryColor: string;
  sector?: string | null;
  chapters: Chapter[];
  activeSectionId: string | null;
  onSectionClick: (sectionId: string) => void;
  variant?: "desktop" | "mobile";
}

const ViewerSidebar = ({
  slug, projectName, primaryColor, sector, chapters,
  activeSectionId, onSectionClick, variant = "desktop",
}: ViewerSidebarProps) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    () => Object.fromEntries(chapters.map((c) => [c.id, true]))
  );

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <aside className={cn(
      "flex flex-col bg-white overflow-y-auto",
      variant === "desktop" ? "hidden md:flex w-[260px] shrink-0 m-3 rounded-[24px] max-h-[calc(100vh-80px)]" : "flex w-full h-full"
    )}>
      {/* Header */}
      <div className="p-4 bg-[#F5F4F2] rounded-t-[24px]">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-[14px] text-[13px] font-bold text-white shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            {projectName.charAt(0)}
          </div>
          <div>
            <p className="text-[13px] font-semibold text-foreground">{projectName}</p>
            {sector && <p className="text-[11px] text-muted-foreground">{sector}</p>}
          </div>
        </div>
      </div>

      {/* Chapters */}
      <nav className="flex-1 p-2 space-y-0.5">
        {chapters.map((ch) => (
          <div key={ch.id}>
            <button
              onClick={() => toggle(ch.id)}
              className="flex w-full items-center justify-between rounded-[14px] px-2.5 py-2 text-[12px] font-semibold text-foreground hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-[13px]">{ch.icon}</span>
                {ch.title}
              </div>
              {expanded[ch.id] ? <ChevronDown className="h-3 w-3 text-muted-foreground" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
            </button>

            {expanded[ch.id] && (
              <div className="ml-[22px] space-y-0.5">
                {ch.sections.map((sec) => {
                  const active = activeSectionId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => onSectionClick(sec.id)}
                      className={cn(
                        "relative flex w-full items-center gap-2 rounded-r-[14px] px-2.5 py-1.5 text-[12px] transition-colors",
                        active
                          ? "bg-primary/[0.06] font-semibold text-primary before:absolute before:left-0 before:w-1 before:h-6 before:bg-primary-container before:rounded-r-full"
                          : "text-foreground/70 hover:text-foreground hover:bg-surface-container-high"
                      )}
                    >
                      <div
                        className="h-[5px] w-[5px] rounded-full shrink-0"
                        style={{
                          backgroundColor: sec.approved
                            ? "hsl(var(--success))"
                            : "hsl(var(--surface-container-highest))",
                        }}
                      />
                      <span className="flex-1 text-left truncate">{sec.title}</span>
                      {sec.comments > 0 && (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary/15 px-1 text-[8px] font-bold text-primary">
                          {sec.comments}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 bg-[#F5F4F2] rounded-b-[24px] space-y-1.5">
        <button
          onClick={() => navigate(`/brand/${slug}/assets`)}
          className="flex w-full items-center gap-2 rounded-[14px] px-2.5 py-2 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-surface-container-high transition-colors"
        >
          <Diamond className="h-3.5 w-3.5" /> Voir les assets
        </button>
        <button
          onClick={() => toast.info("Téléchargement en cours…")}
          className="flex w-full items-center gap-2 rounded-[14px] px-2.5 py-2 text-[12px] font-medium text-muted-foreground hover:text-foreground hover:bg-surface-container-high transition-colors"
        >
          <Download className="h-3.5 w-3.5" /> Télécharger le pack
        </button>
      </div>
    </aside>
  );
};

export default ViewerSidebar;
export type { Chapter, Section };
