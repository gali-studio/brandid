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
      variant === "desktop" ? "hidden md:flex w-[260px] shrink-0 m-3 rounded-2xl max-h-[calc(100vh-80px)]" : "flex w-full h-full"
    )}>
      {/* Header */}
      <div className="p-4 rounded-t-2xl">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            {projectName.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1A1A18]">{projectName}</p>
            {sector && <p className="text-xs text-[#9E9A97]">{sector}</p>}
          </div>
        </div>
      </div>

      {/* Chapters */}
      <nav className="flex-1 px-2 pb-2 space-y-0.5">
        {chapters.map((ch) => (
          <div key={ch.id}>
            <button
              onClick={() => toggle(ch.id)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[#1A1A18] hover:bg-black/[0.03] transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{ch.icon}</span>
                {ch.title}
              </div>
              {expanded[ch.id] ? <ChevronDown className="h-3 w-3 text-[#9E9A97]" /> : <ChevronRight className="h-3 w-3 text-[#9E9A97]" />}
            </button>

            {expanded[ch.id] && (
              <div className="ml-2 space-y-0.5">
                {ch.sections.map((sec) => {
                  const active = activeSectionId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => onSectionClick(sec.id)}
                      className={cn(
                        "relative flex w-full items-center gap-2 px-3 py-1.5 text-xs transition-colors",
                        active
                          ? "bg-[#FFF4EE] font-medium text-[#FF6600] rounded-r-xl before:absolute before:left-0 before:w-[3px] before:h-5 before:bg-[#FF6600] before:rounded-r-full"
                          : "text-[#6B6967] hover:text-[#1A1A18] hover:bg-black/[0.03] rounded-xl"
                      )}
                    >
                      <div
                        className="h-[5px] w-[5px] rounded-full shrink-0"
                        style={{
                          backgroundColor: sec.approved
                            ? "hsl(var(--success))"
                            : "rgba(0,0,0,0.15)",
                        }}
                      />
                      <span className="flex-1 text-left truncate">{sec.title}</span>
                      {sec.comments > 0 && (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF6600]/15 px-1 text-[8px] font-bold text-[#FF6600]">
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
      <div className="p-3 space-y-1">
        <button
          onClick={() => navigate(`/brand/${slug}/assets`)}
          className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#9E9A97] hover:text-[#1A1A18] transition-colors"
        >
          <Diamond className="h-3.5 w-3.5" /> Voir les assets
        </button>
        <button
          onClick={() => toast.info("Téléchargement en cours…")}
          className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#9E9A97] hover:text-[#1A1A18] transition-colors"
        >
          <Download className="h-3.5 w-3.5" /> Télécharger le pack
        </button>
      </div>
    </aside>
  );
};

export default ViewerSidebar;
export type { Chapter, Section };
