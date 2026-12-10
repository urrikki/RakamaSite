import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt } from "./kit";
import "./steampunk.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Steampunk » (id blueprint), version 2 du 2026-12-10.
// La version 1 (cadre de laiton rivete, engrenages, tuyau, manometre) a
// ete jugee « horrible, des elements ajoutes au pif » :
// frames/archive/steampunk-v1.tsx.
// Theme : le brevet d'invention d'une machine a vapeur, tire en
// cyanotype comme les plans des ingenieurs du XIXe siecle. Le perso est la
// « Fig. 1 » de la planche. Emotion : le genie de l'inventeur, l'epoque
// de la vapeur.
// Elements qui vont ensemble :
//   - l'image tiree en bleu de Prusse (filtre SVG global) sur papier
//     aquarelle, avec les bords irreguliers du pinceau qui a passe la
//     solution, des inegalites de chimie et des bords plus exposes ;
//   - le trace blanc de l'ingenieur : la cote verticale de la Fig. 1 le
//     long du bord gauche, et en haut a droite la Fig. 2, un regulateur a
//     boules de Watt, l'embleme de la machine a vapeur ;
//   - le titre du brevet en bas (le nom), souligne d'un double trait,
//     l'anime en petites capitales, le numero du brevet (le rang) en haut.
// Animation : a l'apparition, le tirage se revele dans le papier (comme
// au lavage du cyanotype) et les traits blancs se dessinent ; puis le
// regulateur tourne (les boules passent d'un cote a l'autre de l'axe) ;
// la lumiere du soleil qui insole la plaque suit la souris.
// L'image couvre toute la carte, jusqu'aux bords du pinceau.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Rgb = readonly [number, number, number];

/** Bleu de Prusse profond et blanc du papier insole */
const DEEP: Rgb = [0.043, 0.145, 0.314];
const PALE: Rgb = [0.875, 0.914, 0.933];
const LUM = "0.3 0.59 0.11 0 0";
/** Pose la couleur : v = 0 donne le bleu profond, v = 1 le blanc */
const CYAN_MAP = `${[0, 1, 2].map((i) => `${(PALE[i] - DEEP[i]).toFixed(3)} 0 0 0 ${DEEP[i].toFixed(3)}`).join(" ")} 0 0 0 1 0`;

/** Image SVG en data: (rendue une seule fois par le navigateur) */
const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Bords du pinceau : un rectangle dont les bords sont effiloches dans le sens du trait */
const BRUSH = dataSvg(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'>" +
    "<filter id='b' x='-5%' y='-5%' width='110%' height='110%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='0.012 0.24' numOctaves='3' seed='5' result='n'/>" +
    "<feDisplacementMap in='SourceGraphic' in2='n' scale='9' xChannelSelector='R' yChannelSelector='G'/>" +
    "</filter><rect x='5' y='5.5' width='210' height='296' fill='#fff' filter='url(#b)'/></svg>",
);
/** Inegalites de la chimie : grandes taches douces */
const MOTTLE = dataSvg(
  "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'>" +
    "<filter id='m' x='0' y='0' width='100%' height='100%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='0.008 0.012' numOctaves='3' seed='9'/>" +
    "<feColorMatrix values='0 0 0 0 0.1  0 0 0 0 0.22  0 0 0 0 0.45  0 0 0 -2.4 1.6'/>" +
    "</filter><rect width='300' height='300' filter='url(#m)'/></svg>",
);
/** Fibres du papier */
const FIBERS = dataSvg(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'>" +
    "<filter id='f' x='0' y='0' width='100%' height='100%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='0.9 0.35' numOctaves='2' seed='3'/>" +
    "<feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0 0.36  -3 0 0 0 1.75'/>" +
    "</filter><rect width='180' height='180' filter='url(#f)'/></svg>",
);

/** Regulateur a boules de Watt, pivot en (0, 0) : axe, bras, biellettes, manchon, socle */
const GOV = { x: 184, y: 22 };
const GOV_FIXED = [
  "M0 -6 V50", // axe
  "M-2.6 29.5 H2.6 V34.5 H-2.6 Z", // manchon
  "M-11 54 H11 M-8 54 L-6 47 H6 L8 54", // socle et pignon conique
  "M6 50.5 H18 M18 46.5 A4 4 0 1 1 18 54.5 A4 4 0 1 1 18 46.5", // arbre et poulie
  "M-3 -6 H3", // chapeau
];
/** Bras et biellettes : symetriques autour de l'axe, ils se replient avec la rotation */
const GOV_ARMS = "M0 0 L14 22 M0 0 L-14 22 M7 11 L0 30 M-7 11 L0 30";

/** Cote verticale de la Fig. 1, le long du bord gauche */
const DIM = "M14 44 V122 M14 152 V232 M9 40 H19 M9 236 H19 M14 40 L12 46 M14 40 L16 46 M14 236 L12 230 M14 236 L16 230";

export function SteampunkDefs(): ReactElement {
  return (
    <filter id="sp-cyan" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
      <feColorMatrix type="matrix" values={`${LUM} ${LUM} ${LUM} 0 0 0 1 0`} />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0 0.14 0.36 0.6 0.8 0.93 1" />
      </feComponentTransfer>
      <feColorMatrix type="matrix" values={CYAN_MAP} />
    </filter>
  );
}

export function Steampunk({ card }: P) {
  return (
    <div className="sk sk-sp" style={{ "--sp-brush": BRUSH, "--sp-mottle": MOTTLE, "--sp-fibers": FIBERS } as CSSProperties}>
      {/* La plaque de cyanotype, aux bords du pinceau */}
      <Win x={0} y={0} w={220} h={307} className="sp-plate">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <div className="sp-mottle" />
        <div className="sp-expo" />
        <div className="sp-sun" />
      </Win>
      <div className="sp-fibers" />

      {/* Le trace blanc de l'ingenieur */}
      <Layer className="sp-ink">
        <path className="sp-ln" d={DIM} pathLength={1} />
        <text className="sp-fig" x="14" y="137" textAnchor="middle" dominantBaseline="central" transform="rotate(-90 14 137)">
          Fig. 1
        </text>

        <g transform={`translate(${GOV.x} ${GOV.y}) scale(1.25)`}>
          {GOV_FIXED.map((d, i) => (
            <path key={i} className="sp-ln" d={d} pathLength={1} />
          ))}
          <circle className="sp-ln" cx="0" cy="-8" r="1.6" pathLength={1} />
          <g className="sp-arms">
            <path className="sp-ln" d={GOV_ARMS} pathLength={1} />
          </g>
          <g className="sp-ball sp-ball-a">
            <circle className="sp-ln" cx="0" cy="22" r="4.4" pathLength={1} />
            <path className="sp-glint" d="M-2.6 20.4 A3 3 0 0 1 -0.4 18.8" />
          </g>
          <g className="sp-ball sp-ball-b">
            <circle className="sp-ln" cx="0" cy="22" r="4.4" pathLength={1} />
            <path className="sp-glint" d="M-2.6 20.4 A3 3 0 0 1 -0.4 18.8" />
          </g>
          <text className="sp-fig" x="0" y="68" textAnchor="middle">
            Fig. 2
          </text>
        </g>

        {/* Double trait sous le titre */}
        <path className="sp-ln" d="M46 278.6 H174 M58 281.4 H162" pathLength={1} />
      </Layer>

      <div className="sp-patent">Brevet n° {rankTxt(card.rank).replace("#", "")}</div>
      <div className="sp-name fr-line" style={{ fontSize: fit(card.name, 1.95, 11, 0.95) }}>
        {card.name}
      </div>
      <div className="sp-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
