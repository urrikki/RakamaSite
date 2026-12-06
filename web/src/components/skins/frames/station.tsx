import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, chamfer, fit, frameMask, rankTxt } from "./kit";
import "./station.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Station spatiale » (id passeport) : le sas d'une station.
// Panneaux blancs rivetes, bandes de danger orange, hublot chanfreine,
// diodes d'etat, ecran de bord pour le nom, Terre en contrebas.
// Animation : les portes du sas s'ouvrent, puis diodes et balayage.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = chamfer(32, 44, 156, 180, 14);

export function StationDefs(): ReactElement {
  return (
    <>
      <Mat id="ss-panel" s={[[0, "#9aa2ac"], [0.18, "#f2f4f6"], [0.34, "#c8ced6"], [0.5, "#ffffff"], [0.68, "#b8c0ca"], [0.84, "#e6eaee"], [1, "#8a929c"]]} />
      <Mat id="ss-metal" s={[[0, "#3a4250"], [0.2, "#aab4c0"], [0.4, "#5a6472"], [0.6, "#c8d0da"], [0.8, "#4a5260"], [1, "#8a94a0"]]} />
      <pattern id="ss-hazard" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="10" height="10" fill="#1a1a1e" />
        <rect width="5" height="10" fill="#ff8a1a" />
      </pattern>
      <radialGradient id="ss-earth" cx="50%" cy="0%" r="100%">
        <Stops s={[[0, "#bfe8ff"], [0.12, "#3a8ad8"], [0.4, "#1a4a8a"], [1, "#04142a"]]} />
      </radialGradient>
      <clipPath id="ss-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ss-hatch" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ss-panel)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.1" />
        {/* Joints des panneaux et vis */}
        <path d="M0 34 H220 M0 234 H220 M16 34 V234 M204 34 V234" stroke="#7a828c" strokeWidth="0.8" />
        <path d="M0 35 H220 M0 235 H220" stroke="#fff" strokeWidth="0.5" />
        {[[6, 6], [214, 6], [6, 28], [214, 28], [6, 240], [214, 240], [6, 300], [214, 300]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="2" fill="url(#ss-metal)" />
            <path d={`M${x - 1.2} ${y} H${x + 1.2}`} stroke="#2a2e36" strokeWidth="0.5" />
          </g>
        ))}
        {/* Bandes de danger en haut */}
        <rect x="12" y="10" width="196" height="14" rx="2" fill="url(#ss-hazard)" stroke="#2a2e36" strokeWidth="0.6" />
        <rect x="80" y="8" width="60" height="18" rx="3" fill="#1a1e26" stroke="url(#ss-metal)" strokeWidth="1.2" />
        {/* Hublot : bague epaisse, ombre */}
        <InnerShadow d={WIN} clip="ss-clip" />
        <path d={chamfer(26, 38, 168, 192, 18)} fill="none" stroke="url(#ss-metal)" strokeWidth="5" />
        <path d={WIN} fill="none" stroke="#1a1e26" strokeWidth="1.2" />
        {/* Diodes laterales (logements) */}
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect x="5" y={70 + i * 24} width="7" height="12" rx="1.5" fill="#1a1e26" />
            <rect x="208" y={70 + i * 24} width="7" height="12" rx="1.5" fill="#1a1e26" />
          </g>
        ))}
        {/* Terre en contrebas et ecran de bord */}
        <path d="M0 307 V286 Q110 254 220 286 V307 Z" fill="url(#ss-earth)" />
        <path d="M0 286 Q110 254 220 286" fill="none" stroke="#bfe8ff" strokeWidth="1" opacity="0.8" />
        <path d={chamfer(28, 240, 164, 38, 6)} fill="#0a1220" stroke="url(#ss-metal)" strokeWidth="2" />
        <path d="M34 270 H120" stroke="#3affc8" strokeWidth="0.5" opacity="0.5" />
      </symbol>
    </>
  );
}

export function Station({ card, day }: P) {
  return (
    <div className="sk sk-station" style={{ "--fr-mask": SS_MASK } as CSSProperties}>
      <Win x={32} y={44} w={156} h={180} className="ss-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        {/* Portes du sas : ouvertes dans l'etat de repos */}
        <i className="ss-door ss-door-l" />
        <i className="ss-door ss-door-r" />
        <i className="ss-scan" />
      </Win>
      <Layer className="ss-frame">
        <use href="#ss-hatch" />
      </Layer>
      <Layer className="ss-live">
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect className="ss-led" style={{ "--i": i } as CSSProperties} x="6" y={71 + i * 24} width="5" height="10" rx="1" fill={i % 3 ? "#3affc8" : "#ff8a1a"} />
            <rect className="ss-led" style={{ "--i": 5 - i } as CSSProperties} x="209" y={71 + i * 24} width="5" height="10" rx="1" fill={i % 3 ? "#3affc8" : "#ff8a1a"} />
          </g>
        ))}
      </Layer>
      <div className="ss-tag">SAS {String(day).padStart(2, "0")}</div>
      <div className="ss-name fr-line" style={{ fontSize: fit(card.name, 1.1, 15) }}>
        {card.name}
      </div>
      <div className="ss-meta fr-line">
        {card.anime} · {rankTxt(card.rank)}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const SS_MASK = frameMask(WIN);
