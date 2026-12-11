import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./miroir-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Miroir » (id photomaton), version du 2026-12-08.
// Un miroir rococo dans un salon : cadre dore a coins rentrants, volutes,
// coquille couronnee au sommet, feuilles d'acanthe en bas, sur un papier
// peint damasse. L'image est le reflet : un eclat de lumiere glisse sur la
// glace. Deux bougies brulent sur les appliques. Le jour : un rang de
// perles sous le cadre, une perle s'allume par jour ; le nom est sur le
// petit cartouche dore.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const G = { x: 34, y: 44, w: 152, h: 176, c: 16 };
/** Glace a coins rentrants (quarts de cercle concaves) */
const GLASS: [number, number][] = (() => {
  const { x, y, w, h, c } = G;
  const pts: [number, number][] = [];
  // Sens horaire : chaque coin va du bord precedent au bord suivant
  const corner = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 6; i++) {
      const a = a0 - (i / 6) * (Math.PI / 2);
      pts.push([cx + c * Math.cos(a), cy + c * Math.sin(a)]);
    }
  };
  corner(x, y, Math.PI / 2);
  corner(x + w, y, Math.PI);
  corner(x + w, y + h, (3 * Math.PI) / 2);
  corner(x, y + h, 2 * Math.PI);
  return pts;
})();
const GLASS_D = `M${GLASS.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(" L")} Z`;
const GLASS_CLIP = `polygon(${GLASS.map(([px, py]) => `${(((px - G.x) / G.w) * 100).toFixed(1)}% ${(((py - G.y) / G.h) * 100).toFixed(1)}%`).join(", ")})`;
/** Cadre : la meme forme, agrandie de 12 */
const FRAME_D = (() => {
  const s = 12;
  const { x, y, w, h, c } = G;
  const X = x - s, Y = y - s, W = w + 2 * s, H = h + 2 * s, C = c + s;
  return `M${X + C} ${Y} H${X + W - C} A${C} ${C} 0 0 0 ${X + W} ${Y + C} V${Y + H - C} A${C} ${C} 0 0 0 ${X + W - C} ${Y + H} H${X + C} A${C} ${C} 0 0 0 ${X} ${Y + H - C} V${Y + C} A${C} ${C} 0 0 0 ${X + C} ${Y} Z`;
})();

export function MiroirDefs(): ReactElement {
  return (
    <>
      <pattern id="jg-damask" width="28" height="36" patternUnits="userSpaceOnUse">
        <rect width="28" height="36" fill="#103a3a" />
        <path d="M14 4 C20 10 20 16 14 20 C8 16 8 10 14 4 Z M14 20 V30 M10 26 Q14 22 18 26" fill="none" stroke="#1c5252" strokeWidth="1" />
        <path d="M0 22 C4 26 4 30 0 34 M28 22 C24 26 24 30 28 34" fill="none" stroke="#1c5252" strokeWidth="1" />
      </pattern>
      <linearGradient id="jg-gilt" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff2b0"], [0.25, "#d49a28"], [0.5, "#fff0a0"], [0.75, "#9a6410"], [1, "#e8c060"]]} />
      </linearGradient>
      <radialGradient id="jg-flame" cx="50%" cy="70%" r="60%">
        <Stops s={[[0, "#ffffff"], [0.4, "#ffe070"], [1, "rgba(255,140,20,0)"]]} />
      </radialGradient>
      <symbol id="jg-room" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#jg-damask)" />
        <rect width="220" height="307" fill="#000" opacity="0.2" />
        {/* Cadre dore */}
        <path d={`${FRAME_D} ${GLASS_D}`} fillRule="evenodd" fill="url(#jg-gilt)" stroke="#6a4408" strokeWidth="0.8" />
        <path d={GLASS_D} fill="none" stroke="#6a4408" strokeWidth="1.2" />
        <path d={FRAME_D} fill="none" stroke="#fff4c0" strokeWidth="0.5" opacity="0.6" transform="translate(0.6 0.6)" />
        {/* Volutes aux quatre coins */}
        {[
          [22, 32, 1, 1],
          [198, 32, -1, 1],
          [22, 232, 1, -1],
          [198, 232, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <path
            key={i}
            transform={`translate(${x} ${y}) scale(${sx} ${sy})`}
            d="M0 0 C-10 -2 -12 -14 -2 -16 C6 -17 8 -8 2 -6 C-2 -5 -3 -10 0 -10 M0 0 C-2 10 -14 12 -16 2 C-17 -6 -8 -8 -6 -2 C-5 2 -10 3 -10 0"
            fill="none"
            stroke="url(#jg-gilt)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
        {/* Coquille couronnee */}
        <path d="M110 4 C96 4 86 14 84 30 H136 C134 14 124 4 110 4 Z" fill="url(#jg-gilt)" stroke="#6a4408" strokeWidth="0.6" />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M110 30 L${88 + i * 7.3} ${i === 0 || i === 6 ? 22 : 10 + Math.abs(3 - i) * 3}`} stroke="#8a5a10" strokeWidth="0.6" />
        ))}
        <path d="M76 32 C86 24 96 30 98 34 M144 32 C134 24 124 30 122 34" fill="none" stroke="url(#jg-gilt)" strokeWidth="3" strokeLinecap="round" />
        {/* Acanthe en bas et cartouche */}
        <path d="M84 238 C94 246 104 244 110 250 C116 244 126 246 136 238" fill="none" stroke="url(#jg-gilt)" strokeWidth="3" strokeLinecap="round" />
        <path d="M58 248 Q110 240 162 248 Q170 259 162 270 Q110 278 58 270 Q50 259 58 248 Z" fill="url(#jg-gilt)" stroke="#6a4408" strokeWidth="0.7" />
        <path d="M62 251 Q110 244 158 251 Q164 259 158 267 Q110 274 62 267 Q56 259 62 251 Z" fill="none" stroke="#8a5a10" strokeWidth="0.5" />
        {[50, 170].map((x, i) => (
          <path key={i} d={`M${x} 259 c${i ? 6 : -6} -6 ${i ? 12 : -12} 2 ${i ? 6 : -6} 6`} fill="none" stroke="url(#jg-gilt)" strokeWidth="2.4" strokeLinecap="round" />
        ))}
        {/* Appliques */}
        {[16, 204].map((x) => (
          <g key={x}>
            <path d={`M${x} 196 V178`} stroke="url(#jg-gilt)" strokeWidth="2" />
            <path d={`M${x - 7} 198 H${x + 7} L${x + 4} 202 H${x - 4} Z`} fill="url(#jg-gilt)" />
            <rect x={x - 2.5} y="160" width="5" height="18" rx="1" fill="#f8f0dc" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Miroir({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jg">
      <Layer>
        <use href="#jg-room" />
      </Layer>
      <Win x={G.x} y={G.y} w={G.w} h={G.h} style={{ clipPath: GLASS_CLIP }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <div className="jg-gleam" />
      </Win>
      <Layer className="jg-live">
        {[16, 204].map((x, i) => (
          <g key={x} className="jg-flame" style={{ transformOrigin: `${x}px 160px`, "--i": i } as CSSProperties}>
            <ellipse cx={x} cy="152" rx="6" ry="10" fill="url(#jg-flame)" opacity="0.6" />
            <path d={`M${x} 160 C${x - 3} 156 ${x - 2} 151 ${x} 147 C${x + 2} 151 ${x + 3} 156 ${x} 160 Z`} fill="#ffe070" />
          </g>
        ))}
        {/* Perles du jour */}
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} cx={74 + i * 12} cy="286" r="3.4" fill={i < d ? "#fff8ec" : "#3a5a5a"} stroke={i < d ? "#c8a050" : "#1c5252"} strokeWidth="0.6" className={i < d ? "jg-pearl on" : "jg-pearl"} />
        ))}
      </Layer>
      <div className="jg-name fr-line" style={{ fontSize: fit(card.name, 1.05, 14, 0.7) }}>
        {card.name}
      </div>
      <div className="jg-anime fr-line">{card.anime || "—"}</div>
      <div className="jg-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
