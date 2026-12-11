import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./ruche-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ruche » (id tableau), version du 2026-12-08.
// Un rayon de miel : tout le fond est fait d'alveoles de cire, l'image est
// une grande alveole hexagonale. Le miel coule du haut en gouttes qui
// s'allongent et tombent, trois abeilles volent autour. Le nom est sur
// l'etiquette du pot. Le jour : sept alveoles en bas, une de plus se
// remplit de miel chaque jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HEX = { cx: 110, cy: 122, r: 98 };
const hexPts = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((60 * i - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  });
const HEX_D = `M${hexPts(HEX.cx, HEX.cy, HEX.r).join(" L")} Z`;
const HEX_OUT = `M${hexPts(HEX.cx, HEX.cy, HEX.r + 7).join(" L")} Z`;
const HW = Math.sqrt(3) * HEX.r;
const DRIPS: [number, number, number][] = [
  [28, 14, 0],
  [74, 22, 1.6],
  [150, 18, 0.8],
  [196, 12, 2.4],
];
const BEES = [0, 1, 2];

export function RucheDefs(): ReactElement {
  return (
    <>
      <pattern id="jk-comb" width="17.32" height="30" patternUnits="userSpaceOnUse" patternTransform="scale(0.9)">
        <rect width="17.32" height="30" fill="#c88a1a" />
        <path d="M8.66 0 L17.32 5 V15 L8.66 20 L0 15 V5 Z M0 15 L-8.66 20 M17.32 15 L26 20 M8.66 20 V30" fill="none" stroke="#f4c860" strokeWidth="1.4" />
        <path d="M8.66 2.5 L15 6.2 V13.8 L8.66 17.5 L2.3 13.8 V6.2 Z" fill="#a86a10" opacity="0.5" />
      </pattern>
      <linearGradient id="jk-honey" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffd860"], [0.6, "#f0a020"], [1, "#c06a08"]]} />
      </linearGradient>
      <radialGradient id="jk-shade" cx="50%" cy="40%" r="70%">
        <Stops s={[[0, "rgba(60,30,0,0)"], [1, "rgba(60,30,0,0.55)"]]} />
      </radialGradient>
      <symbol id="jk-comb-sym" viewBox="0 0 220 307">
        <path d={`${FULL} ${HEX_D}`} fillRule="evenodd" fill="url(#jk-comb)" />
        <path d={`${FULL} ${HEX_D}`} fillRule="evenodd" fill="url(#jk-shade)" />
        <path d={`${HEX_OUT} ${HEX_D}`} fillRule="evenodd" fill="#f4c860" stroke="#8a5408" strokeWidth="0.8" />
        <path d={HEX_D} fill="none" stroke="#8a5408" strokeWidth="1" />
        {/* Coulure de miel en haut */}
        <path d="M0 0 H220 V8 Q200 14 186 8 Q170 4 156 12 Q140 18 124 8 Q100 2 84 12 Q66 20 50 10 Q30 4 16 12 Q6 14 0 10 Z" fill="url(#jk-honey)" />
        {/* Etiquette du pot */}
        <path d="M22 238 H198 Q206 254 198 270 H22 Q14 254 22 238 Z" fill="#fbf2d8" stroke="#8a5408" strokeWidth="1" />
        <path d="M28 242 H192 M28 266 H192" stroke="#c88a1a" strokeWidth="0.5" strokeDasharray="2 1.5" />
      </symbol>
    </>
  );
}

export function Ruche({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jk">
      <Win x={HEX.cx - HW / 2} y={HEX.cy - HEX.r} w={HW} h={HEX.r * 2} className="jk-hex">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#jk-comb-sym" />
      </Layer>
      <Layer className="jk-live">
        {DRIPS.map(([x, y, dl], i) => (
          <g key={i} className="jk-drip" style={{ "--dl": `${dl}s`, transformOrigin: `${x}px ${y - 6}px` } as CSSProperties}>
            <path d={`M${x - 3} ${y - 6} Q${x - 3} ${y + 4} ${x} ${y + 6} Q${x + 3} ${y + 4} ${x + 3} ${y - 6} Z`} fill="url(#jk-honey)" />
          </g>
        ))}
        {/* Alveoles du jour */}
        {Array.from({ length: 7 }, (_, i) => {
          const cx = 50 + i * 20;
          return (
            <path
              key={i}
              d={`M${hexPts(cx, 288, 10).join(" L")} Z`}
              fill={i < d ? "url(#jk-honey)" : "#e8c070"}
              stroke="#8a5408"
              strokeWidth="1"
              className={i < d ? "jk-cell on" : "jk-cell"}
            />
          );
        })}
        {/* Abeilles */}
        {BEES.map((i) => (
          <g key={i} className={`jk-bee b${i}`}>
            <g className="jk-wings">
              <ellipse cx="-1.5" cy="-4" rx="3" ry="2" fill="#e8f4ff" opacity="0.85" />
              <ellipse cx="2" cy="-4" rx="3" ry="2" fill="#e8f4ff" opacity="0.85" />
            </g>
            <ellipse cx="0" cy="0" rx="5" ry="3.4" fill="#f4c020" stroke="#1a1206" strokeWidth="0.4" />
            <path d="M-1.5 -3.2 V3.2 M1.5 -3.2 V3.2" stroke="#1a1206" strokeWidth="1.1" />
            <circle cx="5" cy="0" r="1.8" fill="#1a1206" />
          </g>
        ))}
      </Layer>
      <div className="jk-rank">{rankTxt(card.rank)}</div>
      <div className="jk-name fr-line" style={{ fontSize: fit(card.name, 1.3, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="jk-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
