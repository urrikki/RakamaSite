import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./egypte-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Egypte » (id cahier), version du 2026-12-08.
// L'entree d'un temple : deux colonnes papyriformes couvertes de
// hieroglyphes, une corniche peinte, le disque solaire aile qui rayonne
// au-dessus de l'image. Le nom est ecrit dans un cartouche de lapis-lazuli
// a la corde d'or. Le jour s'ecrit en chiffres egyptiens : un trait par jour.
// Du sable file au ras du sol.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = { x: 36, y: 46, w: 148, h: 188 };
const CORNICE = ["#1a5aa8", "#c8302a", "#2a8a6a", "#e0b040"];
/** Hieroglyphes simplifies, dessines dans une case de 12 x 14 */
const GLYPHS = [
  // ankh
  "M6 1 C2 1 2 7 6 7 C10 7 10 1 6 1 Z M6 7 V14 M2 9 H10",
  // oeil
  "M0 6 Q6 1 12 6 Q6 10 0 6 Z M6 6 m-1.6 0 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 M5 9 L3 14",
  // eau
  "M0 4 L2 2 L4 4 L6 2 L8 4 L10 2 L12 4 M0 9 L2 7 L4 9 L6 7 L8 9 L10 7 L12 9",
  // plume
  "M6 0 C10 4 10 10 6 14 C4 10 4 4 6 0 Z M6 0 V14",
  // soleil
  "M6 7 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M6 7 m-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0",
  // roseau
  "M6 14 V3 M6 3 Q9 1 10 4 M6 6 Q3 4 2 7",
];
const SAND = Array.from({ length: 10 }, (_, i) => ({ y: 296 + (i % 4) * 2.5, dl: (i * 0.7) % 6 }));

export function EgypteDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ja-stone" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f0d49a"], [1, "#c89a58"]]} />
      </linearGradient>
      <linearGradient id="ja-col" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#b88848"], [0.4, "#f4dca8"], [1, "#a87838"]]} />
      </linearGradient>
      <linearGradient id="ja-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0a8"], [0.45, "#d8a030"], [1, "#8a5a10"]]} />
      </linearGradient>
      <linearGradient id="ja-lapis" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#2a4ab0"], [1, "#0e2260"]]} />
      </linearGradient>
      <symbol id="ja-temple" viewBox="0 0 220 307">
        <path d={`${FULL} M${WIN.x} ${WIN.y} h${WIN.w} v${WIN.h} h-${WIN.w} Z`} fillRule="evenodd" fill="url(#ja-stone)" />
        {/* Joints des blocs */}
        <g stroke="#a87838" strokeWidth="0.4" opacity="0.5">
          <path d="M32 250 H188 M32 284 H188 M80 240 V250 M150 250 V284 M60 284 V300 M120 284 V300" />
        </g>
        {/* Corniche peinte */}
        <rect x="0" y="0" width="220" height="12" fill="#3a2410" />
        {Array.from({ length: 22 }, (_, i) => (
          <rect key={i} x={i * 10 + 1} y="1" width="8" height="10" rx="1" fill={CORNICE[i % 4]} />
        ))}
        <rect x="0" y="12" width="220" height="3" fill="url(#ja-gold)" />
        {/* Ailes du disque solaire */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(110 28) scale(${s} 1)`}>
            <path d="M10 -6 C40 -12 70 -8 84 -2 C70 2 40 4 10 4 Z" fill="#1a5aa8" />
            <path d="M10 -1 C40 -4 62 0 76 4 C60 8 36 9 10 8 Z" fill="#2a8a6a" />
            <path d="M10 4 C34 6 52 10 64 13 C48 15 30 14 10 12 Z" fill="url(#ja-gold)" />
            {Array.from({ length: 7 }, (_, i) => (
              <path key={i} d={`M${18 + i * 9} -6 V8`} stroke="#0e2260" strokeWidth="0.3" opacity="0.6" />
            ))}
          </g>
        ))}
        {/* Uraeus */}
        <path d="M99 24 Q96 14 100 18 M121 24 Q124 14 120 18" fill="none" stroke="#e0b040" strokeWidth="1.4" />
        {/* Colonnes papyriformes */}
        {[4, 190].map((x) => (
          <g key={x}>
            <path d={`M${x} 44 Q${x + 13} 36 ${x + 26} 44 L${x + 22} 58 H${x + 4} Z`} fill="url(#ja-col)" stroke="#7a5428" strokeWidth="0.5" />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M${x + 5 + k * 8} 57 Q${x + 4 + k * 8} 48 ${x + 3 + k * 10} 42`} fill="none" stroke="#2a8a6a" strokeWidth="0.8" />
            ))}
            <rect x={x + 3} y="58" width="20" height="238" fill="url(#ja-col)" />
            {[62, 66, 286, 290].map((y) => (
              <rect key={y} x={x + 3} y={y} width="20" height="2" fill="#1a5aa8" />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <path key={i} d={GLYPHS[(i + (x > 100 ? 3 : 0)) % GLYPHS.length]} transform={`translate(${x + 7} ${74 + i * 15}) scale(1)`} fill="none" stroke="#3a2410" strokeWidth="0.8" strokeLinecap="round" />
            ))}
            <rect x={x} y="296" width="26" height="11" fill="url(#ja-col)" stroke="#7a5428" strokeWidth="0.5" />
          </g>
        ))}
        {/* Cadre de l'image */}
        <rect x={WIN.x - 2} y={WIN.y - 2} width={WIN.w + 4} height={WIN.h + 4} fill="none" stroke="url(#ja-gold)" strokeWidth="2.4" />
        {/* Cartouche */}
        <rect x="34" y="242" width="152" height="36" rx="18" fill="url(#ja-lapis)" />
        <rect x="34" y="242" width="152" height="36" rx="18" fill="none" stroke="url(#ja-gold)" strokeWidth="2.6" />
        <rect x="37.5" y="245.5" width="145" height="29" rx="14.5" fill="none" stroke="#e0b040" strokeWidth="0.6" strokeDasharray="1.6 1.2" />
        <rect x="188" y="244" width="4" height="32" rx="1" fill="url(#ja-gold)" />
      </symbol>
    </>
  );
}

export function Egypte({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ja">
      <Win x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ja-temple" />
      </Layer>
      <Layer className="ja-live">
        <circle className="ja-sun" cx="110" cy="27" r="8" fill="#d42a1a" stroke="url(#ja-gold)" strokeWidth="1.6" />
        {/* Chiffre du jour : un trait par jour */}
        {Array.from({ length: d }, (_, i) => (
          <rect key={i} x={110 - d * 2.5 + i * 5 + 0.8} y="283" width="1.8" height="8" rx="0.9" fill="#3a2410" />
        ))}
        {SAND.map((s, i) => (
          <circle key={i} className="ja-sand" style={{ "--dl": `${s.dl}s` } as CSSProperties} cx="0" cy={s.y} r="0.7" fill="#fff4d0" />
        ))}
      </Layer>
      <div className="ja-rank">{rankTxt(card.rank)}</div>
      <div className="ja-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ja-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
