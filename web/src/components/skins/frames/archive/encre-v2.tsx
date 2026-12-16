import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./encre-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Encre et aquarelle » (id encre), version du 2026-12-13.
// Reprise de la version du 2026-12-11 (2/4) ; celle du soir (sumi.tsx, 1/3)
// est archivee. Ajouts : le pourtour est rempli comme une peinture chinoise,
// une branche de prunier en fleurs peinte a l'encre entre par le coin du
// haut, et l'inscription est verticale, en colonnes, a droite, avec le rang
// dans le sceau rouge. La peinture descend presque jusqu'en bas.
// Le perso peint a l'aquarelle sur papier, avec les traits a l'encre de
// Chine : un filtre SVG fait baver les couleurs (flou deplace par du
// bruit), les eclaircit comme un lavis transparent au pigment inegal et
// pose des traits d'encre fins sur les contours. La peinture couvre la
// carte et s'arrete en bas sur le papier, avec un bord irregulier ou le
// pigment s'accumule, et quelques eclaboussures. A droite, l'inscription :
// le nom au pinceau, un mot par colonne, l'anime et le jour en petite
// colonne, et le rang dans un sceau rouge, comme sur une peinture chinoise.
// Animation : a l'apparition le lavis se pose, la branche se peint et les
// fleurs s'ouvrent ; des petales tombent sans fin ; toutes les 10 s une
// goutte d'encre tombe en bas et s'etale en fleur. La lumiere rasante sur le
// papier suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Papier a grain (aquarelle a grain torchon) */
const PAPER = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.06 0.08' numOctaves='4' seed='14' stitchTiles='stitch'/><feDiffuseLighting lighting-color='#fff' surfaceScale='1.6'><feDistantLight azimuth='225' elevation='55'/></feDiffuseLighting></filter><rect width='180' height='180' filter='url(#n)'/></svg>`,
);
/** Bord bas de la peinture : ligne deformee qui remonte a droite, et quelques eclaboussures */
const EDGE = "M-30 -30 H250 V258 C226 266 198 280 168 274 C134 268 98 286 62 280 C36 276 12 288 -30 284 Z";
const SPOTS = [[186, 284, 2.6], [150, 288, 1.8], [210, 276, 1.6], [96, 292, 1.6]];
const DEFORM = "<filter id='d' x='-20%' y='-20%' width='140%' height='140%'><feTurbulence type='fractalNoise' baseFrequency='0.045' numOctaves='3' seed='3'/><feDisplacementMap in='SourceGraphic' scale='16' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='0.7'/></filter>";
const shape = (attrs: string) =>
  dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='440' height='614'>${DEFORM}<g filter='url(#d)' ${attrs}><path d='${EDGE}'/>${SPOTS.map(([x, y, s]) => `<circle cx='${x}' cy='${y}' r='${s}'/>`).join("")}</g></svg>`,
  );
const MASK = shape("fill='#fff'");
/** Pigment qui s'accumule au bord du lavis en sechant */
const RIM = shape("fill='none' stroke='#33415e' stroke-width='2.2' stroke-opacity='0.5'");
/** Fleur d'encre : goutte etalee au bord irregulier */
const BLOOM = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'>` +
    `<radialGradient id='g'><stop offset='0' stop-color='#141826' stop-opacity='0.95'/><stop offset='0.55' stop-color='#1c2238' stop-opacity='0.7'/><stop offset='0.85' stop-color='#262c48' stop-opacity='0.35'/><stop offset='1' stop-color='#262c48' stop-opacity='0'/></radialGradient>` +
    `<filter id='d' x='-20%' y='-20%' width='140%' height='140%'><feTurbulence type='fractalNoise' baseFrequency='0.07' numOctaves='3' seed='9'/><feDisplacementMap in='SourceGraphic' scale='16' xChannelSelector='R' yChannelSelector='G'/></filter>` +
    `<circle cx='50' cy='50' r='40' fill='url(#g)' filter='url(#d)'/></svg>`,
);

/** La branche de prunier : chaque branche est une courbe de Bezier, peinte en forme effilee */
type Seg = { p: number[]; w: number };
const SEGS: Seg[] = (
  [
    { p: [-10, 92, 24, 66, 52, 44, 112, 6], w: 4.2 },
    { p: [30, 60, 30, 76, 44, 90, 40, 116], w: 2.2 },
    { p: [68, 32, 80, 38, 90, 48, 104, 54], w: 1.8 },
    { p: [12, 76, 6, 90, 10, 104, 2, 122], w: 1.8 },
    { p: [86, 20, 98, 22, 110, 28, 126, 26], w: 1.4 },
    { p: [46, 48, 52, 38, 54, 30, 62, 20], w: 1.2 },
  ] as Seg[]
).map(({ p, w }) => ({ p: p.map((v, i) => (i % 2 ? v * 1.18 : v * 1.18 - 4)), w: w * 1.2 }));
const bez = (p: number[], t: number) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p[k] + 3 * u * u * t * p[k + 2] + 3 * u * t * t * p[k + 4] + t * t * t * p[k + 6]);
};
const taper = ({ p, w }: Seg) => {
  const n = 18;
  const pts = Array.from({ length: n + 1 }, (_, i) => bez(p, i / n));
  const side = (sg: number) =>
    pts.map(([x, y], i) => {
      const [nx, ny] = pts[Math.min(i + 1, n)];
      const [ox, oy] = pts[Math.max(i - 1, 0)];
      const l = Math.hypot(nx - ox, ny - oy) || 1;
      const k = w * (1 - (i / n) * 0.8) * (1 + Math.sin(i * 1.7) * 0.12);
      return [x - ((ny - oy) / l) * k * sg, y + ((nx - ox) / l) * k * sg];
    });
  return [...side(1), ...side(-1).reverse()].map(([x, y], i) => `${i ? "L" : "M"}${f2(x)} ${f2(y)}`).join(" ") + " Z";
};
const WOOD = SEGS.map(taper).join(" ");
/** Lavis gris derriere les branches, plus large, pour la profondeur */
const WASH = SEGS.slice(0, 2).map((s) => taper({ p: s.p.map((v, i) => v + (i % 2 ? 3 : 2)), w: s.w * 2.2 })).join(" ");
/** Fleurs le long des branches, boutons au bout */
const BLOOMS = (() => {
  const r = rng(61);
  const out: [number, number, number, number][] = [];
  SEGS.forEach((s, j) => {
    const n = j === 0 ? 6 : 3;
    for (let i = 0; i < n; i++) {
      const [x, y] = bez(s.p, 0.25 + (i / n) * 0.75 + r() * 0.05);
      out.push([x + (r() - 0.5) * 5, y + (r() - 0.5) * 5, 4 + r() * 2.6, r() * 72]);
    }
  });
  return out;
})();
const BUDS = SEGS.map((s) => bez(s.p, 1));
const petals = (cx: number, cy: number, s: number, rot: number) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = ((i / 5) * 360 + rot) * (Math.PI / 180);
    const [x, y] = [cx + Math.cos(a) * s * 0.6, cy + Math.sin(a) * s * 0.6];
    const h = s * 0.52;
    return `M${f2(x - h)} ${f2(y)} a${f2(h)} ${f2(h)} 0 1 0 ${f2(h * 2)} 0 a${f2(h)} ${f2(h)} 0 1 0 ${f2(-h * 2)} 0 `;
  }).join("");
const STAMENS = (cx: number, cy: number, s: number) =>
  Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const [x, y] = [cx + Math.cos(a) * s * 0.55, cy + Math.sin(a) * s * 0.55];
    return `M${f2(cx)} ${f2(cy)} L${f2(x)} ${f2(y)} M${f2(x)} ${f2(y)} h0.01 `;
  }).join("");
/** Petales qui tombent : depart, retard */
const FALL: [number, number, number][] = [
  [30, 70, 0],
  [86, 40, 2.6],
  [12, 96, 5.1],
  [104, 30, 7.4],
];

export function EncreDefs(): ReactElement {
  return (
    <filter id="ea-wc" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="7" result="t" />
      <feColorMatrix in="t" type="matrix" values="1.5 0 0 0 -0.2  1.5 0 0 0 -0.2  1.5 0 0 0 -0.2  0 0 0 0 1" result="pig" />
      {/* Lavis : couleurs qui bavent, eclaircies, pigment inegal */}
      <feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="b" />
      <feDisplacementMap in="b" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G" result="bleed" />
      <feComponentTransfer in="bleed" result="light">
        <feFuncR type="linear" slope="0.8" intercept="0.18" />
        <feFuncG type="linear" slope="0.8" intercept="0.18" />
        <feFuncB type="linear" slope="0.8" intercept="0.19" />
      </feComponentTransfer>
      <feComposite in="light" in2="pig" operator="arithmetic" k1="0.42" k2="0.86" result="wash" />
      {/* Traits d'encre fins, sur les contours francs seulement */}
      <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
      <feGaussianBlur in="lum" stdDeviation="0.9" result="ls" />
      <feConvolveMatrix in="ls" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="edges" />
      <feColorMatrix in="edges" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.1  0 0 0 0 0.17  5 0 0 0 -0.12" result="ink" />
      <feMerge>
        <feMergeNode in="wash" />
        <feMergeNode in="ink" />
      </feMerge>
    </filter>
  );
}

export function Encre({ card, day }: P) {
  const size = Math.max(1.05, Math.min(2.3, 19 / Math.max(card.name.length * 0.56, 1)));
  return (
    <div className="sk sk-ea" style={{ "--ea-paper": PAPER, "--ea-mask": MASK, "--ea-rim": RIM, "--ea-bloom": BLOOM } as CSSProperties}>
      <div className="ea-paint">
        <Win x={0} y={0} w={220} h={307} className="ea-photo">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <i className="ea-rim" />
      <i className="ea-bloom" />
      <i className="ea-grain" />
      <i className="ea-light" />
      {/* La branche de prunier peinte a l'encre */}
      <Layer className="ea-plum">
        <path d={WASH} className="ea-wash" />
        <path d={WOOD} className="ea-wood" />
        {BUDS.map(([x, y], i) => (
          <ellipse key={i} cx={f2(x)} cy={f2(y)} rx="1.5" ry="2" className="ea-bud" />
        ))}
        {BLOOMS.map(([x, y, s, rot], i) => (
          <g key={i} className="ea-flower" style={{ transformOrigin: `${f2(x)}px ${f2(y)}px`, animationDelay: `${1.6 + i * 0.08}s` } as CSSProperties}>
            <path d={petals(x, y, s, rot)} className="ea-petal" />
            <path d={petals(x, y, s * 0.55, rot + 36)} className="ea-petal-in" />
            <path d={STAMENS(x, y, s)} className="ea-stamen" />
          </g>
        ))}
        {FALL.map(([x, y, d], i) => (
          <g key={i} className="ea-fall" style={{ animationDelay: `${d}s` }}>
            <path d={`M${x} ${y} q2 -2.6 4 0 q-2 2.6 -4 0 Z`} className="ea-petal" />
          </g>
        ))}
      </Layer>
      {/* L'inscription verticale : le lavis s'eclaircit derriere */}
      <i className="ea-thin" />
      <div className="ea-inscr">
        <span className="ea-col" style={{ fontSize: `${f2(size)}em` }}>
          {card.name}
        </span>
        <span className="ea-small">
          {card.anime || "—"} · jour {day}
        </span>
      </div>
      <div className="ea-seal">{rankTxt(card.rank)}</div>
    </div>
  );
}
