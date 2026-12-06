import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect } from "./kit";
import "./ruche.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ruche » (id tableau) : un cadre de ruche plein de miel.
// Rayons de cire hexagonaux (miel, alveoles operculees, couvain), cadre
// de bois clair, miel qui coule de la traverse, plaque en paille tressee.
// Animation : les abeilles volent autour, des gouttes de miel tombent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(32, 46, 156, 178, 4);
const R = 7;

/** Alveoles hors de la fenetre */
const CELLS = (() => {
  const r = rng(8);
  const out: { x: number; y: number; k: number }[] = [];
  const dx = R * Math.sqrt(3);
  for (let row = 0; row < 26; row++) {
    for (let col = 0; col < 20; col++) {
      const x = col * dx + (row % 2 ? dx / 2 : 0);
      const y = row * R * 1.5;
      if (x > 26 && x < 194 && y > 40 && y < 230) continue;
      if (y > 236) continue;
      out.push({ x, y, k: Math.floor(r() * 5) });
    }
  }
  return out;
})();
const hex = (x: number, y: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
const CELL_FILL = ["url(#ru-honey)", "url(#ru-honey)", "url(#ru-cap)", "url(#ru-honey)", "url(#ru-dark)"];

/** Coulures de miel sous la traverse du haut */
const DRIPS = [52, 78, 130, 166];

export function RucheDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ru-honey" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#ffe9a0"], [0.45, "#f0a820"], [1, "#a85a04"]]} />
      </radialGradient>
      <radialGradient id="ru-cap" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#fff6d8"], [0.6, "#f0d890"], [1, "#c8a050"]]} />
      </radialGradient>
      <radialGradient id="ru-dark" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#d88a20"], [1, "#6a3204"]]} />
      </radialGradient>
      <Mat id="ru-wood" s={[[0, "#a8804a"], [0.2, "#e8c88a"], [0.4, "#c8a064"], [0.6, "#f0d49a"], [0.8, "#b8905a"], [1, "#d8b478"]]} />
      <pattern id="ru-straw" width="10" height="6" patternUnits="userSpaceOnUse">
        <rect width="10" height="6" fill="#c8a050" />
        <path d="M0 3 C3 0 7 0 10 3 M0 6 C3 3 7 3 10 6" fill="none" stroke="#8a6420" strokeWidth="0.8" />
      </pattern>
      <linearGradient id="ru-drip" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f0a820"], [1, "#c86a04"]]} />
      </linearGradient>
      <clipPath id="ru-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ru-comb" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="#c8a050" />
        {CELLS.map((c, i) => (
          <polygon key={i} points={hex(c.x, c.y, R - 0.6)} fill={CELL_FILL[c.k]} stroke="#8a5a10" strokeWidth="0.8" />
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.14" />
        {/* Cadre de ruche en bois clair */}
        <path d={`${rrect(22, 36, 176, 198, 3)} ${WIN}`} fillRule="evenodd" fill="url(#ru-wood)" />
        <path d={rrect(22, 36, 176, 198, 3)} fill="none" stroke="#6a4a1a" strokeWidth="0.8" />
        <InnerShadow d={WIN} clip="ru-clip" />
        <path d={WIN} fill="none" stroke="#6a4a1a" strokeWidth="1" />
        {/* Coulures fixes sur la traverse */}
        {DRIPS.map((x, i) => (
          <path key={i} d={`M${x - 6} 46 C${x - 5} 50 ${x - 2} 52 ${x - 2} ${56 + (i % 2) * 6} A2 2 0 0 0 ${x + 2} ${56 + (i % 2) * 6} C${x + 2} 52 ${x + 5} 50 ${x + 6} 46 Z`} fill="url(#ru-drip)" />
        ))}
        {/* Plaque de paille tressee */}
        <path d={rrect(24, 242, 172, 56, 26)} fill="url(#ru-straw)" stroke="#6a4a1a" strokeWidth="1" />
        <path d={rrect(38, 250, 144, 40, 18)} fill="#3a2004" stroke="#c8a050" strokeWidth="0.8" />
      </symbol>
    </>
  );
}

/** Abeille (centree en 0,0) */
function Bee() {
  return (
    <g>
      <ellipse cx="-1" cy="-3" rx="2.6" ry="1.8" className="ru-wing" fill="#fff" opacity="0.8" />
      <ellipse cx="0" cy="0" rx="4" ry="2.6" fill="#f0b020" stroke="#2a1a04" strokeWidth="0.5" />
      <path d="M-1.4 -2.4 V2.4 M1 -2.5 V2.5" stroke="#2a1a04" strokeWidth="1" />
      <circle cx="4" cy="0" r="1.4" fill="#2a1a04" />
    </g>
  );
}

export function Ruche({ card, day }: P) {
  return (
    <div className="sk sk-ruche" style={{ "--fr-mask": RU_MASK } as CSSProperties}>
      <Win x={32} y={46} w={156} h={178} r={4} className="ru-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ru-frame">
        <use href="#ru-comb" />
      </Layer>
      <Layer className="ru-live">
        {DRIPS.map((x, i) => (
          <ellipse key={i} className="ru-drop" style={{ "--i": i } as CSSProperties} cx={x} cy={58 + (i % 2) * 6} rx="1.8" ry="2.4" fill="#f0a820" />
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i} className={`ru-bee ru-bee${i}`}>
            <Bee />
          </g>
        ))}
      </Layer>
      <div className="ru-name fr-line" style={{ fontSize: fit(card.name, 1.15, 13) }}>
        {card.name}
      </div>
      <div className="ru-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · récolte {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const RU_MASK = frameMask(WIN);
