import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect, starPts } from "./kit";
import "./robot.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Robot en fer-blanc » (id bureau) : un jouet mecanique des
// annees 50. Tole lithographiee rouge et creme, rivets, ecran de poitrine,
// yeux-lampes, antenne, deux cadrans, cle de remontage sur le flanc.
// Animation : la cle tourne, les aiguilles battent, l'antenne clignote.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 52, 152, 162, 12);

/** Rivets le long d'un segment */
const rivets = (x0: number, y0: number, x1: number, y1: number, n: number) =>
  Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), y0 + ((y1 - y0) * i) / (n - 1)] as const);
const RIVETS = [
  ...rivets(12, 46, 208, 46, 14),
  ...rivets(12, 220, 208, 220, 14),
  ...rivets(12, 58, 12, 208, 9),
  ...rivets(208, 58, 208, 208, 9),
];

export function RobotDefs(): ReactElement {
  return (
    <>
      <Mat id="rb-tin" s={[[0, "#6a0e0e"], [0.18, "#d8302a"], [0.3, "#ff8a6a"], [0.42, "#c8241e"], [0.62, "#e84a3a"], [0.82, "#8a1414"], [1, "#d8302a"]]} />
      <Mat id="rb-steel" s={[[0, "#4a5260"], [0.2, "#e8eef4"], [0.36, "#9aa4b0"], [0.52, "#ffffff"], [0.7, "#7a8490"], [0.86, "#d4dae2"], [1, "#4a5260"]]} />
      <Mat id="rb-cream" s={[[0, "#e8d8b0"], [0.4, "#fff6dc"], [0.7, "#f0e0bc"], [1, "#d8c498"]]} />
      <radialGradient id="rb-lamp" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#fffbe0"], [0.4, "#ffd23a"], [1, "#a86a00"]]} />
      </radialGradient>
      <pattern id="rb-litho" width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="10" height="10" fill="none" />
        <circle cx="5" cy="5" r="0.9" fill="#ffe6c0" opacity="0.35" />
      </pattern>
      <clipPath id="rb-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="rb-body" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#rb-tin)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#rb-litho)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.14" />
        {/* Tete : bandeau creme, grille de bouche, deux orbites */}
        <path d={rrect(30, 8, 160, 32, 10)} fill="url(#rb-cream)" stroke="#3a0a0a" strokeWidth="1" />
        {[38, 182].map((x) => (
          <circle key={x} cx={x} cy={24} r={11} fill="url(#rb-steel)" stroke="#2a2a33" strokeWidth="0.8" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={70 + i * 9} y="18" width="5" height="12" rx="1.5" fill="#2a2a33" />
        ))}
        {/* Coutures de tole et rivets */}
        <path d="M6 46 H214 M6 220 H214" stroke="#3a0a0a" strokeWidth="1.2" />
        <path d="M6 47.2 H214 M6 221.2 H214" stroke="#ff9a7a" strokeWidth="0.5" opacity="0.6" />
        {RIVETS.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y + 0.4} r="1.9" fill="#3a0a0a" opacity="0.6" />
            <circle cx={x} cy={y} r="1.7" fill="url(#rb-steel)" />
          </g>
        ))}
        {/* Ecran de poitrine : lunette d'acier */}
        <InnerShadow d={WIN} clip="rb-clip" />
        <path d={rrect(28, 46, 164, 174, 16)} fill="none" stroke="url(#rb-steel)" strokeWidth="5" />
        <path d={WIN} fill="none" stroke="#1a1a22" strokeWidth="1" />
        {/* Panneau de commande : plaque creme et deux cadrans */}
        <path d={rrect(26, 228, 168, 26, 6)} fill="url(#rb-cream)" stroke="#3a0a0a" strokeWidth="1" />
        {[48, 172].map((x) => (
          <g key={x}>
            <circle cx={x} cy={278} r={17} fill="url(#rb-steel)" stroke="#2a2a33" strokeWidth="0.8" />
            <circle cx={x} cy={278} r={13.5} fill="#fff6dc" stroke="#2a2a33" strokeWidth="0.5" />
            {Array.from({ length: 7 }, (_, i) => {
              const a = Math.PI * (0.8 + (i / 6) * 1.4);
              return <line key={i} x1={x + 10 * Math.cos(a)} y1={278 + 10 * Math.sin(a)} x2={x + 12.5 * Math.cos(a)} y2={278 + 12.5 * Math.sin(a)} stroke={i > 4 ? "#c8241e" : "#2a2a33"} strokeWidth="0.9" />;
            })}
          </g>
        ))}
        {/* Etoile lithographiee entre les cadrans */}
        <polygon points={starPts(110, 280, 5, 9, 4)} fill="url(#rb-cream)" stroke="#3a0a0a" strokeWidth="0.6" opacity="0.9" />
      </symbol>
    </>
  );
}

export function Robot({ card, day }: P) {
  return (
    <div className="sk sk-robot" style={{ "--fr-mask": RB_MASK } as CSSProperties}>
      <Win x={34} y={52} w={152} h={162} r={12} className="rb-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="rb-frame">
        <use href="#rb-body" />
      </Layer>
      <Layer className="rb-live">
        {/* Yeux-lampes */}
        {[38, 182].map((x) => (
          <circle key={x} className="rb-eye" cx={x} cy={24} r={7} fill="url(#rb-lamp)" />
        ))}
        {/* Aiguilles des cadrans */}
        {[48, 172].map((x, i) => (
          <g key={x} className="rb-needle" style={{ "--i": i } as CSSProperties}>
            <line x1={x} y1={278} x2={x} y2={267} stroke="#c8241e" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx={x} cy={278} r="2" fill="#2a2a33" />
          </g>
        ))}
        {/* Cle de remontage sur le flanc droit */}
        <g className="rb-key">
          <rect x="200" y="128" width="12" height="4" fill="url(#rb-steel)" />
          <path d="M210 130 C210 118 220 116 220 122 V138 C220 144 210 142 210 130 Z" fill="url(#rb-steel)" stroke="#2a2a33" strokeWidth="0.6" />
        </g>
      </Layer>
      <div className="rb-name fr-line" style={{ fontSize: fit(card.name, 1.15, 15) }}>
        {card.name}
      </div>
      <div className="rb-meta fr-line">{card.anime}</div>
      <div className="rb-rank fr-line">
        {rankTxt(card.rank)} · modèle {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const RB_MASK = frameMask(WIN);
