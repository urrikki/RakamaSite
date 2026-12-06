import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./alchimie.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Alchimie » (id fiche) : l'etabli d'un alchimiste.
// Ardoise sombre, cercle de transmutation grave (triangle, carre, signes
// des sept metaux), cadre de laiton, deux fioles sur l'etabli,
// etiquette de parchemin pour le nom.
// Animation : le cercle se trace en lumiere verte, les fioles bouillonnent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(38, 56, 144, 162, 3);
const CX = 110;
const CY = 137;

/** Signes des metaux (soleil, lune, venus, mars, jupiter, saturne, mercure), en 10 x 10 */
const METALS = [
  "M5 1 A4 4 0 1 1 4.9 1 Z M5 4.6 A0.4 0.4 0 1 1 4.9 4.6 Z",
  "M6 1 A4 4 0 1 0 6 9 A3 4 0 1 1 6 1 Z",
  "M5 0 A3 3 0 1 1 4.9 0 Z M5 6 V10 M3 8 H7",
  "M4 3 A3 3 0 1 0 4.1 3 Z M6 4 L9 1 M6.4 1 H9 V3.6",
  "M2 2 C4 0 6 2 3 6 H9 M7 3 V10",
  "M3 0 V8 C3 10 6 10 7 8 C8 6 5 5 3 6 M1 2 H5",
  "M5 3 A2.4 2.4 0 1 1 4.9 3 Z M3 0 C3 2 7 2 7 0 M5 7.8 V10 M3.4 9 H6.6",
];

export function AlchimieDefs(): ReactElement {
  return (
    <>
      <radialGradient id="al-slate" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "#2a3230"], [0.6, "#161c1c"], [1, "#0a0c0e"]]} />
      </radialGradient>
      <Mat id="al-brass" s={[[0, "#5a3e0a"], [0.18, "#d8aa44"], [0.3, "#fff0b8"], [0.46, "#b8862a"], [0.64, "#f0cc6a"], [0.82, "#7a5410"], [1, "#d8aa44"]]} />
      <linearGradient id="al-parch" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f2e2b8"], [0.5, "#e2c890"], [1, "#c8a464"]]} />
      </linearGradient>
      <linearGradient id="al-glass" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#ffffff40"], [0.3, "#ffffff10"], [0.7, "#ffffff08"], [1, "#ffffff30"]]} />
      </linearGradient>
      <linearGradient id="al-green" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#9affb0"], [1, "#1a8a4a"]]} />
      </linearGradient>
      <linearGradient id="al-violet" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#e0a0ff"], [1, "#5a1a8a"]]} />
      </linearGradient>
      <clipPath id="al-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="al-bench" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#al-slate)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.22" />
        {/* Cercle de transmutation grave (craie) */}
        <g fill="none" stroke="#c8d4cc" strokeWidth="0.6" opacity="0.55">
          <circle cx={CX} cy={CY} r="104" />
          <circle cx={CX} cy={CY} r="98" />
          <path d={`M${CX} ${CY - 104} L${CX + 90} ${CY + 52} L${CX - 90} ${CY + 52} Z`} />
          <path d={`M${CX} ${CY + 104} L${CX + 90} ${CY - 52} L${CX - 90} ${CY - 52} Z`} />
        </g>
        {METALS.map((d, i) => {
          const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
          return <path key={i} d={d} transform={`translate(${CX + 101 * Math.cos(a) - 5} ${CY + 101 * Math.sin(a) - 5})`} fill="none" stroke="#e8f0ea" strokeWidth="0.8" />;
        })}
        {/* Cadre de laiton */}
        <InnerShadow d={WIN} clip="al-clip" />
        <path d={rrect(33, 51, 154, 172, 5)} fill="none" stroke="url(#al-brass)" strokeWidth="4" />
        <path d={WIN} fill="none" stroke="#2a1a04" strokeWidth="0.8" />
        {/* Etabli */}
        <rect x="0" y="262" width="220" height="45" fill="#2a1608" />
        <rect x="0" y="262" width="220" height="3" fill="#5a3418" />
        {/* Fioles : verre et goulot */}
        {[24, 196].map((x) => (
          <g key={x}>
            <path d={`M${x - 4} 236 V246 C${x - 14} 250 ${x - 16} 264 ${x - 12} 270 H${x + 12} C${x + 16} 264 ${x + 14} 250 ${x + 4} 246 V236 Z`} fill="url(#al-glass)" stroke="#dfe8e4" strokeWidth="0.7" />
            <rect x={x - 5} y="232" width="10" height="4" rx="1" fill="#6a4a2a" />
          </g>
        ))}
        {/* Etiquette de parchemin */}
        <path d="M50 244 H170 L176 250 V286 L170 292 H50 L44 286 V250 Z" fill="url(#al-parch)" stroke="#5a3a10" strokeWidth="0.8" />
        <path d="M52 250 H168 M52 286 H168" stroke="#8a5a2a" strokeWidth="0.4" />
      </symbol>
    </>
  );
}

export function Alchimie({ card, day }: P) {
  return (
    <div className="sk sk-alchimie" style={{ "--fr-mask": AL_MASK } as CSSProperties}>
      <Win x={38} y={56} w={144} h={162} r={3} className="al-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="al-frame">
        <use href="#al-bench" />
      </Layer>
      <Layer className="al-trace">
        <circle className="al-ring" cx={CX} cy={CY} r="104" pathLength={1} fill="none" stroke="#7affa0" strokeWidth="1.4" />
        <path className="al-ring al-ring2" d={`M${CX} ${CY - 104} L${CX + 90} ${CY + 52} L${CX - 90} ${CY + 52} Z`} pathLength={1} fill="none" stroke="#7affa0" strokeWidth="1" />
      </Layer>
      <Layer className="al-live">
        {[24, 196].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 12.6} 258 C${x - 13} 264 ${x - 12} 268 ${x - 11} 269 H${x + 11} C${x + 12} 268 ${x + 13} 264 ${x + 12.6} 258 Z`} fill={i ? "url(#al-violet)" : "url(#al-green)"} opacity="0.85" />
            {[0, 1, 2, 3].map((k) => (
              <circle key={k} className="al-bubble" style={{ "--i": k + i * 0.5 } as CSSProperties} cx={x - 5 + k * 3.4} cy="266" r={0.8 + (k % 2) * 0.5} fill="#fff" />
            ))}
          </g>
        ))}
      </Layer>
      <div className="al-name fr-line" style={{ fontSize: fit(card.name, 1.15, 13) }}>
        {card.name}
      </div>
      <div className="al-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · œuvre {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const AL_MASK = frameMask(WIN);
