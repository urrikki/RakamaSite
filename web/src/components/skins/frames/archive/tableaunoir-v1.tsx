import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import "./tableaunoir-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tableau noir » (id tableau), version du 2026-12-11.
// Remplace la Ruche (archivee dans frames/archive/).
// La semaine de la rentree : le perso dessine a la craie sur un tableau
// vert, comme un pastel : un filtre SVG couvre de craie les parties
// claires, dans leurs couleurs adoucies, avec le grain du tableau ; les
// ombres et les traits sont le tableau laisse nu. Le tableau garde les traces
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
    `<filter id='a' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='0.0125 0.025' numOctaves='4' seed='6' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 -0.2'/></filter>` +
    `<filter id='b' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.3 -0.14'/></filter>` +
    `<rect width='240' height='240' filter='url(#a)'/><rect width='240' height='240' filter='url(#b)'/></svg>`,
);
/** Grain de craie pour le texte */
const GRAIN = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='9' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.1'/></filter><rect width='80' height='80' filter='url(#n)'/></svg>`,
);

export function TableauNoirDefs(): ReactElement {
  return (
    <>
      {/* Pastel sur tableau : la craie couvre selon la clarte, accrochee au grain ;
          les ombres et les traits sont le tableau nu */}
      <filter id="tn-chalk" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="l" />
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="3" result="n1" />
        <feTurbulence type="fractalNoise" baseFrequency="0.035 0.4" numOctaves="2" seed="11" result="n2" />
        <feComposite in="n1" in2="n2" operator="arithmetic" k2="0.62" k3="0.5" result="n" />
        <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="tooth" />
        <feComposite in="l" in2="tooth" operator="arithmetic" k2="0.86" k3="1.15" k4="-0.58" result="v" />
        <feColorMatrix in="v" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.5 0 0 0 -0.34" result="cover" />
        <feColorMatrix in="SourceGraphic" type="saturate" values="1.25" result="s" />
        <feColorMatrix in="s" type="matrix" values="0.66 0 0 0 0.31  0 0.66 0 0 0.31  0 0 0.66 0 0.31  0 0 0 0.96 0" result="pastel" />
        <feComposite in="pastel" in2="cover" operator="in" />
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
          <path className="tn-under" pathLength={1} d="M16 283 C40 279 62 286 88 282 S128 278 146 283" fill="none" stroke="#f4f4ec" strokeWidth="1.6" strokeLinecap="round" />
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
