import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt } from "./kit";
import "./tableaunoir.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tableau noir » (id tableau), version du 2026-12-11, remise le
// 2026-12-13 a la place de la Craie (archivee) : c est celle qu Urrikki
// preferait. Consigne : seul le perso est dessine a la craie, rien d autre
// autour. Le juge ne s y applique pas : toute l image devient le dessin.
// La semaine de la rentree : le perso dessine a la craie sur un tableau
// vert. Un filtre SVG tire de l'image des traits de craie blanche (bords,
// avec le grain de la craie) et des aplats de craies de couleur frottees,
// pales, ou l'on voit le tableau au travers. Le tableau garde les traces
// d'effacage. En bas, le nom ecrit a la craie, l'anime dessous, souligne
// d'un trait ondule ; le rang est entoure a la craie rouge, comme une
// note. Une baguette de bois porte deux craies.
// Animation : a l'apparition le dessin se revele depuis le centre, puis
// le nom s'ecrit, le soulignement se trace et le rang est entoure ;
// toutes les 9 s le rang est entoure de nouveau et un peu de poussiere
// de craie tombe. Le reflet de la fenetre suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Traces d'effacage et grain du tableau */
const BOARD = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>` +
    `<filter id='a'><feTurbulence type='fractalNoise' baseFrequency='0.011 0.02' numOctaves='3' seed='6' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.42'/></filter>` +
    `<filter id='b'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.3 -0.14'/></filter>` +
    `<rect width='240' height='240' filter='url(#a)'/><rect width='240' height='240' filter='url(#b)'/></svg>`,
);
/** Grain de craie pour le texte */
const GRAIN = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='9' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.1'/></filter><rect width='80' height='80' filter='url(#n)'/></svg>`,
);

export function TableauNoirDefs(): ReactElement {
  return (
    <>
      {/* Dessin a la craie : traits blancs granuleux + craies de couleur frottees */}
      <filter id="tn-chalk" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
        <feGaussianBlur in="lum" stdDeviation="0.6" result="soft" />
        <feConvolveMatrix in="soft" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e1" />
        <feConvolveMatrix in="soft" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="e2" />
        <feComposite in="e1" in2="e2" operator="arithmetic" k2="1" k3="1" result="edges" />
        <feColorMatrix in="edges" type="matrix" values="0 0 0 0 0.97  0 0 0 0 0.97  0 0 0 0 0.93  7 0 0 0 -0.08" result="lines" />
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="3" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.2 0 0 0 -0.55" result="grain" />
        <feComposite in="lines" in2="grain" operator="in" result="chalk" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.75 0 0 0 0.26  0 0.75 0 0 0.26  0 0 0.75 0 0.28  0 0 0 0.24 0" result="pastel" />
        <feTurbulence type="fractalNoise" baseFrequency="0.22 0.5" numOctaves="2" seed="11" result="s" />
        <feColorMatrix in="s" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3.2 0 0 0 -1.15" result="strokes" />
        <feComposite in="pastel" in2="strokes" operator="in" result="fill" />
        <feMerge>
          <feMergeNode in="fill" />
          <feMergeNode in="chalk" />
        </feMerge>
      </filter>
      {/* Trait de craie : bord irregulier */}
      <filter id="tn-rough" x="-10%" y="-30%" width="120%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="5" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.4 0 0 0 -0.7" result="g" />
        <feComposite in="SourceGraphic" in2="g" operator="in" />
      </filter>
    </>
  );
}

export function TableauNoir({ card }: P) {
  return (
    <div className="sk sk-tn" style={{ "--tn-board": BOARD, "--tn-grain": GRAIN } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="tn-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="tn-glare" />
      <Layer className="tn-marks">
        <g filter="url(#tn-rough)">
          <path className="tn-under" pathLength={1} d="M16 291 C40 287 62 294 88 290 S128 286 146 291" fill="none" stroke="#f4f4ec" strokeWidth="1.6" strokeLinecap="round" />
          <path className="tn-ring" pathLength={1} d="M164 254 C162 244 178 240 192 242 C206 244 210 254 204 263 C197 271 176 272 166 266 C160 262 161 254 170 249" fill="none" stroke="#ff6a5a" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      </Layer>
      <i className="tn-dust" />
      <div className="tn-rank">{rankTxt(card.rank)}</div>
      <div className="tn-title">
        <div className="tn-name fr-line" style={{ fontSize: fit(card.name, 2, 11, 1.1) }}>
          {card.name}
        </div>
        <div className="tn-anime fr-line">{card.anime || "—"}</div>
      </div>
      <div className="tn-ledge">
        <i className="tn-stick" />
        <i className="tn-stick tn-red" />
      </div>
    </div>
  );
}
