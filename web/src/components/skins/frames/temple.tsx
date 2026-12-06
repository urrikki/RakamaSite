import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./temple.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Temple grec » (id vitrail) : la facade d'un temple ionique.
// Fronton triangulaire a acroteres, entablement a denticules, colonnes
// cannelees a volutes, frise de grecques doree, couronne de laurier.
// Animation : le laurier pousse feuille a feuille, la grecque defile,
// un rayon de soleil balaie le marbre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(40, 62, 140, 166, 1);

/** Motif de grecque (meandre) sur une case de 12 */
const MEANDER = "M0 10 H10 V2 H4 V6 H7";

/** Feuilles de laurier le long de deux arcs autour du nom */
const LEAVES = (() => {
  const out: { x: number; y: number; r: number; s: number }[] = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const a = Math.PI * (0.62 + t * 0.34);
    out.push({ x: 110 + 82 * Math.cos(a), y: 238 + 46 * Math.sin(a), r: (a * 180) / Math.PI + 70, s: -1 });
    out.push({ x: 110 - 82 * Math.cos(a), y: 238 + 46 * Math.sin(a), r: 180 - (a * 180) / Math.PI - 70, s: 1 });
  }
  return out;
})();

/** Colonne ionique */
function Column({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 10} y="66" width="20" height="160" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.5" />
      {[-6, -2, 2, 6].map((dx) => (
        <line key={dx} x1={x + dx} y1="70" x2={x + dx} y2="222" stroke="#a8a294" strokeWidth="1" />
      ))}
      <path d={`M${x - 15} 66 C${x - 19} 58 ${x - 11} 54 ${x - 9} 59 C${x - 8} 62 ${x - 12} 63 ${x - 12} 60 M${x + 15} 66 C${x + 19} 58 ${x + 11} 54 ${x + 9} 59 C${x + 8} 62 ${x + 12} 63 ${x + 12} 60`} fill="none" stroke="#7a746a" strokeWidth="1.2" />
      <rect x={x - 14} y="56" width="28" height="4" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.5" />
      <rect x={x - 13} y="226" width="26" height="4" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.5" />
      <rect x={x - 15} y="230" width="30" height="4" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.5" />
    </g>
  );
}

export function TempleDefs(): ReactElement {
  return (
    <>
      <linearGradient id="tg-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#6aa8d8"], [1, "#cfe6f4"]]} />
      </linearGradient>
      <linearGradient id="tg-marble" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#d8d2c6"], [0.3, "#fffdf8"], [0.6, "#efeae0"], [1, "#c8c0b2"]]} />
      </linearGradient>
      <Mat id="tg-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="tg-laurel" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#8ac86a"], [1, "#2a5a1a"]]} />
      </linearGradient>
      <pattern id="tg-meander" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="#1a2a5a" />
        <path d={MEANDER} fill="none" stroke="#e8c063" strokeWidth="1.4" />
      </pattern>
      <clipPath id="tg-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="tg-temple" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#tg-sky)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.1" />
        {/* Fronton */}
        <path d="M6 40 L110 6 L214 40 Z" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.8" />
        <path d="M22 37 L110 12 L198 37 Z" fill="#e6e0d4" stroke="#a8a294" strokeWidth="0.6" />
        <circle cx="110" cy="27" r="6" fill="url(#tg-gold)" stroke="#6b4300" strokeWidth="0.5" />
        {[[6, 40], [214, 40], [110, 6]].map(([x, y], i) => (
          <path key={i} d={`M${x - 5} ${y} C${x - 5} ${y - 8} ${x + 5} ${y - 8} ${x + 5} ${y} Z`} fill="url(#tg-gold)" />
        ))}
        {/* Entablement : architrave et denticules */}
        <rect x="4" y="40" width="212" height="8" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.5" />
        {Array.from({ length: 35 }, (_, i) => (
          <rect key={i} x={6 + i * 6} y="48" width="3.6" height="4" fill="#d8d2c6" stroke="#a8a294" strokeWidth="0.3" />
        ))}
        <rect x="4" y="52" width="212" height="4" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.5" />
        {/* Colonnes et cella */}
        <Column x={20} />
        <Column x={200} />
        <InnerShadow d={WIN} clip="tg-clip" />
        <path d={rrect(36, 58, 148, 174, 1)} fill="none" stroke="url(#tg-marble)" strokeWidth="5" />
        <path d={WIN} fill="none" stroke="#7a746a" strokeWidth="0.8" />
        {/* Soubassement : marches */}
        <rect x="0" y="234" width="220" height="5" fill="url(#tg-marble)" stroke="#9a948a" strokeWidth="0.4" />
        <rect x="0" y="295" width="220" height="12" fill="url(#tg-marble)" />
        <rect x="0" y="239" width="220" height="56" fill="#efeae0" />
        {/* Couronne de laurier (tiges) */}
        <path d="M110 284 C70 282 34 268 30 240 M110 284 C150 282 186 268 190 240" fill="none" stroke="#4a6a2a" strokeWidth="1" />
      </symbol>
    </>
  );
}

export function Temple({ card, day }: P) {
  return (
    <div className="sk sk-temple" style={{ "--fr-mask": TG_MASK } as CSSProperties}>
      <Win x={40} y={62} w={140} h={166} r={1} className="tg-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="tg-frame">
        <use href="#tg-temple" />
      </Layer>
      <i className="tg-ray" />
      <Layer className="tg-live">
        {/* Frise de grecques qui defile en bas */}
        <svg x="0" y="295" width="220" height="12" viewBox="0 0 220 12">
          <rect className="tg-meander" x="-12" y="0" width="244" height="12" fill="url(#tg-meander)" />
        </svg>
        {LEAVES.map((l, i) => (
          <path key={i} className="tg-leaf" style={{ "--i": i >> 1 } as CSSProperties} d="M0 0 C3 -3 9 -3 12 0 C9 3 3 3 0 0 Z" transform={`translate(${l.x} ${l.y}) rotate(${l.r})`} fill="url(#tg-laurel)" stroke="#1a3a0a" strokeWidth="0.3" />
        ))}
      </Layer>
      <div className="tg-name fr-line" style={{ fontSize: fit(card.name, 1.15, 13) }}>
        {card.name}
      </div>
      <div className="tg-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · olympiade {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const TG_MASK = frameMask(WIN);
