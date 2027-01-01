import type { ReactNode } from "react";
import type { DialCode } from "@/lib/phone";

const star = (cx: number, cy: number, r: number, fill: string) => (
  <polygon
    fill={fill}
    points={Array.from({ length: 10 }, (_, i) => {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const radius = i % 2 ? r * 0.382 : r;
      return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
    }).join(" ")}
  />
);

const vertical = (a: string, b: string, c: string) => (
  <>
    <path fill={a} d="M0 0h10v20H0z" />
    <path fill={b} d="M10 0h10v20H10z" />
    <path fill={c} d="M20 0h10v20H20z" />
  </>
);

const horizontal = (a: string, b: string, c: string) => (
  <>
    <path fill={a} d="M0 0h30v7H0z" />
    <path fill={b} d="M0 6.67h30v6.67H0z" />
    <path fill={c} d="M0 13.33h30V20H0z" />
  </>
);

const FLAGS: Record<Exclude<DialCode, "AUTRE">, ReactNode> = {
  CI: vertical("#F77F00", "#FFFFFF", "#009E60"),
  SN: <>{vertical("#00853F", "#FDEF42", "#E31B23")}{star(15, 10, 4, "#00853F")}</>,
  ML: vertical("#14B53A", "#FCD116", "#CE1126"),
  BF: <><path fill="#EF2B2D" d="M0 0h30v10H0z" /><path fill="#009E49" d="M0 10h30v10H0z" />{star(15, 10, 4, "#FCD116")}</>,
  BJ: <><path fill="#FCD116" d="M0 0h30v10H0z" /><path fill="#E8112D" d="M0 10h30v10H0z" /><path fill="#008751" d="M0 0h12v20H0z" /></>,
  TG: <><path fill="#006A4E" d="M0 0h30v20H0z" /><path fill="#FFCE00" d="M0 4h30v4H0zM0 12h30v4H0z" /><path fill="#D21034" d="M0 0h12v12H0z" />{star(6, 6, 4, "#FFFFFF")}</>,
  NE: <>{horizontal("#E05206", "#FFFFFF", "#0DB02B")}<circle cx="15" cy="10" r="3" fill="#E05206" /></>,
  GW: <><path fill="#FCD116" d="M0 0h30v10H0z" /><path fill="#009E49" d="M0 10h30v10H0z" /><path fill="#CE1126" d="M0 0h10v20H0z" />{star(5, 10, 3.5, "#000000")}</>,
  GN: vertical("#CE1126", "#FCD116", "#009460"),
  GH: <>{horizontal("#CE1126", "#FCD116", "#006B3F")}{star(15, 10, 3.6, "#000000")}</>,
  NG: vertical("#008751", "#FFFFFF", "#008751"),
  CM: <>{vertical("#007A5E", "#CE1126", "#FCD116")}{star(15, 10, 3.6, "#FCD116")}</>,
  GA: horizontal("#009E60", "#FCD116", "#3A75C4"),
  CG: <><path fill="#009543" d="M0 0h20L0 20z" /><path fill="#FBDE4A" d="M20 0h10L10 20H0z" /><path fill="#DC241F" d="M30 0v20H10z" /></>,
  CD: <><path fill="#007FFF" d="M0 0h30v20H0z" /><path fill="#F7D618" d="M0 20v-5L22.5 0H30v5L7.5 20z" /><path fill="#CE1021" d="M0 20v-2.5L26.25 0H30v2.5L3.75 20z" />{star(6, 5.5, 4, "#F7D618")}</>,
  MA: <><path fill="#C1272D" d="M0 0h30v20H0z" /><path fill="none" stroke="#006233" strokeWidth="1" d="M15 5.5l2.65 8.15-6.93-5.04h8.56l-6.93 5.04z" /></>,
  FR: vertical("#002654", "#FFFFFF", "#CE1126"),
  BE: vertical("#000000", "#FDDA24", "#EF3340"),
  CH: <><path fill="#DA291C" d="M0 0h30v20H0z" /><path fill="#FFFFFF" d="M13 4h4v4h4v4h-4v4h-4v-4H9V8h4z" /></>,
};

/** Drapeau en SVG : les emoji ne s'affichent pas partout (Windows montre deux lettres). Décoratif, le nom du pays l'accompagne. */
const Flag = ({ code }: { code: DialCode }) =>
  code === "AUTRE" ? (
    <span className="inline-block h-4 w-6 shrink-0 rounded-sm bg-inset" aria-hidden />
  ) : (
    <svg viewBox="0 0 30 20" className="h-4 w-6 shrink-0 rounded-sm ring-1 ring-line" aria-hidden focusable="false">{FLAGS[code]}</svg>
  );

export default Flag;
