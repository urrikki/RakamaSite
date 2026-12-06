import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./egypte.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Egypte » (id cahier) : une porte de temple d'or et de lapis.
// Corniche a gorge, disque solaire aile avec uraeus, colonnes de
// hieroglyphes, rayures du nemes, nom dans un cartouche royal.
// Animation : les ailes se deploient, puis les signes s'allument un a un.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(36, 54, 148, 170, 1);

/** Hieroglyphes simplifies (dessines dans une case 10 x 12) */
const GLYPHS = [
  // ankh
  "M5 0 C2 0 2 5 5 5 C8 5 8 0 5 0 Z M1 6 H9 M5 5 V12",
  // oeil
  "M0 4 Q5 0 10 4 Q5 8 0 4 Z M5 4 m-1.4 0 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0 M4 7 L3 11 M6 7 Q8 10 10 9",
  // plume
  "M5 0 C9 3 8 9 5 12 C2 9 1 3 5 0 Z M5 2 V12",
  // eau
  "M0 3 L2 1 L4 3 L6 1 L8 3 L10 1 M0 7 L2 5 L4 7 L6 5 L8 7 L10 5 M0 11 L2 9 L4 11 L6 9 L8 11 L10 9",
  // roseau
  "M4 12 V3 C4 0 8 0 7 3 C6 5 4 5 4 5 M6 12 V7",
  // oiseau
  "M1 10 L3 5 C3 2 7 1 8 4 L10 5 L8 6 L7 10 M3 10 H8",
];
const SIDE = Array.from({ length: 6 }, (_, i) => ({ y: 70 + i * 26, g: GLYPHS[i] }));

export function EgypteDefs(): ReactElement {
  return (
    <>
      <Mat id="eg-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="eg-lapis" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#3a5ad0"], [0.5, "#1a2a8a"], [1, "#0a1248"]]} />
      </linearGradient>
      <linearGradient id="eg-cornice" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff3c0"], [0.3, "#c8912b"], [0.7, "#6b4300"], [1, "#e0a92e"]]} />
      </linearGradient>
      <pattern id="eg-nemes" width="220" height="8" patternUnits="userSpaceOnUse">
        <rect width="220" height="4" fill="url(#eg-lapis)" />
        <rect y="4" width="220" height="4" fill="#d8a83a" />
      </pattern>
      <clipPath id="eg-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="eg-gate" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#eg-lapis)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.18" />
        {/* Corniche a gorge : cannelures alternees */}
        <rect x="4" y="4" width="212" height="40" fill="url(#eg-cornice)" stroke="#3a2600" strokeWidth="0.6" />
        {Array.from({ length: 26 }, (_, i) => (
          <rect key={i} x={6 + i * 8.1} y="8" width="5" height="26" rx="2" fill={["#1a2a8a", "#a8201a", "#1a7a5a"][i % 3]} opacity="0.85" />
        ))}
        <rect x="4" y="36" width="212" height="5" fill="url(#eg-gold)" stroke="#3a2600" strokeWidth="0.5" />
        <rect x="4" y="41" width="212" height="4" fill="url(#eg-nemes)" />
        {/* Montants : rayures du nemes et colonnes de signes */}
        <rect x="8" y="48" width="22" height="182" fill="url(#eg-nemes)" />
        <rect x="190" y="48" width="22" height="182" fill="url(#eg-nemes)" />
        <rect x="11" y="62" width="16" height="160" fill="#f2e2b8" stroke="url(#eg-gold)" strokeWidth="1.4" />
        <rect x="193" y="62" width="16" height="160" fill="#f2e2b8" stroke="url(#eg-gold)" strokeWidth="1.4" />
        {SIDE.map((s, i) => (
          <g key={i}>
            <path d={s.g} transform={`translate(14 ${s.y})`} fill="none" stroke="#1a2a8a" strokeWidth="1" strokeLinejoin="round" />
            <path d={GLYPHS[5 - i]} transform={`translate(196 ${s.y})`} fill="none" stroke="#1a2a8a" strokeWidth="1" strokeLinejoin="round" />
          </g>
        ))}
        {/* Encadrement d'or de l'image */}
        <InnerShadow d={WIN} clip="eg-clip" />
        <path d={rrect(32, 50, 156, 178, 2)} fill="none" stroke="url(#eg-gold)" strokeWidth="4" />
        <path d={WIN} fill="none" stroke="#3a2600" strokeWidth="0.8" />
        {/* Seuil et cartouche royal */}
        <rect x="4" y="232" width="212" height="5" fill="url(#eg-gold)" />
        <path d={rrect(22, 242, 168, 34, 17)} fill="#f2e2b8" stroke="url(#eg-gold)" strokeWidth="3" />
        <path d={rrect(22, 242, 168, 34, 17)} fill="none" stroke="#3a2600" strokeWidth="0.6" />
        <rect x="192" y="240" width="5" height="38" rx="1" fill="url(#eg-gold)" stroke="#3a2600" strokeWidth="0.5" />
      </symbol>
    </>
  );
}

export function Egypte({ card, day }: P) {
  return (
    <div className="sk sk-egypte" style={{ "--fr-mask": EG_MASK } as CSSProperties}>
      <Win x={36} y={54} w={148} h={170} r={1} className="eg-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="eg-frame">
        <use href="#eg-gate" />
      </Layer>
      <Layer className="eg-live">
        {/* Signes qui s'allument (or) l'un apres l'autre */}
        {SIDE.flatMap((s, i) => [
          <path key={`l${i}`} className="eg-glow" style={{ "--i": i } as CSSProperties} d={s.g} transform={`translate(14 ${s.y})`} fill="none" stroke="#ffd860" strokeWidth="1.2" strokeLinejoin="round" />,
          <path key={`r${i}`} className="eg-glow" style={{ "--i": i } as CSSProperties} d={GLYPHS[5 - i]} transform={`translate(196 ${s.y})`} fill="none" stroke="#ffd860" strokeWidth="1.2" strokeLinejoin="round" />,
        ])}
        {/* Disque solaire aile */}
        <g className="eg-wings">
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(110 24) scale(${d} 1)`}>
              {[0, 1, 2].map((k) => (
                <path key={k} d={`M10 ${-4 + k * 3} C30 ${-10 + k * 3} 50 ${-8 + k * 4} ${64 - k * 10} ${-2 + k * 3} C46 ${2 + k * 3} 28 ${3 + k * 2} 10 ${3 + k * 2} Z`} fill={["url(#eg-gold)", "#1a2a8a", "#a8201a"][k]} stroke="#3a2600" strokeWidth="0.4" />
              ))}
            </g>
          ))}
        </g>
        <circle className="eg-disk" cx="110" cy="23" r="9" fill="#c8241e" stroke="url(#eg-gold)" strokeWidth="2" />
        <path d="M104 31 C100 34 102 38 106 36 M116 31 C120 34 118 38 114 36" fill="none" stroke="url(#eg-gold)" strokeWidth="1.4" />
      </Layer>
      <div className="eg-name fr-line" style={{ fontSize: fit(card.name, 1.2, 14) }}>
        {card.name}
      </div>
      <div className="eg-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · an {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const EG_MASK = frameMask(WIN);
