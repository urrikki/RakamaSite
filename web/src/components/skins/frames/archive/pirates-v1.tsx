import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import { curl, dir, disc, f2, taper, trace, type Pt } from "../trace";
import "./pirates-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Pirates » (id wanted), creee le 2026-12-12 a la place de la Pose
// longue (1/2 : des traits de lumiere devant le perso, sans lieu).
// Theme : le pont d'un navire attaque par le kraken. Emotion : l'aventure.
//   - haut : la vergue, sa voile roulee, et le pavillon noir (il porte le rang) ;
//   - haut droite : les haubans (l'echelle de corde) et une lanterne ;
//   - cotes : deux tentacules du kraken, ventouses calculees, qui s'enroulent ;
//   - bas : la mer demontee, trois rangs de vagues, et le nom sur l'epave.
// Animation : le pavillon claque, la lanterne se balance, les tentacules
// ondulent, les vagues defilent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#120a14";

/** Tentacule : peau, ventouses du cote interieur, taches et lumiere */
function arm(line: Pt[], w0: number, side: 1 | -1) {
  const n = line.length - 1;
  const w = (u: number) => w0 * (1 - u) ** 0.8 + 1.6;
  let cups = "";
  let holes = "";
  let spots = "";
  let d = 0;
  for (let i = 1; i < n - 2; i++) {
    const { n: m } = dir(line, i);
    const h = w(i / n) / 2;
    d += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    if (d > h * 0.98) {
      d = 0;
      const c: Pt = [line[i][0] + m[0] * h * 0.62 * side, line[i][1] + m[1] * h * 0.62 * side];
      cups += disc(c[0], c[1], h * 0.42);
      holes += disc(c[0], c[1], h * 0.18);
      spots += disc(line[i][0] - m[0] * h * 0.42 * side, line[i][1] - m[1] * h * 0.42 * side, h * (i % 3 ? 0.12 : 0.2));
    }
  }
  const rim = line.map((p, i) => {
    const { n: m } = dir(line, i);
    const h = w(i / n) * 0.36;
    return [p[0] - m[0] * h * side, p[1] - m[1] * h * side] as Pt;
  });
  const under = line.map((p, i) => {
    const { n: m } = dir(line, i);
    const h = w(i / n) * 0.33;
    return [p[0] + m[0] * h * side, p[1] + m[1] * h * side] as Pt;
  });
  return { skin: taper(line, w), rim: taper(rim, (u) => w(u) * 0.12), under: taper(under, (u) => w(u) * 0.34), cups, holes, spots };
}
const ARMS = [
  { a: arm(curl(20, 312, -104, 224, (u) => (u < 0.3 ? -0.2 : u < 0.5 ? 1.2 : 2.5 + (u - 0.5) * 21)), 30, 1), o: "12% 100%" },
  { a: arm(curl(202, 312, -76, 200, (u) => (u < 0.3 ? 0.2 : u < 0.5 ? -1.2 : -2.5 - (u - 0.5) * 22)), 28, -1), o: "89% 100%" },
  { a: arm(curl(46, 316, -78, 122, (u) => (u < 0.5 ? -0.5 : -4 - u * 10)), 17, -1), o: "24% 100%" },
  { a: arm(curl(176, 316, -102, 118, (u) => (u < 0.5 ? 0.5 : 4 + u * 10)), 17, 1), o: "78% 100%" },
];

/** Vague : crete periodique (pas de 44 u) avec ses griffes d'ecume */
function sea(y: number, h: number) {
  let top = "";
  let foam = "";
  for (let i = -1; i < 7; i++) {
    const x = i * 44;
    top += `${i < 0 ? `M${x} ${y}` : ""} C${x + 12} ${y} ${x + 18} ${y - h * 0.6} ${x + 30} ${y - h} C${x + 40} ${y - h * 1.1} ${x + 46} ${y - h * 0.5} ${x + 38} ${y - h * 0.36} C${x + 36} ${y - h * 0.1} ${x + 40} ${y} ${x + 44} ${y} `;
    foam += `M${x + 16} ${f2(y - h * 0.4)} C${x + 22} ${f2(y - h * 0.86)} ${x + 30} ${f2(y - h * 1.04)} ${x + 37} ${f2(y - h * 0.92)} C${x + 45} ${f2(y - h * 0.8)} ${x + 44} ${f2(y - h * 0.42)} ${x + 37} ${f2(y - h * 0.34)} C${x + 40} ${f2(y - h * 0.6)} ${x + 36} ${f2(y - h * 0.72)} ${x + 31} ${f2(y - h * 0.7)} C${x + 25} ${f2(y - h * 0.66)} ${x + 20} ${f2(y - h * 0.5)} ${x + 16} ${f2(y - h * 0.4)} Z ${disc(x + 44, y - h * 0.95, 1.3)} ${disc(x + 40, y - h * 1.22, 0.9)} ${disc(x + 48, y - h * 0.66, 0.8)}`;
  }
  return { body: `${top} V330 H-44 Z`, foam };
}
const SEA = [sea(258, 20), sea(272, 18), sea(301, 11)];
const WATER = [["#1c7f8c", "#0c4a66"], ["#12657c", "#083650"], ["#0b4762", "#04202f"]];

/** Corde : trait clair torsade */
const Rope = ({ d, w }: { d: string; w: number }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={INK} strokeWidth={w + 1.6} />
    <path d={d} stroke="#c99a5a" strokeWidth={w} />
    <path d={d} stroke="#6e4420" strokeWidth={w} strokeDasharray="0.9 2.1" strokeLinecap="butt" />
    <path d={d} stroke="#f6dca4" strokeWidth={w * 0.22} transform={`translate(${f2(-w * 0.2)} ${f2(-w * 0.2)})`} />
  </g>
);
const PLANK: Pt[] = [[8, 262, 1], [54, 258], [110, 261], [168, 257], [213, 261, 1], [206, 268, 1], [215, 274, 1], [209, 284, 1], [214, 291, 1], [160, 294], [104, 291], [52, 295], [6, 292, 1], [13, 283, 1], [5, 275, 1], [12, 268, 1]];

export function PiratesDefs(): ReactElement {
  return (
    <>
      <linearGradient id="pr-skin" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="26" y2="40" spreadMethod="reflect">
        <Stops s={[[0, "#d2476a"], [0.45, "#97224e"], [1, "#561038"]]} />
      </linearGradient>
      <linearGradient id="pr-wood" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#c08a50"], [0.25, "#8f5c2c"], [0.7, "#5f381a"], [1, "#3a200e"]]} />
      </linearGradient>
      <linearGradient id="pr-sail" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff6dc"], [0.5, "#e6d0a0"], [1, "#a8824e"]]} />
      </linearGradient>
      <linearGradient id="pr-flag" x1="0" y1="0" x2="1" y2="0.2">
        <Stops s={[[0, "#2c2834"], [0.3, "#14111a"], [0.55, "#3a3446"], [0.8, "#17131e"], [1, "#2c2834"]]} />
      </linearGradient>
      {WATER.map(([a, b], i) => (
        <linearGradient key={i} id={`pr-w${i}`} gradientUnits="userSpaceOnUse" x1="0" y1={240 + i * 16} x2="0" y2="307">
          <Stops s={[[0, a], [1, b]]} />
        </linearGradient>
      ))}
      {SEA.map((s, i) => (
        <symbol key={i} id={`pr-sea${i}`} viewBox="0 0 220 307" overflow="visible">
          <path d={s.body} fill={`url(#pr-w${i})`} stroke={INK} strokeWidth="1.4" />
          <path d={s.foam} fill="#f4fffb" stroke={INK} strokeWidth="0.7" />
        </symbol>
      ))}
      <symbol id="pr-rig" viewBox="0 0 220 307">
        {/* Haubans : les cordes convergent vers le haut du mat, a droite */}
        <Rope d="M224 8 L178 -8" w={3} />
        {[[222, 168, 206, -6], [208, 150, 196, -6], [195, 128, 186, -6]].map(([x0, y0, x1, y1]) => (
          <Rope key={x0} d={`M${x0} ${y0} L${x1} ${y1}`} w={2.6} />
        ))}
        {Array.from({ length: 9 }, (_, i) => {
          const y = 34 + i * 12.6;
          const X = (a: number, b: number, c: number, d: number) => a + ((y - b) / (d - b)) * (c - a);
          return <Rope key={i} d={`M${f2(X(186, -6, 195, 128) - (i > 7 ? -8 : 1))} ${y} Q${f2(X(196, -6, 208, 150))} ${y + 2.6} ${f2(X(206, -6, 222, 168) + 2)} ${y - 0.6}`} w={1.9} />;
        })}
        {/* Vergue et voile roulee */}
        <path d="M-6 3 H226 V13 H-6 Z" fill="url(#pr-wood)" stroke={INK} strokeWidth="1.6" />
        <path d={trace([[-8, 13, 1], [12, 22], [34, 13, 1], [56, 24], [80, 13, 1], [104, 25], [128, 13, 1], [152, 24], [176, 13, 1], [200, 22], [228, 13, 1], [228, 8, 1], [-8, 8, 1]])} fill="url(#pr-sail)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M6 12 Q12 18 18 12 M48 12 Q56 20 64 12 M96 12 Q104 21 112 12 M144 12 Q152 20 160 12 M192 12 Q200 18 208 12" fill="none" stroke="#a8824e" strokeWidth="1" />
        {[34, 80, 128, 176].map((x) => (
          <Rope key={x} d={`M${x - 1.6} 1 Q${x + 4} 9 ${x} 17`} w={2.6} />
        ))}
      </symbol>
      <symbol id="pr-flag-s" viewBox="0 0 84 62" overflow="visible">
        <path d="M0 2 C14 -5 24 8 40 3 C56 -2 64 9 82 2 L76 14 L83 24 L75 34 L82 46 L76 58 C62 63 54 51 40 56 C24 61 14 50 0 56 Z" fill="url(#pr-flag)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <g transform="translate(39 21)">
          <path d="M-18 -9 L18 14 M18 -9 L-18 14" stroke="#f4ecd8" strokeWidth="4" strokeLinecap="round" />
          <path d={[[-19, -11], [-21, -7], [19, -11], [21, -7], [-19, 16], [-21, 12], [19, 16], [21, 12]].map(([x, y]) => disc(x, y, 2.5)).join("")} fill="#f4ecd8" />
          <path d="M-11.4 -2 C-12 -16 12 -16 11.4 -2 C11.4 3 8 4.6 7 6 V12 H-7 V6 C-8 4.6 -11.4 3 -11.4 -2 Z" fill="#fffaf0" stroke={INK} strokeWidth="1.5" />
          <path d={disc(-4.7, -1.6, 3.2) + disc(4.7, -1.6, 3.2)} fill={INK} />
          <path d="M0 2 l-1.8 3.6 h3.6 Z M-3.4 8 v4 M0 8 v4 M3.4 8 v4" fill={INK} stroke={INK} strokeWidth="1" />
        </g>
      </symbol>
      <symbol id="pr-lamp" viewBox="-14 -6 28 46" overflow="visible">
        <path d="M0 -14 V2" stroke={INK} strokeWidth="1.8" />
        <path d="M-8 9 L0 1 L8 9 Z M-9 31 H9 L7 36 H-7 Z" fill="#b5822c" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M-7.4 9 H7.4 L8.4 31 H-8.4 Z" fill="#ffd25a" stroke={INK} strokeWidth="1.3" />
        <path d="M0 14 C4 20 4 27 0 28 C-4 27 -4 20 0 14 Z" fill="#fffbe0" />
        <path d="M-3.4 9 L-3.8 31 M3.4 9 L3.8 31" stroke={INK} strokeWidth="1" />
      </symbol>
      <symbol id="pr-plank" viewBox="0 0 220 307">
        <path d={trace(PLANK)} fill="#000" opacity="0.4" transform="translate(1 3.4)" />
        <path d={trace(PLANK)} fill="url(#pr-wood)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M16 267 Q80 263 140 267 T206 265 M18 288 Q90 284 150 289 T208 286 M30 277 H50 M172 276 H196" fill="none" stroke="#3a200e" strokeWidth="0.9" opacity="0.8" />
        <path d="M14 263.4 Q60 260 110 262.6 T206 261.6" fill="none" stroke="#f2cf92" strokeWidth="1" opacity="0.8" />
        {[[20, 270], [20, 284], [200, 269], [200, 284]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="2" fill="#2a2630" stroke="#8f8a9c" strokeWidth="0.7" />
        ))}
      </symbol>
    </>
  );
}

export function Pirates({ card }: P) {
  return (
    <div className="sk sk-pr">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pr-storm" />
      <Layer>
        <use href="#pr-rig" />
      </Layer>
      <i className="pr-glow" />
      <div className="pr-lamp">
        <svg viewBox="-14 -6 28 46" aria-hidden>
          <use href="#pr-lamp" x="-14" y="-6" width="28" height="46" />
        </svg>
      </div>
      <div className="pr-flag" title="Rang de favori AniList">
        <svg viewBox="0 0 84 62" aria-hidden>
          <use href="#pr-flag-s" width="84" height="62" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.45, 6, 1.1) }}>{rankTxt(card.rank)}</b>
      </div>
      <Layer className="pr-sea pr-sea0">
        <use href="#pr-sea0" />
      </Layer>
      {ARMS.map(({ a, o }, i) => (
        <Layer key={i} className="pr-arm">
          <g style={{ transformOrigin: o, "--i": i, "--q": i % 2 ? -1 : 1 } as CSSProperties}>
            <path d={a.skin} fill="#000" opacity="0.35" transform="translate(2 3)" />
            <path d={a.skin} fill="url(#pr-skin)" stroke="#2a0618" strokeWidth="1.8" strokeLinejoin="round" />
            <path d={a.under} fill="#f29a9a" opacity="0.75" />
            <path d={a.spots} fill="#4a0c30" opacity="0.6" />
            <path d={a.rim} fill="#ff9fb0" opacity="0.85" />
            <path d={a.cups} fill="#ffe0cf" stroke="#6e1638" strokeWidth="0.9" />
            <path d={a.holes} fill="#a83a58" />
          </g>
        </Layer>
      ))}
      <Layer className="pr-sea pr-sea1">
        <use href="#pr-sea1" />
      </Layer>
      <Layer className="pr-raft">
        <use href="#pr-plank" y="-5" />
      </Layer>
      <div className="pr-name fr-line" style={{ fontSize: fit(card.name, 2.2, 12.5, 1.25) }}>
        {card.name}
      </div>
      <Layer className="pr-sea pr-sea2">
        <use href="#pr-sea2" />
      </Layer>
      <div className="pr-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
