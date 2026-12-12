import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./azteque-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Azteque » (id broderie), version du 2026-12-08.
// Un temple de pierre sculptee : l'image dans un cadre de mosaique de
// turquoise, une pierre du Soleil qui tourne au-dessus, une frise de
// grecques a degres tout autour. Le nom est grave sur la frise ; deux tetes
// de serpent a plumes l'encadrent et sortent la langue. Le jour s'ecrit en
// points et barres (un point par jour, une barre pour cinq).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = { x: 22, y: 30, w: 176, h: 168 };
/** Grecque a degres (xicalcoliuhqui), motif de 16 de large */
const FRET = "M0 12 V2 H12 V8 H6 V5 H9 M12 12 H16";

function Serpent({ flip }: { flip: boolean }) {
  return (
    <g transform={flip ? "translate(220 0) scale(-1 1)" : undefined}>
      {/* Collerette de plumes */}
      <g className="js-plumes">
        {[-50, -25, 0, 25, 50].map((a, i) => (
          <ellipse key={i} cx="30" cy="252" rx="5" ry="18" fill={i % 2 ? "#2aa070" : "#1a7a5a"} stroke="#0a3a2a" strokeWidth="0.5" transform={`rotate(${a} 30 270)`} />
        ))}
      </g>
      {/* Tete */}
      <path d="M18 262 C26 252 46 254 60 264 L66 270 L58 274 C48 270 40 272 36 280 C28 284 18 278 18 262 Z" fill="#c8b48a" stroke="#4a3a20" strokeWidth="0.8" />
      <path d="M36 280 C44 282 54 280 62 276 L58 274" fill="#a8946a" stroke="#4a3a20" strokeWidth="0.6" />
      <circle cx="40" cy="262" r="3" fill="#f4ecd8" stroke="#4a3a20" strokeWidth="0.6" />
      <circle cx="40.6" cy="262" r="1.3" fill="#1a1206" />
      <path d="M56 266 l2 4 l2 -3" fill="#fff" />
      <path className="js-tongue" d="M64 272 L72 271 M72 271 l3 -2 M72 271 l3 2" stroke="#c8202a" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </g>
  );
}

export function AztequeDefs(): ReactElement {
  return (
    <>
      <linearGradient id="js-stone" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#d8c49a"], [0.5, "#bca478"], [1, "#9a8258"]]} />
      </linearGradient>
      <pattern id="js-turq" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#0e5a5a" />
        <rect x="0.5" y="0.5" width="2.5" height="2.5" fill="#3ac0b0" />
        <rect x="3.2" y="0.5" width="2.3" height="2.5" fill="#2aa0a0" />
        <rect x="0.5" y="3.2" width="2.3" height="2.3" fill="#2aa0a0" />
        <rect x="3.2" y="3.2" width="2.3" height="2.3" fill="#5ad8c8" />
      </pattern>
      <pattern id="js-fret" width="16" height="12" patternUnits="userSpaceOnUse">
        <rect width="16" height="12" fill="#7a1a0a" />
        <path d={FRET} fill="none" stroke="#e8c070" strokeWidth="1.4" />
      </pattern>
      <symbol id="js-temple" viewBox="0 0 220 307">
        <path d={`${FULL} M${WIN.x} ${WIN.y} h${WIN.w} v${WIN.h} h-${WIN.w} Z`} fillRule="evenodd" fill="url(#js-stone)" />
        {/* Frises de grecques en haut et en bas */}
        <rect x="0" y="0" width="220" height="12" fill="url(#js-fret)" />
        <rect x="0" y="295" width="220" height="12" fill="url(#js-fret)" />
        {/* Mosaique de turquoise */}
        <path d={`M${WIN.x - 7} ${WIN.y - 7} h${WIN.w + 14} v${WIN.h + 14} h-${WIN.w + 14} Z M${WIN.x} ${WIN.y} v${WIN.h} h${WIN.w} v-${WIN.h} Z`} fill="url(#js-turq)" />
        <rect x={WIN.x - 7} y={WIN.y - 7} width={WIN.w + 14} height={WIN.h + 14} fill="none" stroke="#4a3a20" strokeWidth="0.8" />
        {/* Frise du nom */}
        <rect x="12" y="210" width="196" height="34" fill="#cbb488" stroke="#4a3a20" strokeWidth="0.8" />
        <rect x="15" y="213" width="190" height="28" fill="none" stroke="#7a1a0a" strokeWidth="0.6" />
        {/* Cartouche du jour */}
        <rect x="88" y="252" width="44" height="38" rx="6" fill="#cbb488" stroke="#4a3a20" strokeWidth="0.8" />
        <rect x="91" y="255" width="38" height="32" rx="4" fill="none" stroke="#0e5a5a" strokeWidth="0.8" />
      </symbol>
    </>
  );
}

export function Azteque({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const bars = d >= 5 ? 1 : 0;
  const dots = d - bars * 5;
  return (
    <div className="sk sk-js">
      <Win x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#js-temple" />
      </Layer>
      <Layer className="js-live">
        {/* Pierre du Soleil */}
        <circle cx="110" cy="22" r="19" fill="url(#js-stone)" stroke="#4a3a20" strokeWidth="0.8" />
        <g className="js-sun">
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d="M110 5 L113 10 H107 Z" fill="#7a1a0a" transform={`rotate(${i * 22.5} 110 22)`} />
          ))}
          <circle cx="110" cy="22" r="12" fill="none" stroke="#4a3a20" strokeWidth="0.6" strokeDasharray="2 1.4" />
        </g>
        <circle cx="110" cy="22" r="8" fill="#e8c070" stroke="#4a3a20" strokeWidth="0.6" />
        <path d="M106 20 h2 M112 20 h2 M107 25 Q110 27 113 25" stroke="#4a3a20" strokeWidth="0.8" fill="none" />
        <Serpent flip={false} />
        <Serpent flip />
        {/* Chiffre du jour : points et barre */}
        {bars > 0 && <rect x="96" y="276" width="28" height="5" rx="2" fill="#7a1a0a" />}
        {Array.from({ length: dots }, (_, i) => (
          <circle key={i} cx={110 - (dots - 1) * 4.5 + i * 9} cy={bars ? 266 : 271} r="3" fill="#7a1a0a" />
        ))}
      </Layer>
      <div className="js-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15, 0.8) }}>
        {card.name}
      </div>
      <div className="js-anime fr-line">{card.anime || "—"}</div>
      <div className="js-rank">
        {rankTxt(card.rank)}
      </div>
    </div>
  );
}
