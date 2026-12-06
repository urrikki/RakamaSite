import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, fit, frameMask, rankTxt } from "./kit";
import "./montgolfiere.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Montgolfiere » (id vinyle) : un ballon des freres Montgolfier.
// Enveloppe a fuseaux rouges, creme et bleu nuit, filet de cordes dore,
// jupe, bruleur, nacelle d'osier et banniere. Ciel d'aube derriere.
// Animation : la flamme s'allume puis vacille, les nuages passent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CX = 110;
const CY = 128;

/** Silhouette du ballon, mise a l'echelle autour du centre */
function balloon(s: number): string {
  const pts = [
    [110, 30], [178, 30], [198, 92], [194, 136], [190, 182], [160, 206], [142, 222], [78, 222], [60, 206], [30, 182], [26, 136], [22, 92], [42, 30],
  ].map(([x, y]) => [CX + (x - CX) * s, CY + (y - CY) * s].map((v) => v.toFixed(1)).join(" "));
  return `M${pts[0]} C${pts[1]} ${pts[2]} ${pts[3]} C${pts[4]} ${pts[5]} ${pts[6]} L${pts[7]} C${pts[8]} ${pts[9]} ${pts[10]} C${pts[11]} ${pts[12]} ${pts[0]} Z`;
}
const WIN = balloon(1);
const OUTER = balloon(1.13);
const GORE_FILL = ["url(#mo-red)", "#f6ead0", "url(#mo-navy)", "#f6ead0"];

export function MontgolfiereDefs(): ReactElement {
  return (
    <>
      <linearGradient id="mo-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a5a9a"], [0.45, "#e89a8a"], [0.8, "#ffd6a0"], [1, "#fff0d0"]]} />
      </linearGradient>
      <linearGradient id="mo-red" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#e84a3a"], [0.6, "#b0201a"], [1, "#6a0e0a"]]} />
      </linearGradient>
      <linearGradient id="mo-navy" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#3a5aa8"], [0.6, "#1a2a6a"], [1, "#0a1438"]]} />
      </linearGradient>
      <Mat id="mo-gold" s={[[0, "#7a5212"], [0.2, "#e0b04a"], [0.34, "#fff4c0"], [0.5, "#c8922c"], [0.68, "#f6dc8a"], [0.86, "#9c6a1a"], [1, "#e8c063"]]} />
      <pattern id="mo-wicker" width="8" height="6" patternUnits="userSpaceOnUse">
        <rect width="8" height="6" fill="#6a4214" />
        <path d="M0 3 Q2 0 4 3 T8 3" fill="none" stroke="#c8944a" strokeWidth="1.6" />
        <path d="M0 6 Q2 3 4 6 T8 6" fill="none" stroke="#a8742a" strokeWidth="1" opacity="0.7" />
      </pattern>
      <clipPath id="mo-ring">
        <path d={`${OUTER} ${WIN}`} clipRule="evenodd" />
      </clipPath>
      <clipPath id="mo-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="mo-balloon" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#mo-sky)" />
        {/* Fuseaux de l'enveloppe, decoupes dans l'anneau */}
        <g clipPath="url(#mo-ring)">
          {Array.from({ length: 24 }, (_, i) => {
            const a0 = (i / 24) * Math.PI * 2;
            const a1 = ((i + 1) / 24) * Math.PI * 2;
            return <path key={i} d={`M${CX} ${CY} L${CX + 200 * Math.cos(a0)} ${CY + 200 * Math.sin(a0)} L${CX + 200 * Math.cos(a1)} ${CY + 200 * Math.sin(a1)} Z`} fill={GORE_FILL[i % 4]} />;
          })}
          <path d={OUTER} fill="url(#gth-grain)" opacity="0.2" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <line key={i} x1={CX} y1={CY} x2={CX + 200 * Math.cos(a)} y2={CY + 200 * Math.sin(a)} stroke="url(#mo-gold)" strokeWidth="0.8" />;
          })}
          {/* Guirlande doree a mi-hauteur de l'anneau */}
          <path d={balloon(1.065)} fill="none" stroke="url(#mo-gold)" strokeWidth="1.6" strokeDasharray="4 2" />
        </g>
        <path d={OUTER} fill="none" stroke="#4a1a0a" strokeWidth="0.8" />
        <InnerShadow d={WIN} clip="mo-clip" />
        <path d={WIN} fill="none" stroke="url(#mo-gold)" strokeWidth="2.4" />
        {/* Jupe, cordes et nacelle */}
        <path d="M76 226 H144 L136 236 H84 Z" fill="url(#mo-red)" stroke="#4a1a0a" strokeWidth="0.6" />
        <path d="M86 236 L58 256 M134 236 L162 256 M98 236 L84 256 M122 236 L136 256" stroke="#5a3a1a" strokeWidth="0.9" />
        <rect x="52" y="256" width="116" height="44" rx="4" fill="url(#mo-wicker)" stroke="#3a2008" strokeWidth="0.8" />
        <rect x="48" y="252" width="124" height="7" rx="3" fill="#5a2e10" stroke="#2a1404" strokeWidth="0.6" />
        <rect x="56" y="282" width="108" height="14" rx="2" fill="#2a1404" opacity="0.88" />
        {/* Banniere */}
        <path d="M30 258 H190 L184 268 L190 278 H30 L36 268 Z" fill="#f6ead0" stroke="#6a0e0a" strokeWidth="0.8" />
        <path d="M38 261 H182 M38 275 H182" stroke="url(#mo-gold)" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Montgolfiere({ card, day }: P) {
  return (
    <div className="sk sk-mongolf" style={{ "--fr-mask": MO_MASK } as CSSProperties}>
      <div className="fr-win mo-win" style={{ left: "10%", top: "9.77%", width: "80%", height: "62.5%" }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
      <Layer className="mo-frame">
        <use href="#mo-balloon" />
      </Layer>
      <Layer className="mo-live">
        <g className="mo-flame">
          <path d="M110 250 C102 244 104 238 110 228 C116 238 118 244 110 250 Z" fill="#ffb03a" />
          <path d="M110 249 C106 245 107 241 110 235 C113 241 114 245 110 249 Z" fill="#fff4c0" />
        </g>
        {[
          { x: 0, y: 232, s: 1 },
          { x: 168, y: 214, s: 0.8 },
          { x: 150, y: 6, s: 0.7 },
        ].map((c, i) => (
          <path
            key={i}
            className="mo-cloud"
            style={{ "--i": i } as CSSProperties}
            transform={`translate(${c.x} ${c.y}) scale(${c.s})`}
            d="M4 18 C0 18 0 10 6 10 C6 2 18 2 20 8 C24 2 36 4 34 12 C42 12 42 18 36 18 Z"
            fill="#fff8ee"
            opacity="0.92"
          />
        ))}
      </Layer>
      <div className="mo-name fr-line" style={{ fontSize: fit(card.name, 1.1, 15) }}>
        {card.name}
      </div>
      <div className="mo-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · vol {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const MO_MASK = frameMask(WIN);
