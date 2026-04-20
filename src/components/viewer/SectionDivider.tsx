/**
 * SectionDivider — visual separator between sections (P3).
 * When given a chapter, displays a centered chip with a colored dot
 * surrounded by gradient lines. Falls back to a 3-dot composition.
 */
interface SectionDividerProps {
  chapter?: { name: string; color?: string };
}

const SectionDivider = ({ chapter }: SectionDividerProps) => {
  if (chapter) {
    return (
      <div className="flex items-center gap-3 my-8 px-8">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[rgba(0,0,0,0.08)] to-transparent" />
        <div className="flex items-center gap-1.5 bg-[#F5F4F2] rounded-full px-3 py-1">
          <div
            className="w-1 h-1 rounded-full"
            style={{ background: chapter.color ?? "#9E9A97" }}
          />
          <span className="text-[10px] font-medium text-[#9E9A97]">
            {chapter.name}
          </span>
        </div>
        <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[rgba(0,0,0,0.08)] to-transparent" />
      </div>
    );
  }
  return (
    <div className="my-12 flex items-center justify-center gap-3 px-12">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[rgba(0,0,0,0.08)]" />
      <div className="flex items-center gap-1.5">
        <span className="h-1 w-1 rounded-full bg-[rgba(0,0,0,0.15)]" />
        <span className="h-1 w-1 rounded-full bg-[rgba(0,0,0,0.25)]" />
        <span className="h-1 w-1 rounded-full bg-[rgba(0,0,0,0.15)]" />
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[rgba(0,0,0,0.08)]" />
    </div>
  );
};

export default SectionDivider;
