import { Link } from "react-router-dom";
import BrandMenu from "./BrandMenu";
import { readableOn, safeBrandColor } from "@/lib/color-utils";
import { brandKind, pickLogo } from "@/lib/brandCard";
import type { CardInfo } from "./RecentProjectsTable";

interface Props {
  brand: { id: string; name: string; slug: string; status: string; primary_color: string; sector?: string | null };
  info?: CardInfo;
  sec: { done: number; total: number };
  status: { label: string; className: string };
  step: string;
  to: string;
  edited: string;
  licence: { text: string; className: string };
}

/** Une marque en grille : sa couleur en couverture, puis l'essentiel. */
const BrandCard = ({ brand, info, sec, status, step, to, edited, licence }: Props) => {
  const color = safeBrandColor(brand.primary_color);
  const ink = readableOn(color);
  const logo = pickLogo(info?.logos ?? [], ink === "#FFFFFF");
  const kind = brandKind(info?.created, brand.sector ?? null);
  return (
    <li className="group relative overflow-hidden rounded-card border border-line bg-white transition-colors hover:border-line-strong">
      <div className={`flex h-32 p-4 ${logo ? "items-center justify-center" : "items-end"}`} style={{ background: color, color: ink }} aria-hidden>
        {logo ? (
          <span className={`flex max-w-[75%] items-center justify-center ${logo.plate === "light" ? "rounded-lg bg-white px-4 py-3" : logo.plate === "dark" ? "rounded-lg bg-night px-4 py-3" : ""}`}>
            <img src={logo.url} alt="" className="max-h-14 w-auto max-w-full object-contain" />
          </span>
        ) : (
          <span className="line-clamp-2 break-words text-heading font-semibold leading-tight">{brand.name}</span>
        )}
      </div>
      <div className="flex items-start gap-2 py-3 pl-4 pr-2">
        <div className="min-w-0 flex-1">
          <Link to={to} className="block truncate text-sm font-semibold text-ink after:absolute after:inset-0 after:content-['']">{brand.name}</Link>
          {kind && <p className="mt-0.5 truncate text-xs text-ink-soft">{kind}</p>}
          <p className="mt-0.5 truncate text-xs text-ink-soft">{sec.done}/{sec.total} validées · {edited}</p>
          <p className={`mt-0.5 truncate text-xs ${licence.className}`}>Licence : {licence.text}</p>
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
