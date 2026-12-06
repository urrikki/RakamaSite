import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./chine.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Chine imperiale » (id encre) : un pavillon de la Cite interdite.
// Toit de tuiles vernissees jaunes aux coins releves, piliers laques rouges,
// soie jaune imperial a nuages, cloisonne turquoise, plaque de laque noire.
// Animation : les lanternes se balancent, les nuages de soie derivent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 58, 152, 168, 2);

/** Nuage xiangyun (volutes), centre en 0,0 */
const CLOUD = "M-12 4 C-16 4 -16 -2 -12 -2 C-12 -8 -4 -8 -3 -3 C-2 -8 8 -8 8 -2 C12 -2 13 4 9 4 Z M-6 0 C-6 -3 -2 -3 -2 0 M3 0 C3 -3 7 -3 7 0";

export function ChineDefs(): ReactElement {
  return (
    <>
      <linearGradient id="cn-silk" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f6d24a"], [0.5, "#e8b020"], [1, "#c88a10"]]} />
      </linearGradient>
      <Mat id="cn-red" s={[[0, "#5a0806"], [0.2, "#c81a12"], [0.36, "#ff6a4a"], [0.52, "#a81008"], [0.72, "#e02a1a"], [1, "#6a0a06"]]} />
      <Mat id="cn-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="cn-tile" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff0a0"], [0.4, "#f0c030"], [1, "#a87008"]]} />
      </linearGradient>
      <linearGradient id="cn-turq" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#5ad8c8"], [0.5, "#1a9a9a"], [1, "#0a5a62"]]} />
      </linearGradient>
      <clipPath id="cn-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="cn-pavilion" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#cn-silk)" />
        {[[20, 250], [200, 262], [110, 300], [60, 290], [170, 236]].map(([x, y], i) => (
          <path key={i} d={CLOUD} transform={`translate(${x} ${y}) scale(1.1)`} fill="none" stroke="#c88a10" strokeWidth="0.8" />
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.14" />
        {/* Toit : tuiles en canal, faitage, coins releves */}
        <path d="M0 40 C30 36 50 30 60 20 H160 C170 30 190 36 220 40 L214 48 H6 Z" fill="url(#cn-tile)" stroke="#6a4004" strokeWidth="0.8" />
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1={14 + i * 8.2} y1={i < 6 ? 38 - i * 2.4 : i > 17 ? 38 - (23 - i) * 2.4 : 24} x2={14 + i * 8.2} y2="47" stroke="#a87008" strokeWidth="1.4" />
        ))}
        <path d="M54 20 H166 L170 14 H50 Z" fill="url(#cn-turq)" stroke="#0a3a40" strokeWidth="0.6" />
        <path d="M0 40 C-2 34 2 30 6 32 M220 40 C222 34 218 30 214 32" fill="none" stroke="#6a4004" strokeWidth="1.6" />
        {/* Linteau cloisonne */}
        <rect x="14" y="48" width="192" height="8" fill="url(#cn-turq)" stroke="url(#cn-gold)" strokeWidth="1" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${20 + i * 16} 52 l4 -3 l4 3 l-4 3 Z`} fill="#c81a12" stroke="url(#cn-gold)" strokeWidth="0.5" />
        ))}
        {/* Piliers laques */}
        {[22, 198].map((x) => (
          <g key={x}>
            <rect x={x - 8} y="56" width="16" height="176" fill="url(#cn-red)" stroke="#3a0404" strokeWidth="0.6" />
            <rect x={x - 9} y="56" width="18" height="6" fill="url(#cn-gold)" />
            <rect x={x - 9} y="226" width="18" height="6" fill="url(#cn-gold)" />
          </g>
        ))}
        <InnerShadow d={WIN} clip="cn-clip" />
        <path d={rrect(31, 55, 158, 174, 3)} fill="none" stroke="url(#cn-gold)" strokeWidth="2.4" />
        {/* Plaque de laque noire */}
        <path d={rrect(30, 240, 160, 52, 3)} fill="url(#cn-turq)" stroke="url(#cn-gold)" strokeWidth="1.6" />
        <path d={rrect(36, 246, 148, 40, 2)} fill="#120a08" stroke="url(#cn-gold)" strokeWidth="1" />
      </symbol>
    </>
  );
}

export function Chine({ card, day }: P) {
  return (
    <div className="sk sk-chine" style={{ "--fr-mask": CN_MASK } as CSSProperties}>
      <Win x={34} y={58} w={152} h={168} r={2} className="cn-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="cn-frame">
        <use href="#cn-pavilion" />
      </Layer>
      <Layer className="cn-live">
        {[16, 204].map((x, i) => (
          <g key={x} className="cn-lantern" style={{ "--i": i, transformOrigin: `${x / 2.2}% 15.6%` } as CSSProperties}>
            <line x1={x} y1="48" x2={x} y2="62" stroke="#3a0404" strokeWidth="0.8" />
            <rect x={x - 4} y="61" width="8" height="2.4" fill="url(#cn-gold)" />
            <ellipse cx={x} cy="72" rx="8.6" ry="10" fill="url(#cn-red)" className="cn-glow" />
            <path d={`M${x - 8.4} 72 H${x + 8.4} M${x} 62 V82`} stroke="#ffb03a" strokeWidth="0.5" opacity="0.7" />
            <rect x={x - 4} y="81" width="8" height="2.4" fill="url(#cn-gold)" />
            <path d={`M${x} 83 V96`} stroke="#c81a12" strokeWidth="1.6" />
          </g>
        ))}
        {[[60, 30], [150, 26]].map(([x, y], i) => (
          <path key={i} className="cn-cloud" style={{ "--i": i } as CSSProperties} d={CLOUD} transform={`translate(${x} ${y - 20}) scale(0.9)`} fill="#fffaf0" opacity="0.9" />
        ))}
      </Layer>
      <div className="cn-name fr-line" style={{ fontSize: fit(card.name, 1.2, 13) }}>
        {card.name}
      </div>
      <div className="cn-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · dynastie {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const CN_MASK = frameMask(WIN);
