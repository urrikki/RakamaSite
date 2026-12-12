import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import "./patrouille-v1.css";

// ─────────────────────────────────────────────────────────────
// 14 Juillet (id 14-juillet), version du 2026-12-11.
// Remplace la Medaille (archivee dans frames/archive/).
// Le defile aerien : trois avions en formation passent au-dessus du perso
// et deroulent derriere eux des fumees bleue, blanche et rouge, en arc
// au-dessus de la tete (jamais sur le visage). La fumee est une image SVG
// rendue une fois (traits deformes par du bruit, flous) : on la devoile
// au passage des avions, puis elle s'etale et se dissipe. Ciel d'ete en
// haut de l'image. Nom en capitales d'affiche souligne aux trois
// couleurs, rang en haut a droite.
// Animation : passage toutes les 10 s ; les avions suivent la courbe des
// fumees (offset-path). En mode allege, la fumee reste affichee.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Courbe du passage, au-dessus de la tete */
const ARC = "M-14 58 C40 30 90 18 150 13 C182 11 206 8 236 3";
const LANES = [
  { dy: -9, c: "#2350d8" },
  { dy: 0, c: "#fbfbf8" },
  { dy: 9, c: "#e2283a" },
];

/** Les trois fumees, deformees et floutees une fois pour toutes */
const SMOKE = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='220' height='307'>` +
    `<filter id='s' x='-10%' y='-30%' width='120%' height='160%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='0.045' numOctaves='3' seed='4'/>` +
    `<feDisplacementMap in='SourceGraphic' scale='12' xChannelSelector='R' yChannelSelector='G'/>` +
    `<feGaussianBlur stdDeviation='2.2'/></filter>` +
    `<g filter='url(#s)' fill='none' stroke-linecap='round'>` +
    LANES.map((l) => `<path d='${ARC}' transform='translate(0 ${l.dy})' stroke='${l.c}' stroke-width='11' stroke-opacity='0.8'/>`).join("") +
    `</g></svg>`,
);

export function PatrouilleDefs(): ReactElement {
  return (
    <>
      {/* Un avion vu de dessus, nez vers la droite */}
      <symbol id="tj-jet" viewBox="-8 -6 16 12" overflow="visible">
        <path d="M7 0 L2 -0.9 L-1 -5.4 L-2.6 -5.4 L-1.2 -0.9 L-5 -0.8 L-6.4 -2.6 L-7.2 -2.6 L-6.6 0 L-7.2 2.6 L-6.4 2.6 L-5 0.8 L-1.2 0.9 L-2.6 5.4 L-1 5.4 L2 0.9 Z" fill="#2a2f3a" stroke="#f4f6fa" strokeWidth="0.35" />
      </symbol>
    </>
  );
}

export function Patrouille({ card }: P) {
  return (
    <div className="sk sk-tj" style={{ "--tj-smoke": SMOKE, "--tj-arc": `path("${ARC}")` } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="tj-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="tj-sky" />
      <i className="tj-smoke" />
      <Layer className="tj-jets">
        {LANES.map((l, i) => (
          <g key={i} className="tj-lane" style={{ translate: `0 ${l.dy}px` } as CSSProperties}>
            <use href="#tj-jet" className="tj-jet" width="20" height="15" x="-10" y="-7.5" />
          </g>
        ))}
      </Layer>
      <div className="tj-rank">{rankTxt(card.rank)}</div>
      <div className="tj-title">
        <div className="tj-name fr-line" style={{ fontSize: fit(card.name, 2, 11, 1.1) }}>
          {card.name}
        </div>
        <i className="tj-flag" />
        <div className="tj-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
