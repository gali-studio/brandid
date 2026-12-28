import { Link } from "react-router-dom";

interface KpiCardProps {
  label: string;
  value: string | number;
  /** Liste que ce chiffre résume. */
  to?: string;
}

/** Repère chiffré d'une bande `cells` : la valeur, puis ce qu'elle compte. */
const KpiCard = ({ label, value, to }: KpiCardProps) => {
  const body = (
    <>
      <div className="text-heading font-semibold tabular-nums tracking-[-0.02em] text-ink sm:text-object">{value}</div>
      <div className="mt-0.5 text-xs text-ink-soft group-hover:underline sm:text-small">{label}</div>
    </>
  );
  const box = "block p-4 sm:px-6 sm:py-5";
  return to ? <Link to={to} className={`${box} group transition-colors hover:bg-page`}>{body}</Link> : <div className={box}>{body}</div>;
};

export default KpiCard;
