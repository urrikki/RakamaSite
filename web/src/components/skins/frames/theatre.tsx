import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt } from "./kit";
import "./theatre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Theatre » (id ticket) : une scene a l'italienne.
// Avant-scene doree en anse de panier, lambrequin de velours a franges,
// rideaux qui s'ouvrent, plancher et rampe de lumieres, cartouche du titre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Ouverture de scene : montants droits, haut en arc surbaisse */
const WIN = "M28 226 V70 Q28 44 60 44 H160 Q192 44 192 70 V226 Z";

/** Lambrequin : festons de velours avec glands */
const SWAGS = (() => {
  let d = "M24 38 H196 V52";
  const n = 5;
  const w = 172 / n;
  for (let i = n - 1; i >= 0; i--) {
    const x0 = 24 + w * (i + 1);
    const x1 = 24 + w * i;
    d += ` Q${(x0 + x1) / 2} 68 ${x1} 52`;
  }
  return d + " Z";
})();
const TASSELS = Array.from({ length: 6 }, (_, i) => 24 + (172 / 5) * i);

/** Plis des rideaux (bandes claires et sombres) */
function Drape({ side }: { side: "l" | "r" }) {
  const x0 = side === "l" ? 0 : 192;
  return (
    <g>
      <rect x={x0} y="36" width="28" height="200" fill="url(#th-velvet-v)" />
      <path d={side === "l" ? "M28 36 C20 120 34 190 22 236 H0 V36 Z" : "M192 36 C200 120 186 190 198 236 H220 V36 Z"} fill="url(#th-velvet-v)" opacity="0.6" />
      <path d={side === "l" ? "M18 36 C14 110 26 180 16 236" : "M202 36 C206 110 194 180 204 236"} fill="none" stroke="#2a0006" strokeWidth="1.4" opacity="0.6" />
      {/* embrasse doree */}
      <path d={side === "l" ? "M0 158 Q16 166 30 156" : "M220 158 Q204 166 190 156"} fill="none" stroke="url(#th-gold)" strokeWidth="2.4" />
      <circle cx={side === "l" ? 30 : 190} cy="156" r="3" fill="url(#th-gold)" stroke="#3a2204" strokeWidth="0.5" />
    </g>
  );
}

export function TheatreDefs(): ReactElement {
  return (
    <>
      <Mat id="th-gold" s={[[0, "#5a3a08"], [0.14, "#c99233"], [0.26, "#ffe9a6"], [0.4, "#b07a20"], [0.58, "#f0cd70"], [0.76, "#7a5210"], [1, "#e0b860"]]} />
      <linearGradient id="th-velvet-v" x1="0" y1="0" x2="1" y2="0" spreadMethod="repeat" gradientTransform="scale(0.12 1)">
        <Stops s={[[0, "#3a0008"], [0.3, "#8a0a1c"], [0.5, "#c01a30"], [0.7, "#7a0816"], [1, "#3a0008"]]} />
      </linearGradient>
      <linearGradient id="th-velvet" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#a01226"], [0.5, "#6a0814"], [1, "#3a0008"]]} />
      </linearGradient>
      <linearGradient id="th-floor" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#5a3218"], [0.4, "#3a1e0c"], [1, "#1e0e04"]]} />
      </linearGradient>
      <radialGradient id="th-bulb">
        <Stops s={[[0, "#ffffff"], [0.35, "#fff1b8"], [0.8, "#ffb84a"], [1, "#a86000"]]} />
      </radialGradient>
      <radialGradient id="th-halo">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.85" />
        <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
      </radialGradient>
      <pattern id="th-planks" width="220" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 7.5 H220" stroke="#140802" strokeWidth="0.7" opacity="0.7" />
        <path d="M60 0 V8 M150 0 V8" stroke="#140802" strokeWidth="0.5" opacity="0.5" />
      </pattern>
      <clipPath id="th-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="th-stage" viewBox="0 0 220 307">
        {/* Salle sombre percee de la scene */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="#140306" />
        <Drape side="l" />
        <Drape side="r" />
        {/* Avant-scene doree, moulures */}
        <path d={`M0 0 H220 V36 H0 Z`} fill="url(#th-gold)" />
        <path d="M0 0 H220 V36 H0 Z" fill="url(#gth-grain)" opacity="0.15" />
        <path d="M0 33.6 H220" stroke="#3a2204" strokeWidth="1.4" />
        <path d="M0 31.6 H220" stroke="#fff3c4" strokeWidth="0.5" opacity="0.7" />
        <path d="M0 4 H220" stroke="#3a2204" strokeWidth="0.8" opacity="0.6" />
        {/* Cartouche central (masques stylises : deux arcs) */}
        <path d="M86 4 H134 Q140 18 134 32 H86 Q80 18 86 4 Z" fill="url(#th-gold)" stroke="#3a2204" strokeWidth="1" />
        <path d="M89 7 H131 Q136 18 131 29 H89 Q84 18 89 7 Z" fill="#2a0408" stroke="#fff3c4" strokeWidth="0.5" opacity="0.95" />
        {/* Lambrequin et franges */}
        <path d={SWAGS} fill="url(#th-velvet)" stroke="#2a0006" strokeWidth="0.8" />
        <path d={SWAGS} fill="none" stroke="url(#th-gold)" strokeWidth="1.2" strokeDasharray="0.8 1.2" transform="translate(0 1.6)" />
        {TASSELS.map((x, i) => (
          <g key={i}>
            <line x1={x} y1="52" x2={x} y2="62" stroke="url(#th-gold)" strokeWidth="1" />
            <path d={`M${x - 2.4} 62 L${x + 2.4} 62 L${x + 1.6} 70 L${x - 1.6} 70 Z`} fill="url(#th-gold)" stroke="#3a2204" strokeWidth="0.4" />
          </g>
        ))}
        {/* Pilastres dores de l'ouverture, ombre de scene */}
        <InnerShadow d={WIN} clip="th-clip" />
        <path d={WIN} fill="none" stroke="url(#th-gold)" strokeWidth="2.6" />
        {/* Plancher et nez de scene */}
        <path d="M0 226 H220 V307 H0 Z" fill="url(#th-floor)" />
        <path d="M0 226 H220 V307 H0 Z" fill="url(#th-planks)" />
        <path d="M0 226 H220" stroke="url(#th-gold)" strokeWidth="2.4" />
        <path d="M0 244 H220" stroke="#140802" strokeWidth="1.2" />
        {/* Cartouche du titre sur l'avant-scene */}
        <path d="M34 252 H186 L194 266 L186 280 H34 L26 266 Z" fill="#000" opacity="0.5" transform="translate(0 1.4)" />
        <path d="M34 252 H186 L194 266 L186 280 H34 L26 266 Z" fill="url(#th-velvet)" stroke="url(#th-gold)" strokeWidth="1.6" />
        <path d="M38 255.4 H182 L188.6 266 L182 276.6 H38 L31.4 266 Z" fill="none" stroke="url(#th-gold)" strokeWidth="0.5" opacity="0.8" />
      </symbol>
    </>
  );
}

const BULBS = Array.from({ length: 12 }, (_, i) => 12 + i * 17.8);

export function Theatre({ card, day }: P) {
  return (
    <div className="sk sk-theatre" style={{ "--fr-mask": TH_MASK } as CSSProperties}>
      <Win x={28} y={44} w={164} h={182} className="th-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="th-frame">
        <use href="#th-stage" />
      </Layer>
      {/* Rideaux qui s'ouvrent a l'apparition */}
      <Layer className="th-curtains">
        <rect className="th-cur l" x="20" y="40" width="96" height="190" fill="url(#th-velvet-v)" />
        <rect className="th-cur r" x="104" y="40" width="96" height="190" fill="url(#th-velvet-v)" />
      </Layer>
      {/* Rampe de lumieres */}
      <Layer className="th-lights">
        {BULBS.map((x, i) => (
          <g key={i} className="th-bulb" style={{ "--i": i } as CSSProperties}>
            <circle cx={x} cy="235" r="6" fill="url(#th-halo)" />
            <circle cx={x} cy="235" r="2.4" fill="url(#th-bulb)" stroke="#5a3000" strokeWidth="0.3" />
          </g>
        ))}
      </Layer>
      <i className="th-spot" />
      <div className="th-rank fr-line">{rankTxt(card.rank)}</div>
      <div className="th-name fr-line" style={{ fontSize: fit(card.name, 1.35, 15) }}>
        {card.name}
      </div>
      <div className="th-meta fr-line">
        {card.anime} · acte {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const TH_MASK = frameMask(WIN);
