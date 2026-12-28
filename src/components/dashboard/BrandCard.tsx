import { Link } from "react-router-dom";
import BrandMenu from "./BrandMenu";
import { readableOn, safeBrandColor } from "@/lib/color-utils";

interface Props {
  brand: { id: string; name: string; slug: string; status: string; primary_color: string };
  sec: { done: number; total: number };
  status: { label: string; className: string };
  step: string;
  to: string;
  edited: string;
}

/** Une marque en grille : sa couleur en couverture, puis l'essentiel. */
const BrandCard = ({ brand, sec, status, step, to, edited }: Props) => {
  const color = safeBrandColor(brand.primary_color);
  return (
    <li className="group relative overflow-hidden rounded-card border border-line bg-white transition-colors hover:border-line-strong">
      <div className="flex h-32 items-end p-4" style={{ background: color, color: readableOn(color) }} aria-hidden>
        <span className="line-clamp-2 break-words text-heading font-semibold leading-tight">{brand.name}</span>
      </div>
      <div className="flex items-start gap-2 py-3 pl-4 pr-2">
        <div className="min-w-0 flex-1">
          <Link to={to} className="block truncate text-sm font-semibold text-ink after:absolute after:inset-0 after:content-['']">{brand.name}</Link>
          <p className="mt-0.5 truncate text-xs text-ink-soft">{sec.done}/{sec.total} validées · {edited}</p>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-small text-ink">
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status.className}`}>{status.label}</span>
            <span className="font-medium group-hover:underline">{step}</span>
          </p>
        </div>
        <BrandMenu brand={brand} />
      </div>
    </li>
  );
};

export default BrandCard;
