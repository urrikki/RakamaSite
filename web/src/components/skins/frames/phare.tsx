import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect, starPts } from "./kit";
import "./phare.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Phare » (id chandeleur) : la lanterne d'un phare.
// Coupole de cuivre vert-de-gris et sa boule d'aeration, cage de laiton
// vitree, anneaux de lentille de Fresnel, faisceau qui tourne dans la
// nuit, balcon de fer, plaque de laiton du nom.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M28 226 V96 Q28 58 110 52 Q192 58 192 96 V226 Z";

/** Balustres du balcon */
const BALUSTERS = Array.from({ length: 14 }, (_, i) => 12 + i * 15.2);
/** Etoiles du ciel nocturne (fixes) */
const STARS = [
  [16, 70], [204, 64], [10, 140], [212, 120], [18, 196], [206, 188], [38, 52], [182, 48],
];

export function PhareDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ph-night" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#03081a"], [0.5, "#0a1838"], [1, "#122a52"]]} />
      </linearGradient>
      <Mat id="ph-copper" s={[[0, "#1e4a44"], [0.18, "#3e8a7c"], [0.3, "#9fd8c4"], [0.46, "#2e6a5e"], [0.64, "#5aa894"], [0.82, "#1a3e38"], [1, "#4a9484"]]} />
      <Mat id="ph-brass" s={[[0, "#5a3a10"], [0.18, "#c9963a"], [0.3, "#fbe3a0"], [0.45, "#a8762a"], [0.62, "#e6c070"], [0.8, "#7a5418"], [1, "#d8b060"]]} />
      <linearGradient id="ph-iron" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a404a"], [0.5, "#1a1e24"], [1, "#0a0c10"]]} />
      </linearGradient>
      <radialGradient id="ph-lamp">
        <stop offset="0" stopColor="#fffbe6" stopOpacity="0.95" />
        <stop offset="0.4" stopColor="#ffd98a" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ffb84a" stopOpacity="0" />
      </radialGradient>
      <clipPath id="ph-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ph-lantern" viewBox="0 0 220 307">
        {/* Nuit et etoiles autour de la lanterne */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ph-night)" />
        {STARS.map(([x, y], i) => (
          <polygon key={i} points={starPts(x, y, 4, 2.2, 0.5)} fill="#dfe8ff" opacity="0.8" />
        ))}
        {/* Coupole de cuivre, boule d'aeration et paratonnerre */}
        <path d="M18 70 Q18 30 110 22 Q202 30 202 70 Z" fill="url(#ph-copper)" stroke="#0e2622" strokeWidth="1" />
        <path d="M18 70 Q18 30 110 22 Q202 30 202 70 Z" fill="url(#gth-grain)" opacity="0.2" />
        {[50, 80, 110, 140, 170].map((x, i) => (
          <path key={i} d={`M${x} ${x === 110 ? 22 : 26 + Math.abs(110 - x) * 0.12} Q${110 + (x - 110) * 1.25} 46 ${110 + (x - 110) * 1.5} 70`} fill="none" stroke="#0e2622" strokeWidth="0.8" opacity="0.7" />
        ))}
        <path d="M30 52 Q70 32 110 30" fill="none" stroke="#d8fff0" strokeWidth="0.8" opacity="0.55" />
        <line x1="110" y1="2" x2="110" y2="14" stroke="#1a1e24" strokeWidth="1.4" />
        <circle cx="110" cy="16" r="6.4" fill="url(#ph-copper)" stroke="#0e2622" strokeWidth="0.8" />
        <circle cx="108" cy="14" r="1.6" fill="#d8fff0" opacity="0.8" />
        <rect x="14" y="68" width="192" height="6" rx="1.5" fill="url(#ph-brass)" stroke="#2a1806" strokeWidth="0.7" />
        {/* Cage de laiton : montants lateraux, ombre de la vitre */}
        <InnerShadow d={WIN} clip="ph-clip" />
        <path d={WIN} fill="none" stroke="url(#ph-brass)" strokeWidth="3.4" />
        <path d={WIN} fill="none" stroke="#2a1806" strokeWidth="0.8" />
        {[18, 202].map((x, i) => (
          <g key={i}>
            <rect x={x - 4} y="74" width="8" height="160" fill="url(#ph-brass)" stroke="#2a1806" strokeWidth="0.7" />
            {/* anneaux de lentille de Fresnel */}
            {Array.from({ length: 9 }, (_, k) => (
              <path key={k} d={`M${x - 3} ${84 + k * 16} q3 -3 6 0`} fill="none" stroke="#fff3c4" strokeWidth="0.7" opacity="0.7" />
            ))}
          </g>
        ))}
        {/* Balcon de fer */}
        <rect x="4" y="226" width="212" height="5" fill="url(#ph-iron)" stroke="#05070a" strokeWidth="0.6" />
        {BALUSTERS.map((x, i) => (
          <rect key={i} x={x - 1.2} y="231" width="2.4" height="15" fill="url(#ph-iron)" />
        ))}
        <rect x="4" y="245" width="212" height="4" fill="url(#ph-iron)" stroke="#05070a" strokeWidth="0.6" />
        <path d="M4 226.6 H216" stroke="#9aa4b4" strokeWidth="0.5" opacity="0.6" />
        {/* Plaque de laiton du nom */}
        <path d={rrect(26, 249, 168, 28, 4)} fill="#000" opacity="0.5" transform="translate(0 1.4)" />
        <path d={rrect(26, 249, 168, 28, 4)} fill="url(#ph-brass)" stroke="#2a1806" strokeWidth="1" />
        <path d={rrect(29.4, 252.4, 161.2, 21.2, 3)} fill="none" stroke="#2a1806" strokeWidth="0.6" opacity="0.7" />
        {[33, 187].map((x, i) => (
          <circle key={i} cx={x} cy="263" r="1.6" fill="#2a1806" />
        ))}
      </symbol>
    </>
  );
}

export function Phare({ card, day }: P) {
  return (
    <div className="sk sk-phare" style={{ "--fr-mask": PH_MASK } as CSSProperties}>
      <Win x={28} y={52} w={164} h={174} className="ph-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ph-frame">
        <use href="#ph-lantern" />
      </Layer>
      <i className="ph-beam" />
      <i className="ph-lamp" />
      <div className="ph-name fr-line" style={{ fontSize: fit(card.name, 1.3, 16) }}>
        {card.name}
      </div>
      <div className="ph-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · feu n° {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const PH_MASK = frameMask(WIN);
