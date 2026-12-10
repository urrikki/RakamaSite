import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./samourai-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Samourai » (id manga), version du 2026-12-08.
// Peinture a l'encre sur papier de riz, carte claire : un grand soleil
// rouge derriere, l'image posee d'un coup de pinceau (bords dechires a
// l'encre), une trainee d'encre sous le nom ecrit au pinceau, un sceau
// rouge pour le rang. De temps en temps, un coup de sabre blanc fend le coin.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const KANJI = ["一", "二", "三", "四", "五", "六", "七"];
/** Contour irregulier, comme pose au pinceau, autour d'un rectangle */
const BRUSH = (() => {
  const r = rng(808);
  const pts: string[] = [];
  const x0 = 16, y0 = 20, x1 = 204, y1 = 228;
  const j = (a: number) => (r() - 0.5) * a;
  for (let x = x0; x <= x1; x += 8) pts.push(`${(x + j(2)).toFixed(1)},${(y0 + j(6)).toFixed(1)}`);
  for (let y = y0 + 8; y <= y1; y += 8) pts.push(`${(x1 + j(6)).toFixed(1)},${(y + j(2)).toFixed(1)}`);
  for (let x = x1 - 8; x >= x0; x -= 8) pts.push(`${(x + j(2)).toFixed(1)},${(y1 + j(8)).toFixed(1)}`);
  for (let y = y1 - 8; y > y0; y -= 8) pts.push(`${(x0 + j(6)).toFixed(1)},${(y + j(2)).toFixed(1)}`);
  return `M${pts.join(" L")} Z`;
})();
/** Trainee d'encre epaisse sous le nom */
const STROKE = "M10 262 C40 248 90 252 130 250 C160 249 190 246 212 254 C190 262 160 266 120 268 C80 270 40 274 8 272 Z";

export function SamouraiDefs(): ReactElement {
  return (
    <>
      <radialGradient id="km-paper" cx="50%" cy="40%" r="80%">
        <Stops s={[[0, "#f8f2e4"], [1, "#e4d8bc"]]} />
      </radialGradient>
      <filter id="km-fiber" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed="3" />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.18 0" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      <clipPath id="km-out">
        <path d={`${FULL} ${BRUSH}`} clipRule="evenodd" />
      </clipPath>
      <symbol id="km-sheet" viewBox="0 0 220 307">
        <path d={`${FULL} ${BRUSH}`} fillRule="evenodd" fill="url(#km-paper)" />
        <path d={`${FULL} ${BRUSH}`} fillRule="evenodd" fill="#fff" filter="url(#km-fiber)" />
        {/* Soleil rouge qui deborde derriere l'image */}
        <circle cx="196" cy="26" r="54" fill="#c8102e" clipPath="url(#km-out)" />
        {/* Bord de l'image : encre qui a bave */}
        <path d={BRUSH} fill="none" stroke="#141010" strokeWidth="2.6" strokeLinejoin="round" opacity="0.9" />
        <path d={BRUSH} fill="none" stroke="#141010" strokeWidth="0.8" strokeDasharray="14 6 2 6" transform="translate(1.5 2)" opacity="0.5" />
        {/* Trainee d'encre et eclaboussures */}
        <path d={STROKE} fill="#141010" />
        {[[204, 244, 2.4], [196, 238, 1.2], [14, 280, 1.6], [24, 286, 0.9], [210, 272, 1.1]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#141010" />
        ))}
        {/* Sceau rouge */}
        <rect x="180" y="276" width="24" height="24" rx="2" fill="#c8102e" transform="rotate(3 192 288)" />
        <rect x="183" y="279" width="18" height="18" fill="none" stroke="#f8e0d0" strokeWidth="0.7" transform="rotate(3 192 288)" />
      </symbol>
    </>
  );
}

export function Samourai({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-km">
      <Win x={10} y={12} w={200} h={226}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#km-sheet" />
      </Layer>
      <Layer className="km-live">
        <g className="km-slash">
          <path d="M-10 120 L120 -10 L124 -6 L-6 124 Z" fill="#fff" opacity="0.9" />
          <path d="M-10 128 L128 -10" stroke="#fff" strokeWidth="0.6" opacity="0.6" />
        </g>
      </Layer>
      <div className="km-name fr-line" style={{ fontSize: fit(card.name, 1.45, 13, 0.9) }}>
        {card.name}
      </div>
      <div className="km-anime fr-line">{card.anime || "—"}</div>
      <div className="km-rank">{rankTxt(card.rank)}</div>
      <div className="km-day" title={`Jour ${d} sur 7`}>
        {KANJI[d - 1]}
      </div>
    </div>
  );
}
