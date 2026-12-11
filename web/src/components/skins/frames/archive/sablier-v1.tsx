import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./sablier-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Sablier » (id wanted), version du 2026-12-08.
// La carte est un grand sablier : deux montants de bois tourne, un chapeau
// en haut et en bas, le verre en deux bulbes. L'image remplit le bulbe du
// haut ; un filet de sable coule par le col. Dans le bulbe du bas, sur fond
// de nuit, le nom ; le tas de sable monte d'un cran chaque jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Bulbe du haut (sert aussi au clip-path de l'image, en % de 220 x 168 a partir de y 18) */
const TOP_BULB = "M22 18 H198 V80 C198 120 160 150 118 176 H102 C60 150 22 120 22 80 Z";
const LOW_BULB = "M102 176 H118 C160 202 198 232 198 268 V288 H22 V268 C22 232 60 202 102 176 Z";
const GRAINS = Array.from({ length: 8 }, (_, i) => i);

export function SablierDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ky-wood" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3a1c0a"], [0.35, "#a8622a"], [0.55, "#d08a44"], [1, "#4a240c"]]} />
      </linearGradient>
      <linearGradient id="ky-cap" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#c07a3a"], [0.5, "#7a3e14"], [1, "#3a1c0a"]]} />
      </linearGradient>
      <linearGradient id="ky-night" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#0e1a3a"], [1, "#1c0e2a"]]} />
      </linearGradient>
      <linearGradient id="ky-sand" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fbe0a0"], [1, "#c8924a"]]} />
      </linearGradient>
      <symbol id="ky-glass" viewBox="0 0 220 307">
        <path d={`${FULL} ${TOP_BULB}`} fillRule="evenodd" fill="#1a0e06" />
        <path d={LOW_BULB} fill="url(#ky-night)" />
        {/* Reflets du verre */}
        <path d="M30 40 C28 80 40 110 64 136" fill="none" stroke="#fff" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
        <path d="M190 40 V70" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.3" strokeLinecap="round" />
        <path d="M34 276 C34 246 52 222 80 204" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.25" strokeLinecap="round" />
        <path d={TOP_BULB} fill="none" stroke="#d8eef4" strokeWidth="1" opacity="0.7" />
        <path d={LOW_BULB} fill="none" stroke="#d8eef4" strokeWidth="1" opacity="0.7" />
        {/* Montants tournes */}
        {[11, 209].map((x) => (
          <g key={x}>
            <rect x={x - 3.5} y="14" width="7" height="280" fill="url(#ky-wood)" />
            {[30, 92, 154, 216, 278].map((y) => (
              <ellipse key={y} cx={x} cy={y} rx="6.5" ry="5" fill="url(#ky-wood)" />
            ))}
          </g>
        ))}
        {/* Chapeaux */}
        <rect x="0" y="0" width="220" height="16" rx="3" fill="url(#ky-cap)" />
        <rect x="0" y="291" width="220" height="16" rx="3" fill="url(#ky-cap)" />
        <path d="M6 16 H214 M6 291 H214" stroke="#e0a060" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Sablier({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const h = 10 + d * 4;
  return (
    <div className="sk sk-ky">
      <Win x={22} y={18} w={176} h={158} className="ky-top">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ky-glass" />
      </Layer>
      <Layer className="ky-live">
        {/* Filet de sable */}
        <path d="M110 176 V202 M110 246 V288" stroke="#f0c878" strokeWidth="1.1" opacity="0.8" />
        {GRAINS.map((i) => (
          <circle key={i} className="ky-grain" style={{ "--i": i } as CSSProperties} cx="110" cy="178" r="0.9" fill="#fff0c0" />
        ))}
        {/* Tas de sable du jour */}
        <path d={`M24 288 C60 288 90 ${288 - h} 110 ${288 - h} C130 ${288 - h} 160 288 196 288 Z`} fill="url(#ky-sand)" />
      </Layer>
      <div className="ky-rank">{rankTxt(card.rank)}</div>
      <div className="ky-name fr-line" style={{ fontSize: fit(card.name, 1.3, 13, 0.85) }}>
        {card.name}
      </div>
      <div className="ky-anime fr-line">{card.anime || "—"}</div>
      <div className="ky-day">Jour {d}/7</div>
    </div>
  );
}
