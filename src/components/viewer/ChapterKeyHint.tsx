/** Chiffres en cours de saisie, en attendant la suite du numéro de chapitre. */
const ChapterKeyHint = ({ typed }: { typed: string }) =>
  typed ? (
    <div role="status" className="no-print pointer-events-none fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-night px-8 py-4 text-4xl font-bold tabular-nums text-white shadow-float">
      {typed}
    </div>
  ) : null;

export default ChapterKeyHint;
