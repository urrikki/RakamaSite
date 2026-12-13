import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, rankTxt, rng, starPts } from "./kit";
import { disc, f2, rad, star, type Pt } from "./trace";
import "./celeste.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Celeste » (id atlas), refaite le 2026-12-12 en plein cadre, reprise
// le 2026-12-13 sur consigne d'Urrikki : garder l'anneau des signes, retirer
// les images posees autour (soleil, lune, Saturne, Jupiter, etoiles pendues),
// refaire le bas et le nom.
// Theme : une carte du ciel gravee a l'or sur la nuit. Emotion : la contemplation.
//   - autour du perso : l'anneau du zodiaque, qui tourne ;
//   - le rang est le numero de catalogue de l'etoile la plus brillante, en haut
//     a gauche, comme sur une vraie carte du ciel ;
//   - le jour est la phase de lune allumee sur l'arc du bas de l'anneau ;
//   - le nom suit la courbe de l'anneau, en or, sous lui ; l'anime dessous.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const NIGHT = "#070b2c";
const [CX, CY] = [110, 138];

/** Signes du zodiaque, au trait, dans une case de 12 x 12 centree */
const ZODIAC = [
  "M0 5 V-1 C0 -6 -5 -6 -5 -2.6 C-5 -1 -4 0 -3 0 M0 -1 C0 -6 5 -6 5 -2.6 C5 -1 4 0 3 0",
  "M-5 -5 C-4 -1 4 -1 5 -5 M0 -1.6 A3.4 3.4 0 1 0 0.01 -1.6",
  "M-5 -5 Q0 -3 5 -5 M-5 5 Q0 3 5 5 M-2 -3.8 V3.8 M2 -3.8 V3.8",
  "M5 -3 C1 -6 -5 -5 -5 -2 A1.8 1.8 0 1 0 -3 -3.4 M-5 3 C-1 6 5 5 5 2 A1.8 1.8 0 1 0 3 3.4",
  "M-3 2 A2 2 0 1 1 -2.9 2.1 M-2 1 C-6 -6 4 -7 3 -2 C2 1 1 5 5 4",
  "M-5 -4 V4 M-5 -2 C-4 -5 -2 -5 -2 -2 V4 M-2 -2 C-1 -5 1 -5 1 -2 V4 M1 -1 C4 -4 5 1 0 5",
  "M-5 4.6 H5 M-5 1.6 H-2 C-5 -5 5 -5 2 1.6 H5",
  "M-5 -4 V3 M-5 -2 C-4 -5 -2 -5 -2 -2 V3 M-2 -2 C-1 -5 1 -5 1 -2 V3 C1 5 4 5 5 3 M5 3 H3 M5 3 V5",
  "M-5 5 L5 -5 M0 -5 H5 V0 M-4 0 L0 4",
  "M-5 -4 C-3 -4 -3 0 -3 2 C-3 -4 1 -6 1 0 C1 4 0 5 -2 5 M1 1 A2.2 2.2 0 1 1 1.4 3",
  "M-5 -1 L-3 -3 L-1 -1 L1 -3 L3 -1 L5 -3 M-5 3 L-3 1 L-1 3 L1 1 L3 3 L5 1",
  "M-4 -5 Q0 0 -4 5 M4 -5 Q0 0 4 5 M-3.4 0 H3.4",
];
/** Graduations de l'anneau */
const TICKS = (() => {
  let fine = "";
  let bold = "";
  for (let i = 0; i < 180; i++) {
    const t = rad(i * 2);
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const l = i % 15 === 0 ? 0 : i % 5 === 0 ? 4 : 2.4;
    if (l) fine += `M${f2(c * 103)} ${f2(s * 103)} L${f2(c * (103 + l))} ${f2(s * (103 + l))} `;
    else bold += `M${f2(c * 103)} ${f2(s * 103)} L${f2(c * 122)} ${f2(s * 122)} `;
  }
  return { fine, bold };
})();
/** Etoiles : points et quatre-branches, hors du visage */
const STARS = (() => {
  const r = rng(77);
  let dots = "";
  let cross = "";
  for (let i = 0; i < 260; i++) {
    const [x, y] = [r() * 220, r() * 307];
    if (Math.hypot((x - 110) / 100, (y - 138) / 112) < 1) continue;
    if (i % 9) dots += disc(x, y, 0.25 + r() ** 3 * 1);
    else cross += star(starPts(x, y, 4, 2 + r() * 2.6, 0.5));
  }
  return { dots, cross };
})();
/** Constellations sur les bords */
const CONST: Pt[][] = [
  [[6, 176], [16, 188], [10, 204], [22, 214], [34, 206]],
  [[214, 168], [203, 180], [211, 194], [198, 204], [204, 218]],
  [[150, 12], [166, 20], [182, 12], [198, 26], [212, 18]],
];
/** L'etoile du rang et sa constellation, en haut a gauche */
const BRIGHT: Pt = [14, 16];
const BRIGHT_C: Pt[] = [[30, 44], [22, 30], BRIGHT, [6, 36]];
/** Arc du nom : il suit l'anneau, par en dessous */
const NAME_R = 141;
const NAME_ARC = `M${f2(CX - NAME_R)} ${CY} A${NAME_R} ${NAME_R} 0 0 0 ${f2(CX + NAME_R)} ${CY}`;
/** Phases : croissante, pleine, decroissante, sur l'arc du bas de l'anneau */
const PHASES = [-3, -2, -1, 0, 1, 2, 3].map((k) => {
  const t = rad(90 - k * 11);
  const R = 5.4 - Math.abs(k) * 0.5;
  const q = [1, 0.75, 0.5, 0.22][Math.abs(k)];
  const b = f2(Math.abs(R * (1 - 2 * q)));
  const [out, back] = k < 0 ? [1, q > 0.5 ? 1 : 0] : [0, q > 0.5 ? 0 : 1];
  return { x: CX + Math.cos(t) * 112.5, y: CY + Math.sin(t) * 112.5, R, lit: k ? `M0 ${-R} A${R} ${R} 0 0 ${out} 0 ${R} A${b} ${R} 0 0 ${back} 0 ${-R} Z` : disc(0, 0, R) };
});
export function CelesteDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ec-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff8d8"], [0.25, "#f7d778"], [0.5, "#c08a2a"], [0.7, "#ffe9a6"], [1, "#9a6416"]]} />
      </linearGradient>
      <linearGradient id="ec-title" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffbe6"], [0.45, "#ffdf86"], [0.55, "#d99c30"], [1, "#fff0b8"]]} />
      </linearGradient>
      <linearGradient id="ec-ringg" gradientUnits="userSpaceOnUse" x1="-110" y1="-110" x2="110" y2="110">
        <Stops s={[[0, "#fff3c4"], [0.3, "#d8a440"], [0.5, "#fff1ba"], [0.75, "#b07c24"], [1, "#ffe8a4"]]} />
      </linearGradient>
      <path id="ec-name-arc" d={NAME_ARC} fill="none" />
      <symbol id="ec-ring" viewBox="-124 -124 248 248" overflow="visible">
        <circle r="112.5" fill="none" stroke={NIGHT} strokeWidth="19" opacity="0.72" />
        <g fill="none" stroke="url(#ec-ringg)">
          <circle r="122" strokeWidth="1.8" />
          <circle r="103" strokeWidth="1.8" />
          <circle r="119.4" strokeWidth="0.5" />
          <path d={TICKS.fine} strokeWidth="0.7" />
          <path d={TICKS.bold} strokeWidth="1.3" />
          {ZODIAC.map((d, i) => (
            <path key={i} d={d} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${i * 30 + 15}) translate(112.8 0) rotate(90)`} />
          ))}
        </g>
      </symbol>
      <symbol id="ec-art" viewBox="0 0 220 307">
        <path d={STARS.dots} fill="#fff6d8" />
        <path d={STARS.cross} fill="#ffe9a6" />
        <polyline points={BRIGHT_C.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#ffe9a6" strokeWidth="0.7" strokeDasharray="2 1.6" />
        <path d={BRIGHT_C.slice(0, 2).concat(BRIGHT_C.slice(3)).map(([x, y]) => star(starPts(x, y, 4, 4, 1.1))).join("")} fill="#fff6d8" stroke={NIGHT} strokeWidth="0.6" />
        {CONST.map((c, i) => (
          <g key={i}>
            <polyline points={c.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#ffe9a6" strokeWidth="0.7" strokeDasharray="2 1.6" />
            <path d={c.map(([x, y]) => star(starPts(x, y, 4, 4, 1.1))).join("")} fill="#fff6d8" stroke={NIGHT} strokeWidth="0.6" />
          </g>
        ))}
        {PHASES.map((p, i) => (
          <g key={i} transform={`translate(${f2(p.x)} ${f2(p.y)})`}>
            <circle r={p.R + 1.4} fill={NIGHT} stroke="#f7d778" strokeWidth="1" />
            <path d={p.lit} fill="#fff3c4" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Celeste({ card, day }: P) {
  const d = (((day - 1) % 7) + 7) % 7;
  /** Taille du nom : il tient sur l'arc, sans descendre sous 12 unites */
  const nameSize = `${f2(Math.max(12, Math.min(21, 300 / Math.max(1, card.name.length * 0.82))))}px`;
  return (
    <div className="sk sk-ec">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ec-night" />
      <div className="ec-ring">
        <svg viewBox="-124 -124 248 248" aria-hidden>
          <use href="#ec-ring" x="-124" y="-124" width="248" height="248" />
        </svg>
      </div>
      <Layer>
        <use href="#ec-art" />
      </Layer>
      {/* L'etoile la plus brillante porte le rang */}
      <Layer className="ec-bright">
        <circle cx={BRIGHT[0]} cy={BRIGHT[1]} r="7" className="ec-halo" />
        <path d={star(starPts(BRIGHT[0], BRIGHT[1], 4, 8.4, 1.6))} fill="url(#ec-gold)" stroke={NIGHT} strokeWidth="0.8" strokeLinejoin="round" />
        <text x={BRIGHT[0] + 9} y={BRIGHT[1] + 3.6} className="ec-rank">
          {rankTxt(card.rank)}
        </text>
      </Layer>
      {/* La phase du jour s'allume */}
      <Layer className="ec-today">
        <circle cx={f2(PHASES[d].x)} cy={f2(PHASES[d].y)} r={f2(PHASES[d].R + 3.4)} />
      </Layer>
      <Layer className="ec-name">
        <text className="ec-under" style={{ fontSize: nameSize }}>
          <textPath href="#ec-name-arc" startOffset="50%" textAnchor="middle">
            {card.name}
          </textPath>
        </text>
        <text fill="url(#ec-title)" style={{ fontSize: nameSize }}>
          <textPath href="#ec-name-arc" startOffset="50%" textAnchor="middle">
            {card.name}
          </textPath>
        </text>
      </Layer>
      <div className="ec-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
