/**
 * SectionDivider — visual separator between sections
 * Replaces simple borders with a richer 3-dot + gradient line composition.
 */
const SectionDivider = () => (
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

export default SectionDivider;
