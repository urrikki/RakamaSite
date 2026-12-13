import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, starPts } from "../kit";
import { MIRROR, bez, f2, rad, taper, type Pt } from "../trace";
import "./eclosion-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de Paques, refaite le 2026-12-12. Urrikki avait mis 5 a la frise peinte
// rouge et or du 7 decembre, et 1 au grand oeuf de la version suivante
// (« immense, c'est mega moche, ca cache l'image »).
// Theme : les oeufs peints d'Europe de l'Est. Emotion : la fete de village, les
// couleurs vives. L'image couvre la carte, la peinture court tout autour :
//   - les quatre bords : frise de dents de loup rouge, noir et or ;
//   - les coins du haut : bouquets de fleurs peintes a coups de pinceau ;
//   - le haut, au milieu : la pastille du rang ;
//   - le bas : deux nids de petits oeufs peints, et la bande noire du nom.
// Animation : les oeufs se dandinent, les fleurs s'ouvrent une a une, l'or brille.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Coup de pinceau en goutte : pied en (x, y), angle, longueur, largeur, courbure */
function dab(x: number, y: number, a: number, l: number, w: number, c = 0): string {
  const t = rad(a);
  const e: Pt = [x + Math.cos(t) * l, y + Math.sin(t) * l];
  const m: Pt = [x + Math.cos(t + c) * l * 0.55, y + Math.sin(t + c) * l * 0.55];
  return taper(bez([[x, y], m, e], 12), (u) => Math.sin(Math.PI * Math.min(1, u ** 1.5 * 0.94 + 0.04)) ** 0.8 * w);
}
const petals = (x: number, y: number, n: number, r0: number, l: number, w: number, o = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = o + (i * 360) / n;
    return dab(x + Math.cos(rad(a)) * r0, y + Math.sin(rad(a)) * r0, a, l, w);
  }).join("");

/** Fleur peinte en couches : rouge, orange, or, coeur noir pointe d'or */
function Bloom({ x, y, s, i }: { x: number; y: number; s: number; i: number }) {
  return (
    <g className="py-bloom" style={{ "--i": i, transformOrigin: `${x}px ${y}px` } as CSSProperties}>
      <path d={petals(x, y, 12, 4 * s, 13 * s, 7.4 * s)} fill="#1a0a08" stroke="#1a0a08" strokeWidth={1.8 * s} />
      <path d={petals(x, y, 12, 4 * s, 13 * s, 7.4 * s)} fill="#e02a1c" />
      <path d={petals(x, y, 12, 4.6 * s, 8.6 * s, 4.2 * s, 15)} fill="#ff9a1f" />
      <path d={petals(x, y, 12, 4.4 * s, 8 * s, 2.2 * s)} fill="#ffe08a" />
      <circle cx={x} cy={y} r={5 * s} fill="#1a0a08" />
      <circle cx={x} cy={y} r={2.2 * s} fill="#ffc52e" />
      {Array.from({ length: 8 }, (_, k) => (
        <circle key={k} cx={f2(x + Math.cos(k * 0.785) * 3.7 * s)} cy={f2(y + Math.sin(k * 0.785) * 3.7 * s)} r={0.6 * s} fill="#ffe08a" />
      ))}
    </g>
  );
}
/** Rameau : une tige et ses feuilles en coups de pinceau */
function sprig(p: Pt[], n: number, l: number) {
  const pts = bez(p, 40);
  let leaf = "";
  let vein = "";
  for (let i = 1; i <= n; i++) {
    const k = Math.round((i / n) * 39);
    const a = (Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0]) * 180) / Math.PI;
    const s = l * (1.1 - 0.5 * (i / n));
    for (const q of i === n ? [0] : [-1, 1]) {
      leaf += dab(pts[k][0], pts[k][1], a + q * 48, s, s * 0.42, q * 0.3);
      vein += dab(pts[k][0], pts[k][1], a + q * 48, s * 0.72, s * 0.12, q * 0.3);
    }
  }
  return { stem: taper(pts, (u) => 2.4 - u * 1.3), leaf, vein };
}
const SPRIGS = [
  sprig([[30, 30], [16, 62], [22, 100]], 6, 14), sprig([[30, 30], [66, 14], [96, 24]], 6, 13), sprig([[30, 30], [54, 34], [66, 54]], 4, 12),
  sprig([[18, 236], [10, 206], [20, 172]], 6, 13), sprig([[26, 240], [38, 220], [42, 196]], 4, 12),
];

/** Frise de dents de loup le long d'un bord, bord vif vers l'interieur */
const teeth = (n: number, len: number, h: number, dy = 0) => Array.from({ length: n }, (_, i) => `M${f2((i / n) * len)} ${dy} L${f2(((i + 0.5) / n) * len)} ${dy + h} L${f2(((i + 1) / n) * len)} ${dy} Z`).join("");
const Band = ({ len, n, tr }: { len: number; n: number; tr: string }) => (
  <g transform={tr}>
    <rect width={len} height="13" fill="#1a0a08" />
    <path d={teeth(n, len, 8.6, 1.4)} fill="#ffc52e" />
    <path d={teeth(n, len, 4.6, 1.4)} fill="#e02a1c" />
    <rect width={len} height="1.8" fill="#b5161a" />
    <path d={`M0 11.4 H${len}`} stroke="#e02a1c" strokeWidth="2.6" />
    <path d={`M0 13.2 H${len}`} stroke="#ffc52e" strokeWidth="1" />
    <path d={`M1 11.4 H${len}`} stroke="#fff3c8" strokeWidth="0.9" strokeDasharray="0.1 3" strokeLinecap="round" />
  </g>
);

const EGG = "M0 -15 C7.6 -15 11.6 -4.6 11.6 2.6 C11.6 9.8 6.6 14 0 14 C-6.6 14 -11.6 9.8 -11.6 2.6 C-11.6 -4.6 -7.6 -15 0 -15 Z";
/** Oeufs : x, y, taille, penche, decor */
const EGGS: [number, number, number, number, number][] = [[49, 226, 1.02, 14, 2], [20, 219, 1.28, -12, 0], [72, 235, 0.8, 24, 1], [171, 226, 1.02, -14, 0], [200, 219, 1.28, 12, 1], [148, 235, 0.8, -24, 2]];

export function EclosionDefs(): ReactElement {
  return (
    <>
      <radialGradient id="py-vol" cx="0.34" cy="0.26" r="0.85">
        <Stops s={[[0, "rgba(255,255,255,0.75)"], [0.18, "rgba(255,255,255,0.18)"], [0.55, "rgba(0,0,0,0)"], [1, "rgba(30,4,0,0.62)"]]} />
      </radialGradient>
      <linearGradient id="py-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff3b8"], [0.35, "#ffc52e"], [0.7, "#c8780e"], [1, "#ffdc70"]]} />
      </linearGradient>
      <clipPath id="py-egg">
        <path d={EGG} />
      </clipPath>
      {[0, 1, 2].map((k) => (
        <symbol key={k} id={`py-e${k}`} viewBox="-14 -17 28 34" overflow="visible">
          <g clipPath="url(#py-egg)">
            <rect x="-14" y="-17" width="28" height="34" fill={["#d3211b", "#1a0a08", "#ffb71f"][k]} />
            {k === 0 && (
              <>
                <rect x="-14" y="-6" width="28" height="12" fill="#1a0a08" />
                <path d={teeth(7, 28, 4.4)} transform="translate(-14 -6)" fill="#ffc52e" />
                <path d={teeth(7, 28, -4.4)} transform="translate(-14 6)" fill="#ffc52e" />
                <polygon points={starPts(0, 0, 8, 4, 1.8)} fill="#fff3c8" />
                <path d={petals(0, 14, 9, 2, 7, 2.6, 180) + petals(0, -15, 9, 2, 8, 2.6)} fill="#ff9a1f" />
              </>
            )}
            {k === 1 && (
              <>
                <path d={petals(0, 0, 8, 1.6, 9, 4)} fill="#e02a1c" />
                <path d={petals(0, 0, 8, 1.6, 5.4, 2)} fill="#ffc52e" />
                <circle r="2" fill="#fff3c8" />
                <path d="M-14 -9.6 H14 M-14 10.4 H14" stroke="#ffc52e" strokeWidth="1.2" />
                <path d="M-13 -12 H14 M-13 12.8 H14" stroke="#fff3c8" strokeWidth="1.2" strokeDasharray="0.1 2.6" strokeLinecap="round" />
              </>
            )}
            {k === 2 && (
              <>
                <path d="M-14 -5 H14 M-14 5 H14" stroke="#1a0a08" strokeWidth="1.2" />
                <path d={teeth(6, 28, 8)} transform="translate(-14 -4)" fill="#d3211b" />
                <path d={petals(-6, 10, 5, 0.6, 5, 2.2) + petals(6, 10, 5, 0.6, 5, 2.2) + petals(0, -10, 6, 0.6, 5, 2.2)} fill="#b5161a" />
              </>
            )}
          </g>
          <path d={EGG} fill="url(#py-vol)" stroke="#1a0a08" strokeWidth="1.1" />
          <path d="M-6.4 -5.6 Q-5.4 -10 -2.4 -12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
        </symbol>
      ))}
      <symbol id="py-frieze" viewBox="0 0 220 307">
        {/* Rameaux, dans les deux coins du haut et au-dessus des nids */}
        {[0, 1].map((m) => (
          <g key={m} transform={m ? MIRROR : undefined}>
            {SPRIGS.map((s, i) => (
              <g key={i}>
                <path d={s.stem + s.leaf} fill="#1a0a08" stroke="#1a0a08" strokeWidth="1.8" strokeLinejoin="round" />
                <path d={s.stem} fill="#ffc52e" />
                <path d={s.leaf} fill={i % 2 ? "#ffb71f" : "#f4ecd2"} />
                <path d={s.vein} fill={i % 2 ? "#d3211b" : "#e0701a"} />
              </g>
            ))}
          </g>
        ))}
        <Band len={307} n={30} tr="translate(0 307) rotate(-90)" />
        <Band len={307} n={30} tr="translate(220 0) rotate(90)" />
        <Band len={220} n={22} tr="" />
        {[[6.5, 6.5], [213.5, 6.5]].map(([x, y]) => (
          <g key={x}>
            <rect x={x - 8} y={y - 8} width="16" height="16" fill="#d3211b" stroke="#ffc52e" strokeWidth="1.4" />
            <polygon points={starPts(x, y, 8, 6.6, 2.8)} fill="#ffe08a" />
          </g>
        ))}
      </symbol>
      <symbol id="py-base" viewBox="0 0 220 307">
        <path d="M-2 243 H222 V310 H-2 Z" fill="#b5161a" />
        <g transform="translate(0 240)">
          <path d={teeth(22, 220, -6.5, 3)} fill="#1a0a08" />
          <path d={teeth(22, 220, -3.4, 3)} fill="#ffc52e" />
        </g>
        <path d="M-2 244.6 H222" stroke="#ffc52e" strokeWidth="2.4" />
        <rect x="-2" y="249" width="224" height="31" fill="#1a0a08" />
        <path d="M-2 249 H222 M-2 280 H222" stroke="url(#py-gold)" strokeWidth="1.6" />
        <path d="M0 252.4 H222 M0 276.6 H222" stroke="#e02a1c" strokeWidth="1.2" strokeDasharray="0.1 3.4" strokeLinecap="round" />
        <path d={teeth(22, 220, -7, 307)} fill="#ffc52e" />
        <path d={teeth(22, 220, -3.6, 307)} fill="#1a0a08" />
        {[0, 1].map((m) => (
          <g key={m} transform={m ? MIRROR : undefined}>
            <path d={petals(13, 290, 8, 1.4, 6, 2.8)} fill="#ffc52e" />
            <circle cx="13" cy="290" r="1.8" fill="#1a0a08" />
          </g>
        ))}
      </symbol>
      <symbol id="py-medal" viewBox="0 0 220 307">
        <path d="M82 12 L92 3 H128 L138 12 L128 28 H92 Z" fill="#1a0a08" stroke="url(#py-gold)" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M86.6 12.6 L93.6 6 H126.4 L133.4 12.6 L126 25 H94 Z" fill="#d3211b" />
      </symbol>
    </>
  );
}

const BLOOMS: [number, number, number][] = [[31, 31, 1.15], [16, 66, 0.62], [70, 19, 0.66]];

export function Eclosion({ card }: P) {
  return (
    <div className="sk sk-py">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="py-warm" />
      <Layer>
        <use href="#py-frieze" />
      </Layer>
      {[0, 1].map((m) => (
        <Layer key={m} className="py-flowers">
          <g transform={m ? MIRROR : undefined}>
            {BLOOMS.map(([x, y, s], i) => (
              <Bloom key={i} x={x} y={y} s={s} i={i * 2 + m} />
            ))}
          </g>
        </Layer>
      ))}
      {EGGS.map(([x, y, s, a, k], i) => (
        <div key={i} className="py-eggbox" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": s, "--a": `${a}deg`, "--i": i } as CSSProperties}>
          <svg viewBox="-14 -17 28 34" aria-hidden>
            <use href={`#py-e${k}`} x="-14" y="-17" width="28" height="34" />
          </svg>
        </div>
      ))}
      <Layer>
        <use href="#py-base" />
        <use href="#py-medal" />
      </Layer>
      <b className="py-rank" title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.3, 5, 0.9) }}>
        {rankTxt(card.rank)}
      </b>
      <div className="py-name fr-line" style={{ fontSize: fit(card.name, 2.1, 12.5, 1.2) }}>
        {card.name}
      </div>
      <div className="py-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
