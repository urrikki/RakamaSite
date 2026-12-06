import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./echiquier.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Echiquier » (id rpg) : un echiquier de marqueterie.
// Bordure de cases d'ebene et d'erable, filets de laiton, roi et dame
// sculptes aux pieds, plaque de marbre gravee.
// Animation : un cavalier parcourt la bordure, case apres case en L.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 34, 152, 184, 2);
const SQ = 11;

/** Cases de la bordure : deux rangs autour de la fenetre */
const SQUARES = (() => {
  const out: { x: number; y: number; dark: boolean }[] = [];
  for (let r = 0; r < 20; r++) {
    for (let c = 0; c < 20; c++) {
      const x = 0 + c * SQ;
      const y = 4 + r * SQ;
      if (y > 222) continue;
      const inner = x >= 33 && x + SQ <= 187 && y >= 33 && y + SQ <= 219;
      if (inner) continue;
      out.push({ x, y, dark: (r + c) % 2 === 1 });
    }
  }
  return out;
})();

/** Parcours du cavalier (cases de la bordure, sauts en L) */
const TOUR: [number, number][] = [
  [0, 0], [2, 1], [4, 0], [6, 1], [8, 0], [10, 1], [12, 0], [14, 1], [16, 0], [18, 1], [19, 3], [18, 5], [19, 7], [18, 9], [19, 11], [18, 13], [19, 15], [18, 17], [19, 19], [17, 18], [15, 19], [13, 18], [11, 19], [9, 18], [7, 19], [5, 18], [3, 19], [1, 18], [0, 16], [1, 14], [0, 12], [1, 10], [0, 8], [1, 6], [0, 4], [1, 2],
].filter(([, r]) => 4 + r * SQ <= 222) as [number, number][];

/** Silhouettes de pieces (base au point 0,0) */
const KING = "M-7 0 H7 L5 -4 H-5 Z M-4 -4 L-3 -16 C-6 -18 -6 -22 0 -23 C6 -22 6 -18 3 -16 L4 -4 Z M-1 -23 V-28 M-3 -26 H3";
const QUEEN = "M-7 0 H7 L5 -4 H-5 Z M-4 -4 L-3 -15 L-6 -22 L-2 -18 L0 -24 L2 -18 L6 -22 L3 -15 L4 -4 Z";

export function EchiquierDefs(): ReactElement {
  return (
    <>
      <Mat id="ec-ebony" s={[[0, "#0a0806"], [0.3, "#2a2018"], [0.5, "#120e0a"], [0.7, "#2e241a"], [1, "#0a0806"]]} />
      <Mat id="ec-maple" s={[[0, "#c8a46a"], [0.3, "#f2dcac"], [0.5, "#dcbc84"], [0.7, "#f6e2b8"], [1, "#b89458"]]} />
      <Mat id="ec-brass" s={[[0, "#5a3e0a"], [0.18, "#d8aa44"], [0.3, "#fff0b8"], [0.46, "#b8862a"], [0.64, "#f0cc6a"], [0.82, "#7a5410"], [1, "#d8aa44"]]} />
      <linearGradient id="ec-marble" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f6f4f0"], [0.4, "#e2ded8"], [0.6, "#faf8f4"], [1, "#cfc8c0"]]} />
      </linearGradient>
      <linearGradient id="ec-piece-w" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#c8b89a"], [0.4, "#fff8ea"], [1, "#a8987a"]]} />
      </linearGradient>
      <linearGradient id="ec-piece-b" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#0a0806"], [0.4, "#4a3a2a"], [1, "#0a0806"]]} />
      </linearGradient>
      <clipPath id="ec-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ec-board" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ec-ebony)" />
        {SQUARES.map((s, i) => (
          <rect key={i} x={s.x} y={s.y} width={SQ} height={SQ} fill={s.dark ? "url(#ec-ebony)" : "url(#ec-maple)"} />
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.16" />
        {/* Filets de laiton */}
        <path d="M1 4 H219 M1 226 H219" stroke="url(#ec-brass)" strokeWidth="1.4" />
        <InnerShadow d={WIN} clip="ec-clip" />
        <path d={rrect(31, 31, 158, 190, 2)} fill="none" stroke="url(#ec-brass)" strokeWidth="2.4" />
        <path d={WIN} fill="none" stroke="#0a0806" strokeWidth="0.8" />
        {/* Plaque de marbre */}
        <path d={rrect(44, 236, 132, 58, 4)} fill="url(#ec-marble)" stroke="url(#ec-brass)" strokeWidth="2" />
        <path d={rrect(48, 240, 124, 50, 2)} fill="none" stroke="#8a8278" strokeWidth="0.5" />
        {/* Roi blanc et dame noire */}
        <path d={KING} transform="translate(24 296) scale(1.25)" fill="url(#ec-piece-w)" stroke="#3a2a1a" strokeWidth="0.6" />
        <path d={QUEEN} transform="translate(196 296) scale(1.25)" fill="url(#ec-piece-b)" stroke="#c8a46a" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Echiquier({ card, day }: P) {
  return (
    <div className="sk sk-echiquier" style={{ "--fr-mask": EC_MASK, "--n": TOUR.length } as CSSProperties}>
      <Win x={34} y={34} w={152} h={184} r={2} className="ec-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ec-frame">
        <use href="#ec-board" />
      </Layer>
      <Layer className="ec-live">
        {TOUR.map(([c, r], i) => (
          <rect key={i} className="ec-step" style={{ "--i": i } as CSSProperties} x={c * SQ + 1} y={4 + r * SQ + 1} width={SQ - 2} height={SQ - 2} fill="none" stroke="#ffd860" strokeWidth="1.2" />
        ))}
      </Layer>
      <div className="ec-name fr-line" style={{ fontSize: fit(card.name, 1.15, 12) }}>
        {card.name}
      </div>
      <div className="ec-meta fr-line">{card.anime}</div>
      <div className="ec-rank fr-line">
        {rankTxt(card.rank)} · coup {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const EC_MASK = frameMask(WIN);
