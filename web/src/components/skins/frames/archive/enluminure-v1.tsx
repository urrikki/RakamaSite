import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./enluminure-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Enluminure » (id journal), version du 2026-12-08.
// Une page de manuscrit, carte claire : l'image peinte comme une miniature
// dans une bordure bleue et rouge pointee d'or, une vigne qui court dans
// la marge avec ses pastilles d'or qui scintillent. Sous la miniature,
// une lettrine d'or ouvre le nom ecrit en gothique. Le numero du feuillet
// (en chiffres romains) donne le jour ; un escargot traverse la marge du bas.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii"];
const MINI = { x: 26, y: 20, w: 168, h: 168 };
const VINE = "M12 300 C2 270 22 250 12 220 C2 190 22 170 12 140 C2 110 22 90 12 60 C4 36 14 18 34 10 C70 2 110 14 150 8 C176 4 196 6 208 12";
const BEZANTS: [number, number][] = [
  [12, 280],
  [18, 236],
  [7, 198],
  [18, 156],
  [6, 112],
  [18, 74],
  [26, 14],
  [80, 6],
  [130, 12],
  [180, 4],
  [208, 18],
];
const LEAVES: [number, number, number][] = [
  [18, 262, -40],
  [6, 230, 200],
  [18, 186, -30],
  [6, 150, 210],
  [18, 102, -40],
  [8, 46, 220],
  [56, 6, 160],
  [104, 10, 20],
  [158, 6, 170],
];

export function EnluminureDefs(): ReactElement {
  return (
    <>
      <radialGradient id="kt-vellum" cx="50%" cy="40%" r="80%">
        <Stops s={[[0, "#faf3e0"], [0.8, "#eee0bc"], [1, "#d8c494"]]} />
      </radialGradient>
      <linearGradient id="kt-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff4b0"], [0.4, "#e0b040"], [0.7, "#fff0a0"], [1, "#a87818"]]} />
      </linearGradient>
      <pattern id="kt-dots" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="#26408c" />
        <circle cx="4" cy="4" r="1" fill="#f0c850" />
      </pattern>
      <symbol id="kt-page" viewBox="0 0 220 307">
        <path d={`${FULL} M${MINI.x} ${MINI.y} h${MINI.w} v${MINI.h} h-${MINI.w} Z`} fillRule="evenodd" fill="url(#kt-vellum)" />
        {/* Bordure de la miniature : bleu pointe d'or, filet rouge, filet d'or */}
        <path
          d={`M${MINI.x - 7} ${MINI.y - 7} h${MINI.w + 14} v${MINI.h + 14} h-${MINI.w + 14} Z M${MINI.x} ${MINI.y} v${MINI.h} h${MINI.w} v-${MINI.h} Z`}
          fill="url(#kt-dots)"
        />
        <rect x={MINI.x - 7} y={MINI.y - 7} width={MINI.w + 14} height={MINI.h + 14} fill="none" stroke="url(#kt-gold)" strokeWidth="1.4" />
        <rect x={MINI.x - 1.2} y={MINI.y - 1.2} width={MINI.w + 2.4} height={MINI.h + 2.4} fill="none" stroke="#b4241c" strokeWidth="1.6" />
        {/* Reglure de la page */}
        <g stroke="#c87060" strokeWidth="0.3" opacity="0.6">
          <path d="M24 238 H198 M24 258 H198 M24 276 H198" />
          <path d="M24 198 V296 M198 198 V296" />
        </g>
        {/* Lettrine */}
        <rect x="26" y="201" width="34" height="34" fill="#26408c" />
        <rect x="26" y="201" width="34" height="34" fill="none" stroke="url(#kt-gold)" strokeWidth="2" />
        <path d="M30 231 q4 -10 0 -26 M56 205 q-4 10 0 26" fill="none" stroke="#e86a5a" strokeWidth="0.8" />
        {/* Vigne de la marge */}
        <path d={VINE} fill="none" stroke="#3a6a3a" strokeWidth="1.1" />
        {LEAVES.map(([x, y, a], i) => (
          <path key={i} d="M0 0 C4 -6 12 -6 14 0 C12 5 4 5 0 0 Z" transform={`translate(${x} ${y}) rotate(${a})`} fill={i % 3 === 1 ? "#b4241c" : "#4a8a4a"} />
        ))}
      </symbol>
    </>
  );
}

export function Enluminure({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const first = (card.name || "?").charAt(0).toUpperCase();
  const rest = (card.name || "").slice(1);
  return (
    <div className="sk sk-kt">
      <Win x={MINI.x} y={MINI.y} w={MINI.w} h={MINI.h}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#kt-page" />
      </Layer>
      <Layer className="kt-live">
        {BEZANTS.map(([x, y], i) => (
          <circle key={i} className="kt-bezant" style={{ "--i": i } as CSSProperties} cx={x} cy={y} r="2.6" fill="url(#kt-gold)" stroke="#8a5a10" strokeWidth="0.3" />
        ))}
        {/* Escargot de la marge */}
        <g className="kt-snail">
          <path d="M0 0 H14 Q18 0 18 -3 L16 -4 Q14 -2 12 -2 Z" fill="#c8a070" stroke="#5a3a1a" strokeWidth="0.4" />
          <circle cx="7" cy="-5" r="5" fill="#e0b070" stroke="#5a3a1a" strokeWidth="0.5" />
          <path d="M7 -5 m-2.5 0 a2.5 2.5 0 1 1 2.5 2.5 a1.2 1.2 0 1 1 -1 -1.2" fill="none" stroke="#5a3a1a" strokeWidth="0.4" />
          <path d="M16 -3 L19 -8 M17 -3 L21 -7" stroke="#5a3a1a" strokeWidth="0.4" />
        </g>
      </Layer>
      <div className="kt-folio">fol. {ROMAN[d - 1]}</div>
      <div className="kt-cap">{first}</div>
      <div className="kt-name fr-line" style={{ fontSize: fit(rest, 1.45, 11, 0.85) }}>
        {rest}
      </div>
      <div className="kt-anime fr-line">{card.anime || "—"}</div>
      <div className="kt-rank">Folio {rankTxt(card.rank)}</div>
    </div>
  );
}
