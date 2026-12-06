import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./azteque.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Azteque » (id broderie) : une stele de pierre sculptee.
// Basalte grave de grecques en escalier (xicalcoliuhqui), incrustations
// de jade et de turquoise, coiffe de plumes de quetzal en cimier,
// plaque d'or martele pour le nom.
// Animation : les plumes s'ouvrent en eventail, l'or court dans les
// grecques, le disque solaire tourne.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 54, 152, 170, 2);

/** Grecque en escalier : marches et crochet, case de 16 x 16 */
const FRET_STEPS = "M0 16 V12 H3 V9 H6 V6 H9 V16 Z";
const FRET_HOOK = "M9 6 V0 H16 V10 H12 V4 H11 V6 Z";

export function AztequeDefs(): ReactElement {
  return (
    <>
      <linearGradient id="zt-stone" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#5a564e"], [0.4, "#3e3a34"], [0.7, "#4a463e"], [1, "#2a2824"]]} />
      </linearGradient>
      <Mat id="zt-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="zt-jade" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#8affc8"], [0.5, "#1a9a6a"], [1, "#04402a"]]} />
      </linearGradient>
      <linearGradient id="zt-turq" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#9af0ff"], [0.5, "#1ab0c8"], [1, "#0a5a6a"]]} />
      </linearGradient>
      <linearGradient id="zt-quetzal" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#0a4a2a"], [0.6, "#1ab05a"], [1, "#8affb0"]]} />
      </linearGradient>
      <pattern id="zt-fret" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="#2a2824" />
        <path d={FRET_STEPS} fill="#7a7468" />
        <path d={FRET_HOOK} fill="#8a3a2a" />
      </pattern>
      <clipPath id="zt-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="zt-stele" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#zt-stone)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.3" />
        {/* Bandes de grecques gravees */}
        <rect x="6" y="48" width="20" height="182" fill="url(#zt-fret)" stroke="#1a1814" strokeWidth="0.8" />
        <rect x="194" y="48" width="20" height="182" fill="url(#zt-fret)" stroke="#1a1814" strokeWidth="0.8" />
        {/* Incrustations aux coins */}
        {[[16, 40], [204, 40], [16, 238], [204, 238]].map(([x, y], i) => (
          <g key={i}>
            <rect x={x - 8} y={y - 8} width="16" height="16" fill="url(#zt-gold)" transform={`rotate(45 ${x} ${y})`} />
            <rect x={x - 5} y={y - 5} width="10" height="10" fill={i % 2 ? "url(#zt-turq)" : "url(#zt-jade)"} transform={`rotate(45 ${x} ${y})`} />
          </g>
        ))}
        {/* Encadrement : pierre taillee en gradins */}
        <InnerShadow d={WIN} clip="zt-clip" />
        <path d={rrect(30, 50, 160, 178, 2)} fill="none" stroke="#6a665c" strokeWidth="4" />
        <path d={rrect(27, 47, 166, 184, 2)} fill="none" stroke="#1a1814" strokeWidth="1.4" />
        <path d={WIN} fill="none" stroke="url(#zt-gold)" strokeWidth="1.6" />
        {/* Plaque d'or martele */}
        <path d="M24 244 H196 L204 254 V284 L196 294 H24 L16 284 V254 Z" fill="url(#zt-gold)" stroke="#3a2600" strokeWidth="1" />
        <path d="M30 250 H190 L196 256 V282 L190 288 H30 L24 282 V256 Z" fill="#2a1a08" stroke="#3a2600" strokeWidth="0.6" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={36 + i * 15.4} y="285" width="8" height="3" fill={i % 2 ? "url(#zt-jade)" : "url(#zt-turq)"} />
        ))}
      </symbol>
    </>
  );
}

export function Azteque({ card, day }: P) {
  return (
    <div className="sk sk-azteque" style={{ "--fr-mask": ZT_MASK } as CSSProperties}>
      <Win x={34} y={54} w={152} h={170} r={2} className="zt-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="zt-frame">
        <use href="#zt-stele" />
      </Layer>
      <Layer className="zt-live">
        {/* Or qui court dans les grecques */}
        {[16, 204].map((x, i) => (
          <rect key={x} className="zt-run" style={{ "--i": i } as CSSProperties} x={x - 10} y="48" width="20" height="24" fill="url(#zt-gold)" opacity="0.5" />
        ))}
        {/* Coiffe de plumes de quetzal */}
        {Array.from({ length: 11 }, (_, i) => {
          const r = -60 + i * 12;
          return (
            <g key={i} className="zt-feather" style={{ "--i": Math.abs(i - 5), "--r": `${r}deg` } as CSSProperties}>
              <path d="M110 44 C104 30 106 12 110 2 C114 12 116 30 110 44 Z" fill="url(#zt-quetzal)" stroke="#04281a" strokeWidth="0.4" />
              <circle cx="110" cy="10" r="2.2" fill={i % 2 ? "url(#zt-turq)" : "#e8c063"} />
            </g>
          );
        })}
        {/* Disque solaire */}
        <g className="zt-sun">
          <circle cx="110" cy="44" r="12" fill="url(#zt-gold)" stroke="#3a2600" strokeWidth="0.8" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M110 33 L112 37 H108 Z" fill="#3a2600" transform={`rotate(${i * 45} 110 44)`} />
          ))}
          <circle cx="110" cy="44" r="5" fill="url(#zt-turq)" stroke="#3a2600" strokeWidth="0.5" />
        </g>
      </Layer>
      <div className="zt-name fr-line" style={{ fontSize: fit(card.name, 1.15, 15) }}>
        {card.name}
      </div>
      <div className="zt-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · soleil {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const ZT_MASK = frameMask(WIN);
