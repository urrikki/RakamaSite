import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./serre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Serre botanique » (id aquarelle) : une serre victorienne.
// Fer forge peint en vert, eventail de nervures au-dessus de l'arc,
// vitres a petits carreaux sur les cotes, fougeres et feuillage qui
// debordent, gouttes de condensation, etiquette emaillee du nom.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M26 228 V118 A84 84 0 0 1 194 118 V228 Z";

/** Fronde de fougere : tige courbe et folioles alternees */
function Fern({ x, y, r, s }: { x: number; y: number; r: number; s: number }) {
  const leaves = Array.from({ length: 9 }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 C2 -14 6 -28 14 -40" fill="none" stroke="#2e5a2a" strokeWidth="1.2" />
      {leaves.map((i) => {
        const t = (i + 1) / 10;
        const px = 14 * t * t + 2 * t;
        const py = -40 * t;
        const l = 9 * (1 - t) + 2;
        return (
          <g key={i}>
            <ellipse cx={px - l * 0.55} cy={py} rx={l * 0.55} ry="1.6" transform={`rotate(-24 ${px - l * 0.55} ${py})`} fill="url(#se-leaf)" />
            <ellipse cx={px + l * 0.55} cy={py - 1} rx={l * 0.55} ry="1.6" transform={`rotate(24 ${px + l * 0.55} ${py - 1})`} fill="url(#se-leaf)" />
          </g>
        );
      })}
    </g>
  );
}

function BigLeaf({ x, y, r, s }: { x: number; y: number; r: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 C-10 -8 -12 -24 0 -34 C12 -24 10 -8 0 0 Z" fill="url(#se-leaf)" stroke="#1e3e1a" strokeWidth="0.6" />
      <path d="M0 -2 V-32 M0 -12 L-6 -18 M0 -12 L6 -18 M0 -22 L-4 -27 M0 -22 L4 -27" stroke="#9fd08a" strokeWidth="0.5" opacity="0.7" fill="none" />
    </g>
  );
}

export function SerreDefs(): ReactElement {
  return (
    <>
      <Mat id="se-iron" s={[[0, "#0e2a1e"], [0.2, "#2a5a40"], [0.32, "#5a9a74"], [0.48, "#1a3e2c"], [0.66, "#3a6e52"], [0.84, "#0e2418"], [1, "#2a5a40"]]} />
      <linearGradient id="se-glass" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "rgba(220,245,235,0.55)"], [0.5, "rgba(160,210,190,0.3)"], [1, "rgba(200,235,220,0.45)"]]} />
      </linearGradient>
      <linearGradient id="se-leaf" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#8ad07a"], [0.5, "#3e8a3a"], [1, "#1e4a1e"]]} />
      </linearGradient>
      <linearGradient id="se-enamel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffffff"], [0.6, "#eef4ee"], [1, "#c8d4c8"]]} />
      </linearGradient>
      <pattern id="se-panes" width="14" height="16" patternUnits="userSpaceOnUse">
        <rect width="14" height="16" fill="url(#se-glass)" />
        <path d="M0 0.6 H14 M0.6 0 V16" stroke="#123a28" strokeWidth="1.2" />
      </pattern>
      <clipPath id="se-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="se-house" viewBox="0 0 220 307">
        {/* Vitres a petits carreaux sur un fond de verdure sombre */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="#0c2018" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#se-panes)" />
        {/* Eventail de nervures au-dessus de l'arc */}
        {Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI + (i / 10) * Math.PI;
          return <line key={i} x1={110 + Math.cos(a) * 84} y1={118 + Math.sin(a) * 84} x2={110 + Math.cos(a) * 160} y2={118 + Math.sin(a) * 160} stroke="url(#se-iron)" strokeWidth="2.6" />;
        })}
        <path d="M14 118 A96 96 0 0 1 206 118" fill="none" stroke="url(#se-iron)" strokeWidth="3" />
        {/* Montants de fer forge et volutes */}
        {[10, 210].map((x, i) => (
          <rect key={i} x={x - 4} y="0" width="8" height="307" fill="url(#se-iron)" stroke="#06140c" strokeWidth="0.6" />
        ))}
        <rect x="0" y="0" width="220" height="7" fill="url(#se-iron)" />
        <InnerShadow d={WIN} clip="se-clip" />
        <path d={WIN} fill="none" stroke="url(#se-iron)" strokeWidth="4" />
        <path d={WIN} fill="none" stroke="#a8d8bc" strokeWidth="0.5" opacity="0.6" />
        {/* Feuillage qui deborde sur les bords */}
        <Fern x={10} y={236} r={10} s={1.3} />
        <Fern x={210} y={236} r={-10} s={-1.3} />
        <BigLeaf x={24} y={240} r={-30} s={1.1} />
        <BigLeaf x={196} y={240} r={30} s={1.1} />
        <Fern x={16} y={92} r={70} s={0.9} />
        <Fern x={204} y={92} r={-70} s={-0.9} />
        {/* Socle de briques et etiquette emaillee */}
        <rect x="0" y="236" width="220" height="71" fill="#5a2a1c" />
        <path d="M0 252 H220 M0 268 H220 M0 284 H220 M0 300 H220" stroke="#3a160c" strokeWidth="1" />
        <path d="M30 236 V252 M80 236 V252 M130 236 V252 M180 236 V252 M55 252 V268 M105 252 V268 M155 252 V268 M205 252 V268 M30 268 V284 M80 268 V284 M130 268 V284 M180 268 V284 M55 284 V300 M105 284 V300 M155 284 V300" stroke="#3a160c" strokeWidth="1" />
        <path d={rrect(30, 244, 160, 34, 5)} fill="#06140c" opacity="0.5" transform="translate(0 1.4)" />
        <path d={rrect(30, 244, 160, 34, 5)} fill="url(#se-enamel)" stroke="#1e4a32" strokeWidth="2" />
        <path d={rrect(34, 248, 152, 26, 3)} fill="none" stroke="#1e4a32" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

const DROPS = [
  { x: 6, d: 0 },
  { x: 16, d: -2.2 },
  { x: 204, d: -1.1 },
  { x: 214, d: -3.3 },
];

export function Serre({ card, day }: P) {
  return (
    <div className="sk sk-serre" style={{ "--fr-mask": SE_MASK } as CSSProperties}>
      <Win x={26} y={34} w={168} h={194} className="se-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="se-frame">
        <use href="#se-house" />
      </Layer>
      {DROPS.map((d, i) => (
        <i key={i} className="se-drop" style={{ left: `${(d.x / 220) * 100}%`, animationDelay: `${d.d}s` } as CSSProperties} />
      ))}
      <i className="se-sun" />
      <div className="se-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15) }}>
        {card.name}
      </div>
      <div className="se-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · spécimen {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const SE_MASK = frameMask(WIN);
