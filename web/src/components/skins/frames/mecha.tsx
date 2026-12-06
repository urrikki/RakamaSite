import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, chamfer, fit, frameMask, rankTxt } from "./kit";
import "./mecha.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Mecha » (id neon) : le cockpit d'un robot geant.
// Plaques de blindage a pans coupes, rivets, bandes de danger, hublot
// de visee, jauges laterales, voyants, plaque d'unite, ecran tactique.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WX = 22;
const WY = 40;
const WW = 176;
const WH = 182;
const WIN = chamfer(WX, WY, WW, WH, 18);

/** Plaques de blindage (polygones) et leurs rivets */
const PLATES = [
  "M0 0 H96 L86 30 H0 Z",
  "M124 0 H220 V30 H134 Z",
  "M0 34 H16 V150 L0 160 Z",
  "M204 34 H220 V160 L204 150 Z",
  "M0 164 L16 154 V232 H0 Z",
  "M220 164 L204 154 V232 H220 Z",
  "M0 236 H220 V307 H0 Z",
];
const RIVETS = [
  [8, 8], [78, 8], [142, 8], [212, 8], [8, 24], [212, 24],
  [8, 46], [212, 46], [8, 140], [212, 140], [8, 176], [212, 176], [8, 224], [212, 224],
  [10, 244], [210, 244], [10, 298], [210, 298],
];

export function MechaDefs(): ReactElement {
  return (
    <>
      <Mat id="me-steel" s={[[0, "#1c2028"], [0.16, "#4a5260"], [0.28, "#9aa4b4"], [0.42, "#353b46"], [0.6, "#6a7484"], [0.8, "#232830"], [1, "#4c5462"]]} />
      <Mat id="me-plate" s={[[0, "#2a2f38"], [0.3, "#3c434e"], [0.6, "#262b33"], [1, "#363c46"]]} />
      <pattern id="me-hazard" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="12" height="12" fill="#ffb21a" />
        <rect width="6" height="12" fill="#14161a" />
      </pattern>
      <linearGradient id="me-screen" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#04141c"], [1, "#020a10"]]} />
      </linearGradient>
      <clipPath id="me-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="me-cockpit" viewBox="0 0 220 307">
        {/* Coque percee du hublot, grain */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#me-steel)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.18" />
        {/* Plaques : biseau clair en haut, joint sombre */}
        {PLATES.map((d, i) => (
          <g key={i}>
            <path d={d} fill="url(#me-plate)" stroke="#0a0c10" strokeWidth="1.2" />
            <path d={d} fill="none" stroke="#a8b2c2" strokeWidth="0.45" opacity="0.5" transform="translate(0.6 0.6)" />
          </g>
        ))}
        {/* Bandes de danger */}
        <rect x="96" y="2" width="28" height="9" fill="url(#me-hazard)" stroke="#0a0c10" strokeWidth="0.6" />
        <rect x="0" y="232" width="220" height="5" fill="url(#me-hazard)" />
        {/* Cerclage du hublot, ombre */}
        <path d={chamfer(WX - 6, WY - 6, WW + 12, WH + 12, 22)} fill="none" stroke="#0a0c10" strokeWidth="4" />
        <path d={chamfer(WX - 6, WY - 6, WW + 12, WH + 12, 22)} fill="none" stroke="url(#me-steel)" strokeWidth="2.4" />
        <InnerShadow d={WIN} clip="me-clip" />
        <path d={WIN} fill="none" stroke="#ff8a1a" strokeWidth="1" opacity="0.8" />
        {/* Rivets */}
        {RIVETS.map(([x, y], i) => (
          <g key={`r${i}`}>
            <circle cx={x} cy={y} r="2" fill="url(#me-steel)" stroke="#0a0c10" strokeWidth="0.5" />
            <circle cx={x - 0.6} cy={y - 0.6} r="0.6" fill="#e8eef8" opacity="0.8" />
          </g>
        ))}
        {/* Jauges laterales (cadres) */}
        <rect x="3" y="58" width="9" height="76" rx="1" fill="#05090c" stroke="#0a0c10" strokeWidth="0.8" />
        <rect x="208" y="58" width="9" height="76" rx="1" fill="#05090c" stroke="#0a0c10" strokeWidth="0.8" />
        {/* Ecran tactique (nom) et plaque d'unite (rang) */}
        <rect x="18" y="244" width="184" height="30" rx="2" fill="url(#me-screen)" stroke="#2ee8ff" strokeWidth="0.8" />
        <path d="M22 248 H198" stroke="#2ee8ff" strokeWidth="0.4" opacity="0.4" />
        <rect x="18" y="280" width="118" height="18" rx="2" fill="url(#me-screen)" stroke="#2ee8ff" strokeWidth="0.6" opacity="0.9" />
        <rect x="142" y="280" width="60" height="18" rx="2" fill="#2a1a04" stroke="#ffb21a" strokeWidth="0.8" />
        <rect x="40" y="10" width="44" height="14" rx="1.5" fill="#05090c" stroke="#ffb21a" strokeWidth="0.7" />
      </symbol>
    </>
  );
}

const LEDS = [
  [134, 11, "#ff3a3a"],
  [142, 11, "#ffb21a"],
  [150, 11, "#2eff8a"],
  [158, 11, "#2ee8ff"],
] as const;

export function Mecha({ card, day }: P) {
  return (
    <div className="sk sk-mecha" style={{ "--fr-mask": ME_MASK } as CSSProperties}>
      <Win x={WX} y={WY} w={WW} h={WH} className="me-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <i className="me-scanline" />
      </Win>
      <Layer className="me-frame">
        <use href="#me-cockpit" />
      </Layer>
      {/* Interface de visee : crochets aux coins, reticule hors visage, jauges, voyants */}
      <Layer className="me-hud">
        <g className="me-trace" fill="none" stroke="#2ee8ff" strokeWidth="1.2" strokeLinecap="square">
          <path pathLength={1} d={`M${WX + 6} ${WY + 26} V${WY + 8} H${WX + 26}`} />
          <path pathLength={1} d={`M${WX + WW - 26} ${WY + 8} H${WX + WW - 6} V${WY + 26}`} />
          <path pathLength={1} d={`M${WX + 6} ${WY + WH - 26} V${WY + WH - 8} H${WX + 26}`} />
          <path pathLength={1} d={`M${WX + WW - 26} ${WY + WH - 8} H${WX + WW - 6} V${WY + WH - 26}`} />
        </g>
        <g className="me-gauge l">
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x="4.5" y={124 - i * 8} width="6" height="5.4" fill={i < 6 ? "#2eff8a" : i < 8 ? "#ffb21a" : "#ff3a3a"} />
          ))}
        </g>
        <g className="me-gauge r">
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x="209.5" y={124 - i * 8} width="6" height="5.4" fill={i < 5 ? "#2ee8ff" : "#7affff"} />
          ))}
        </g>
        {LEDS.map(([x, y, c], i) => (
          <circle key={i} className="me-led" style={{ "--i": i } as CSSProperties} cx={x} cy={y} r="2.4" fill={c} />
        ))}
      </Layer>
      <div className="me-unit fr-line">UNIT</div>
      <div className="me-name fr-line" style={{ fontSize: fit(card.name, 1.25, 16) }}>
        {card.name}
      </div>
      <div className="me-anime fr-line">
        {card.anime} · J{day}
      </div>
      <div className="me-rank fr-line">{rankTxt(card.rank)}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const ME_MASK = frameMask(WIN);
