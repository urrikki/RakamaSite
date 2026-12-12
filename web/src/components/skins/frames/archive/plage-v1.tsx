import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./plage-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Plage » (id carte-a-jouer), version du 2026-12-11.
// Remplace le Casino Belle Epoque (archive dans frames/archive/).
// Le perso a la plage, en plein ete : image chaude et lumineuse qui se
// fond, en bas, dans le sable mouille. Le nom, l'anime et le rang sont
// ecrits du doigt dans le sable (sillons sombres avec un liseré clair).
// Animation : toutes les 9 s une vague monte sur le sable, efface ce qui
// est ecrit et se retire en laissant le sable brillant ; puis le nom se
// reecrit, de gauche a droite. Entre deux vagues, l'ecume lape le bas de
// la carte. Le soleil d'ete eblouit en haut et suit un peu la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Grain du sable */
const SAND = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='9' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.42  0 0 0 0 0.3  0 0 0 0 0.18  0 0 0 1.7 -0.55'/></filter><rect width='160' height='160' filter='url(#n)'/></svg>`,
);
/** Rides du sable et bord ondule de la plage */
const RIPPLES = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 100' preserveAspectRatio='none' width='220' height='100'>` +
    [18, 34, 52, 70, 88].map((y, i) => `<path d='M-5 ${y} C40 ${y - 4} 70 ${y + 3} 110 ${y - 2} C150 ${y - 6} 180 ${y + 3} 225 ${y - 1}' fill='none' stroke='${i % 2 ? "#fff6de" : "#7a5a34"}' stroke-width='1.1' opacity='0.22'/>`).join("") +
    `</svg>`,
);
const EDGE = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 100' preserveAspectRatio='none' width='220' height='100'><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='0'/><stop offset='0.2' stop-color='#fff'/></linearGradient><path d='M0 6 C40 -1 70 13 110 5 C150 -2 180 11 220 3 V100 H0 Z' fill='url(#g)'/></svg>`,
);
/** Bord d'ecume de la vague : ligne ondulee blanche, floue */
const FOAM = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 30' preserveAspectRatio='none' width='220' height='30'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.08 0.3' numOctaves='2' seed='2'/><feDisplacementMap in='SourceGraphic' scale='6' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='0.6'/></filter><g filter='url(#f)'><path d='M-5 14 C20 8 40 18 64 12 C90 6 110 17 136 11 C160 6 184 16 225 10 L225 30 L-5 30 Z' fill='rgba(255,255,255,0.55)'/><path d='M-5 14 C20 8 40 18 64 12 C90 6 110 17 136 11 C160 6 184 16 225 10' fill='none' stroke='#fff' stroke-width='3'/></g></svg>`,
);

export function PlageDefs(): ReactElement {
  return <></>;
}

export function Plage({ card }: P) {
  return (
    <div className="sk sk-pg" style={{ "--pg-sand": SAND, "--pg-foam": FOAM, "--pg-ripples": RIPPLES, "--pg-edge": EDGE } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="pg-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pg-sun" />
      <div className="pg-beach">
        <i className="pg-wet" />
        <div className="pg-writing">
          <div className="pg-name fr-line" style={{ fontSize: fit(card.name, 2, 12, 1.15) }}>
            {card.name}
          </div>
          <div className="pg-line">
            <span className="pg-anime fr-line">{card.anime || "—"}</span>
            <span className="pg-rank">{rankTxt(card.rank)}</span>
          </div>
        </div>
        <i className="pg-shine" />
        <div className="pg-wave">
          <i />
        </div>
        <div className="pg-lap">
          <i />
        </div>
      </div>
    </div>
  );
}
