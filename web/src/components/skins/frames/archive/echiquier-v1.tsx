import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./echiquier-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Echiquier » (id rpg), version du 2026-12-08.
// L'image dans un cadre a damier noir et ivoire ; dessous, la bande de
// marbre noir du nom, puis l'echiquier qui fuit en perspective. Un
// cavalier saute en L au premier plan, le roi attend a droite. Le jour :
// le pion avance d'une case chaque jour vers le fond de l'echiquier.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const BOARD = { top: 222, bottom: 307, bx0: 46, bx1: 174, fx0: -50, fx1: 270, rows: 7, cols: 8 };
/** Ordonnee de la ligne k (0 = fond, rows = devant), resserree vers le fond */
const rowY = (k: number) => BOARD.top + (BOARD.bottom - BOARD.top) * Math.pow(k / BOARD.rows, 1.35);
const colX = (j: number, y: number) => {
  const t = (y - BOARD.top) / (BOARD.bottom - BOARD.top);
  const x0 = BOARD.bx0 + (BOARD.fx0 - BOARD.bx0) * t;
  const x1 = BOARD.bx1 + (BOARD.fx1 - BOARD.bx1) * t;
  return x0 + ((x1 - x0) * j) / BOARD.cols;
};
const SQUARES = (() => {
  const out: { d: string; dark: boolean }[] = [];
  for (let k = 0; k < BOARD.rows; k++) {
    const ya = rowY(k), yb = rowY(k + 1);
    for (let j = 0; j < BOARD.cols; j++) {
      const d = `M${colX(j, ya).toFixed(1)} ${ya.toFixed(1)} L${colX(j + 1, ya).toFixed(1)} ${ya.toFixed(1)} L${colX(j + 1, yb).toFixed(1)} ${yb.toFixed(1)} L${colX(j, yb).toFixed(1)} ${yb.toFixed(1)} Z`;
      out.push({ d, dark: (j + k) % 2 === 1 });
    }
  }
  return out;
})();
/** Cases du cadre a damier autour de l'image (12..208 x 12..182) */
const CHECKS = (() => {
  const out: { x: number; y: number }[] = [];
  const s = 7;
  for (let x = 5, i = 0; x < 215; x += s, i++) {
    if (i % 2 === 0) out.push({ x, y: 5 });
    if (i % 2 === 1) out.push({ x, y: 182 });
  }
  for (let y = 12, i = 0; y < 182; y += s, i++) {
    if (i % 2 === 1) out.push({ x: 5, y });
    if (i % 2 === 0) out.push({ x: 208, y });
  }
  return out;
})();

function Pawn({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`}>
      <ellipse cx="0" cy="0" rx="9" ry="2.6" fill="#000" opacity="0.35" />
      <path d="M-7 0 H7 L5 -4 H2.5 L4 -14 H-4 L-2.5 -4 H-5 Z" fill="#f4ecd8" stroke="#3a3028" strokeWidth="0.6" />
      <circle cx="0" cy="-17" r="4.4" fill="#f4ecd8" stroke="#3a3028" strokeWidth="0.6" />
    </g>
  );
}

export function EchiquierDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ji-marble" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#2a2a30"], [0.4, "#0e0e12"], [0.6, "#24242a"], [1, "#0a0a0e"]]} />
      </linearGradient>
      <linearGradient id="ji-fog" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(14,14,18,1)"], [1, "rgba(14,14,18,0)"]]} />
      </linearGradient>
      <linearGradient id="ji-black" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#4a4a52"], [1, "#0e0e12"]]} />
      </linearGradient>
      <symbol id="ji-board" viewBox="0 0 220 307">
        <rect x="0" y="0" width="220" height="12" fill="#f4ecd8" />
        <rect x="0" y="182" width="220" height="125" fill="#0e0e12" />
        <rect x="0" y="0" width="12" height="190" fill="#f4ecd8" />
        <rect x="208" y="0" width="12" height="190" fill="#f4ecd8" />
        <rect x="0" y="182" width="220" height="7" fill="#f4ecd8" />
        {CHECKS.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width="7" height="7" fill="#141418" />
        ))}
        <rect x="12" y="12" width="196" height="170" fill="none" stroke="#c8a050" strokeWidth="1" />
        {/* Echiquier en perspective */}
        {SQUARES.map((s, i) => (
          <path key={i} d={s.d} fill={s.dark ? "#3a2a1e" : "#e8d8b8"} />
        ))}
        <rect x="0" y={BOARD.top} width="220" height="16" fill="url(#ji-fog)" />
        {/* Bande de marbre */}
        <rect x="0" y="189" width="220" height="34" fill="url(#ji-marble)" />
        <path d="M0 190 H220 M0 222 H220" stroke="#c8a050" strokeWidth="0.8" />
        {/* Roi */}
        <g transform="translate(192 300) scale(1.25)">
          <ellipse cx="0" cy="0" rx="10" ry="3" fill="#000" opacity="0.4" />
          <path d="M-8 0 H8 L6 -5 H3 L5 -22 H-5 L-3 -5 H-6 Z" fill="url(#ji-black)" stroke="#c8a050" strokeWidth="0.5" />
          <path d="M-6 -22 Q0 -28 6 -22 Z" fill="url(#ji-black)" stroke="#c8a050" strokeWidth="0.5" />
          <path d="M0 -26 V-34 M-3 -31 H3" stroke="#c8a050" strokeWidth="1.4" />
        </g>
      </symbol>
    </>
  );
}

export function Echiquier({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const k = BOARD.rows - d;
  const py = (rowY(k) + rowY(k + 1)) / 2 + 2;
  const px = (colX(4, py) + colX(5, py)) / 2;
  const ps = 0.45 + ((py - BOARD.top) / (BOARD.bottom - BOARD.top)) * 0.65;
  return (
    <div className="sk sk-ji">
      <Win x={12} y={12} w={196} h={170}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ji-board" />
      </Layer>
      <Layer className="ji-live">
        <Pawn x={px} y={py} s={ps} />
        {/* Cavalier qui saute en L */}
        <g className="ji-knight">
          <ellipse cx="0" cy="0" rx="11" ry="3" fill="#000" opacity="0.4" />
          <path
            d="M-9 0 H9 L7 -5 H5 C8 -12 9 -20 4 -27 C0 -32 -6 -32 -10 -26 L-12 -20 C-10 -18 -6 -19 -4 -21 C-3 -16 -8 -11 -7 -5 H-7 Z"
            fill="#f4ecd8"
            stroke="#3a3028"
            strokeWidth="0.7"
          />
          <circle cx="-3" cy="-25" r="0.9" fill="#3a3028" />
        </g>
      </Layer>
      <div className="ji-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ji-anime fr-line">{card.anime || "—"}</div>
      <div className="ji-rank">Partie {rankTxt(card.rank)}</div>
    </div>
  );
}
