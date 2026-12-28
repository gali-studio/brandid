/** Aperçu dessiné d'un brand book publié. Marque fictive, signalée comme telle. */
const CHAPTERS = ["Identité", "Logo", "Couleurs", "Typographie", "Ton de voix"];
const PALETTE = [
  { hex: "#14532D", name: "Forêt" },
  { hex: "#E9B949", name: "Mil" },
  { hex: "#F3EFE4", name: "Coton" },
  { hex: "#1C1917", name: "Encre" },
];

const BrandBookPreview = () => (
  <figure>
    <div className="brandbook-voice overflow-hidden rounded-card bg-white shadow-float" aria-hidden>
      <div className="flex items-center gap-3 bg-inset px-4 py-3">
        <span className="h-6 w-6 rounded-md" style={{ background: PALETTE[0].hex }} />
        <span className="text-small font-semibold text-ink">Maison Exemple</span>
        <span className="ml-auto truncate font-mono text-xs text-ink-faint">brandid.online/p/…</span>
      </div>
      <div className="flex">
        <div className="hidden w-40 shrink-0 border-r border-line p-4 sm:block">
          {CHAPTERS.map((c) => (
            <div key={c} className={`rounded-md px-3 py-2 text-small ${c === "Couleurs" ? "bg-inset font-semibold text-ink" : "text-ink-soft"}`}>{c}</div>
          ))}
        </div>
        <div className="flex-1 p-5">
          <p className="text-heading font-bold text-ink">Couleurs</p>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {PALETTE.map((c) => (
              <div key={c.hex}>
                <div className="h-24 rounded-xl border border-line" style={{ background: c.hex }} />
                <p className="mt-2 text-xs font-medium text-ink">{c.name}</p>
                <p className="font-mono text-xs text-ink-faint">{c.hex.slice(1)}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl p-5" style={{ background: PALETTE[0].hex }}>
            <p className="text-object font-bold" style={{ color: PALETTE[2].hex }}>Aa Bb Cc</p>
            <p className="mt-1 text-small" style={{ color: PALETTE[2].hex }}>Coton sur Forêt : contraste conforme</p>
          </div>
        </div>
      </div>
    </div>
    <figcaption className="mt-3 text-center text-xs text-ink-faint">Exemple illustratif, marque fictive.</figcaption>
  </figure>
);

export default BrandBookPreview;
