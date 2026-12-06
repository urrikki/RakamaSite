import type { CSSProperties, ReactElement } from "react";
import "./kit.css";

// ─────────────────────────────────────────────────────────────
// Boite a outils des cadres d'evenement (repere 220 x 307, 10 u = 1em).
// Chaque theme exporte ses degrades et son <symbol> (monte une fois dans
// SkinFilters) et une carte qui fait <use>. Voir le skill cartes-evenement.
// ─────────────────────────────────────────────────────────────

export type Stop = [number, string];

export function Stops({ s }: { s: Stop[] }) {
  return (
    <>
      {s.map(([o, c], i) => (
        <stop key={i} offset={o} stopColor={c} />
      ))}
    </>
  );
}

/** Degrade de matiere a 115 degres */
export function Mat({ id, s }: { id: string; s: Stop[] }) {
  return (
    <linearGradient id={id} x1="0" y1="0.29" x2="1" y2="0.71">
      <Stops s={s} />
    </linearGradient>
  );
}

/** Taille d'un nom selon sa longueur, jamais sous min */
export const fit = (s: string, base: number, chars: number, min = 0.8) =>
  `${Math.max(min, Math.min(base, (base * chars) / Math.max(1, s.length))).toFixed(2)}em`;

export const rankTxt = (rank: number | null | undefined) => (rank ? `#${rank}` : "#5000+");

/** Rectangle a coins arrondis (chemin ferme) */
export function rrect(x: number, y: number, w: number, h: number, r: number): string {
  return `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
}

/** Octogone a pans coupes (chemin ferme) */
export function chamfer(x: number, y: number, w: number, h: number, c: number): string {
  return `M${x + c} ${y} H${x + w - c} L${x + w} ${y + c} V${y + h - c} L${x + w - c} ${y + h} H${x + c} L${x} ${y + h - c} V${y + c} Z`;
}

export const FULL = "M0 0 H220 V307 H0 Z";

/** Ombre interieure autour d'une fenetre (traits noirs de plus en plus fins, sans flou) */
export function InnerShadow({ d, clip }: { d: string; clip: string }) {
  return (
    <g clipPath={`url(#${clip})`} fill="none" stroke="#000">
      <path d={d} strokeWidth="14" opacity="0.15" />
      <path d={d} strokeWidth="8" opacity="0.2" />
      <path d={d} strokeWidth="3" opacity="0.32" />
    </g>
  );
}

/** Masque CSS « cadre moins fenetre » pour les reflets (data URI) */
export function frameMask(windowPath: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'><path fill-rule='evenodd' d='${FULL} ${windowPath}'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

/** Fenetre de l'image, placee dans le repere (unites) */
export function Win({ x, y, w, h, r = 0, className = "", children }: { x: number; y: number; w: number; h: number; r?: number; className?: string; children: ReactElement | ReactElement[] }) {
  const style = {
    left: `${(x / 220) * 100}%`,
    top: `${(y / 307) * 100}%`,
    width: `${(w / 220) * 100}%`,
    height: `${(h / 307) * 100}%`,
    borderRadius: r ? `${r / 10}em` : undefined,
  } as CSSProperties;
  return (
    <div className={`fr-win ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Calque SVG plein cadre dans le repere de la carte */
export function Layer({ className = "", children }: { className?: string; children: ReactElement | ReactElement[] | (ReactElement | false)[] }) {
  return (
    <svg className={`fr-layer ${className}`} viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
      {children}
    </svg>
  );
}

/** Generateur pseudo-aleatoire deterministe */
export function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909);
    s ^= s >>> 16;
    return (s >>> 0) / 4294967296;
  };
}

/** Etoile a n branches (liste de points) */
export function starPts(cx: number, cy: number, n: number, r1: number, r2: number, rot = -Math.PI / 2): string {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + (i * Math.PI) / n;
    const r = i % 2 === 0 ? r1 : r2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}
