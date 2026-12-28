interface KpiCardProps {
  label: string;
  value: string | number;
}

/** Repère chiffré d'une bande `cells` : la valeur, puis ce qu'elle compte. */
const KpiCard = ({ label, value }: KpiCardProps) => (
  <div className="p-4 sm:px-6 sm:py-5">
    <div className="text-heading font-semibold tabular-nums tracking-[-0.02em] text-ink sm:text-object">{value}</div>
    <div className="mt-0.5 text-xs text-ink-soft sm:text-small">{label}</div>
  </div>
);

export default KpiCard;
