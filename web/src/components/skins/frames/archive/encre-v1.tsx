import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./encre-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Encre et aquarelle » (id encre), version du 2026-12-11.
// Remplace la Chine imperiale (archivee dans frames/archive/).
// Le perso peint a l'aquarelle sur papier, avec les traits a l'encre de
// Chine : un filtre SVG fait baver les couleurs (flou deplace par du
// bruit), les eclaircit comme un lavis transparent au pigment inegal et
// pose des traits d'encre fins sur les contours. La peinture couvre la
// carte et s'arrete en bas sur le papier, avec un bord irregulier ou le
// pigment s'accumule, et quelques eclaboussures. Dans le blanc : le nom au
// pinceau, l'anime dessous, et a droite le rang au-dessus d'un sceau
// rouge 墨 (« encre »), comme l'inscription d'une peinture chinoise.
// Animation : a l'apparition le lavis se pose et le nom s'ecrit ; toutes
// les 10 s une goutte d'encre tombe dans le coin et s'etale en fleur.
// La lumiere rasante sur le papier suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Papier a grain (aquarelle a grain torchon) */
const PAPER = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.06 0.08' numOctaves='4' seed='14' stitchTiles='stitch'/><feDiffuseLighting lighting-color='#fff' surfaceScale='1.6'><feDistantLight azimuth='225' elevation='55'/></feDiffuseLighting></filter><rect width='180' height='180' filter='url(#n)'/></svg>`,
);
/** Bord bas de la peinture : ligne deformee qui remonte a droite, et quelques eclaboussures */
const EDGE = "M-30 -30 H250 V186 C222 194 204 212 178 226 C142 246 92 236 52 250 C30 256 0 248 -30 252 Z";
const SPOTS = [[194, 226, 3], [168, 246, 2.2], [208, 212, 1.8], [122, 250, 1.8]];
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

export function EncreDefs(): ReactElement {
  return (
    <filter id="ea-wc" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="7" result="t" />
      <feColorMatrix in="t" type="matrix" values="1.5 0 0 0 -0.2  1.5 0 0 0 -0.2  1.5 0 0 0 -0.2  0 0 0 0 1" result="pig" />
      {/* Lavis : couleurs qui bavent, eclaircies, pigment inegal */}
      <feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="b" />
      <feDisplacementMap in="b" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G" result="bleed" />
      <feComponentTransfer in="bleed" result="light">
        <feFuncR type="linear" slope="0.66" intercept="0.3" />
        <feFuncG type="linear" slope="0.66" intercept="0.3" />
        <feFuncB type="linear" slope="0.66" intercept="0.31" />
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

export function Encre({ card }: P) {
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
      <div className="ea-title">
        <div className="ea-name fr-line" style={{ fontSize: fit(card.name, 2.6, 13, 1.35) }}>
          {card.name}
        </div>
        <div className="ea-anime fr-line">{card.anime || "—"}</div>
      </div>
      <div className="ea-sign">
        <span className="ea-rank">{rankTxt(card.rank)}</span>
        <span className="ea-seal">墨</span>
      </div>
    </div>
  );
}
