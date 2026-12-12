import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "./kit";
import { disc, f2, poly, rad, star, trace, type Pt } from "./trace";
import "./celeste.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Celeste » (id atlas), refaite le 2026-12-12 en plein cadre.
// Avant (3/3) : une fenetre, un cartouche pour le nom, une entree en volet.
// Theme : une carte du ciel gravee a l'or sur la nuit. Emotion : la contemplation.
//   - autour du perso : l'anneau du zodiaque, qui tourne ;
//   - haut : le soleil (il porte le rang) et la lune, un mobile d'etoiles
//     pendu a chacun ;
//   - bas : les phases de la lune, Saturne et Jupiter, des nuages graves ; le nom
//     en or dans la nuit.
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
  [[64, 10], [80, 16], [96, 8], [112, 15], [130, 7], [148, 14]],
];
/** Rayons du soleil : un droit, un ondule */
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * 360;
  const at = (d: number, k: number): Pt => [Math.cos(rad(a + k)) * d, Math.sin(rad(a + k)) * d];
  return i % 2 ? trace([at(18, -6), at(23, -1.5), at(27, 2), at(31, 0), at(26.4, 6.4), at(22, 5), at(18, 6)]) : poly([at(18, -6.4), at(33, 0), at(18, 6.4)]);
}).join("");
/** Phases : croissante, pleine, decroissante, sur l'arc du bas de l'anneau */
const PHASES = [-3, -2, -1, 0, 1, 2, 3].map((k) => {
  const t = rad(90 - k * 11);
  const R = 5.4 - Math.abs(k) * 0.5;
  const q = [1, 0.75, 0.5, 0.22][Math.abs(k)];
  const b = f2(Math.abs(R * (1 - 2 * q)));
  const [out, back] = k < 0 ? [1, q > 0.5 ? 1 : 0] : [0, q > 0.5 ? 0 : 1];
  return { x: CX + Math.cos(t) * 112.5, y: CY + Math.sin(t) * 112.5, R, lit: k ? `M0 ${-R} A${R} ${R} 0 0 ${out} 0 ${R} A${b} ${R} 0 0 ${back} 0 ${-R} Z` : disc(0, 0, R) };
});
/** Nuages graves : volutes d'or, en bas */
const SCROLL = (() => {
  const r = rng(12);
  let d = "";
  let lines = "";
  for (let i = 0; i < 15; i++) {
    const x = -4 + i * 16.4;
    const e = Math.abs(x - 110) / 110;
    const s = 13 + r() * 5;
    const y = 271 - e * 12 + (i % 2) * 4;
    d += disc(x, y, s);
    for (const k of [0.78, 0.56, 0.34]) lines += `M${f2(x - s * k)} ${f2(y)} A${f2(s * k)} ${f2(s * k)} 0 0 1 ${f2(x + s * k)} ${f2(y)} `;
  }
  return { d: `${d} M-10 270 H230 V312 H-10 Z`, lines };
})();
const MOBILE: [number, number][] = [[16, 60], [28, 84], [40, 66], [180, 64], [192, 88], [204, 68]];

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
      <linearGradient id="ec-cloud" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="307">
        <Stops s={[[0, "#26388e"], [0.45, "#141d60"], [1, "#070b2c"]]} />
      </linearGradient>
      <linearGradient id="ec-jup" x1="0" y1="0" x2="0.25" y2="1">
        <Stops s={[[0, "#ffe9c0"], [0.2, "#f0b070"], [0.32, "#ffe2b4"], [0.46, "#c86a48"], [0.58, "#f7c890"], [0.74, "#a64c44"], [1, "#54285a"]]} />
      </linearGradient>
      <radialGradient id="ec-sat" cx="0.32" cy="0.28" r="0.85">
        <Stops s={[[0, "#fff4c8"], [0.35, "#e8b860"], [0.75, "#8a5230"], [1, "#3a1e40"]]} />
      </radialGradient>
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
        {CONST.map((c, i) => (
          <g key={i}>
            <polyline points={c.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#ffe9a6" strokeWidth="0.7" strokeDasharray="2 1.6" />
            <path d={c.map(([x, y]) => star(starPts(x, y, 4, 4, 1.1))).join("")} fill="#fff6d8" stroke={NIGHT} strokeWidth="0.6" />
          </g>
        ))}
        <path d={SCROLL.d} fill="none" stroke="#d8a440" strokeWidth="2.6" />
        <path d={SCROLL.d} fill="url(#ec-cloud)" />
        <path d={SCROLL.lines} fill="none" stroke="#d8a440" strokeWidth="0.7" opacity="0.75" />
        <path d="M-10 276 H230 V312 H-10 Z" fill={NIGHT} opacity="0.55" />
        {/* Saturne */}
        <g transform="translate(24 238) rotate(-20)">
          <path d="M-29 0 A29 8.4 0 0 1 29 0" fill="none" stroke={NIGHT} strokeWidth="5" />
          <path d="M-29 0 A29 8.4 0 0 1 29 0" fill="none" stroke="#f7d778" strokeWidth="3" />
          <circle r="16" fill="url(#ec-sat)" stroke={NIGHT} strokeWidth="1.4" />
          <path d="M-15 -4 Q0 1 15 -4 M-15.6 2 Q0 7.4 15.6 2" fill="none" stroke="#7a4a28" strokeWidth="1.2" opacity="0.6" />
          <path d="M29 0 A29 8.4 0 0 1 -29 0" fill="none" stroke={NIGHT} strokeWidth="5.4" />
          <path d="M29 0 A29 8.4 0 0 1 -29 0" fill="none" stroke="#f7d778" strokeWidth="3.4" />
          <path d="M26 2.6 A26 7 0 0 1 -26 2.6" fill="none" stroke="#7a4a1a" strokeWidth="0.7" />
        </g>
        {/* Jupiter */}
        <g transform="translate(198 240) rotate(14)">
          <circle r="18" fill="url(#ec-jup)" stroke={NIGHT} strokeWidth="1.4" />
          <path d="M-17 -5 Q-6 -2 4 -5 T17.4 -4 M-17.6 3.6 Q-4 7 6 3 T17.6 4.4 M-15 10 Q0 13 15 9.6" fill="none" stroke="#7a3440" strokeWidth="1.1" opacity="0.65" />
          <ellipse cx="6" cy="6.6" rx="4.4" ry="2.6" fill="#c2402e" stroke="#ffe2b4" strokeWidth="0.8" />
          <path d="M-12 -11 Q-5 -16.4 4 -15.4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </g>
        {PHASES.map((p, i) => (
          <g key={i} transform={`translate(${f2(p.x)} ${f2(p.y)})`}>
            <circle r={p.R + 1.4} fill={NIGHT} stroke="#f7d778" strokeWidth="1" />
            <path d={p.lit} fill="#fff3c4" />
          </g>
        ))}
      </symbol>
      <symbol id="ec-sun" viewBox="-34 -34 68 68" overflow="visible">
        <path d={RAYS} fill="url(#ec-gold)" stroke={NIGHT} strokeWidth="1.1" strokeLinejoin="round" />
      </symbol>
      <symbol id="ec-moon" viewBox="-26 -26 52 52" overflow="visible">
        <path d="M8 -23 A24 24 0 1 0 22 11 A19 19 0 1 1 8 -23 Z" fill="url(#ec-gold)" stroke={NIGHT} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-18 -9 Q-21 2 -16 11 M-14.4 -11 Q-17.6 1 -12.6 12.4 M-10 17 Q-2 22.4 7 19.6 M-9 13.6 Q-3 18.4 4 17.4" fill="none" stroke="#7a4c10" strokeWidth="0.8" strokeLinecap="round" />
        <path d={star(starPts(8, -2, 5, 7, 3))} fill="url(#ec-gold)" stroke={NIGHT} strokeWidth="1" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

export function Celeste({ card }: P) {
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
      {MOBILE.map(([x, y], i) => (
        <Layer key={x} className="ec-mob">
          <g style={{ transformOrigin: `${x}px 40px`, animationDelay: `${-i * 0.9}s` } as CSSProperties}>
            <path d={`M${x} 30 V${y - 5}`} stroke="#f7d778" strokeWidth="0.9" strokeDasharray="1.6 1" />
            <path d={star(starPts(x, y, 5, 6, 2.6))} fill="url(#ec-gold)" stroke={NIGHT} strokeWidth="1" strokeLinejoin="round" />
          </g>
        </Layer>
      ))}
      <div className="ec-sun" title="Rang de favori AniList">
        <svg viewBox="-34 -34 68 68" aria-hidden>
          <use href="#ec-sun" x="-34" y="-34" width="68" height="68" />
        </svg>
        <i />
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.3, 4.4, 0.92) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="ec-moon">
        <svg viewBox="-26 -26 52 52" aria-hidden>
          <use href="#ec-moon" x="-26" y="-26" width="52" height="52" />
        </svg>
      </div>
      <div className="ec-name" style={{ fontSize: fit(card.name, 2.3, 11.5, 1.25) }}>
        <svg role="img" aria-label={card.name}>
          <text y="0.34em" className="ec-under">
            {card.name}
          </text>
          <text y="0.34em" fill="url(#ec-title)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="ec-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
