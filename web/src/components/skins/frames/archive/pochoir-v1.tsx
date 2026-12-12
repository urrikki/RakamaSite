import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./pochoir-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Pochoir » (id graffiti), version du 2026-12-11.
// Remplace la Forge (archivee dans frames/archive/).
// Le perso bombe au pochoir sur un mur de beton, facon street art : un
// filtre SVG reduit l'image a trois niveaux (noir, une couleur de bombe,
// et le mur qui reste nu dans les clairs). La peinture prend la texture du
// mur (multiply), un halo de pulverisation deborde autour, et des coulures
// descendent de la tache du nom. En bas, le nom bombe au pochoir sur
// une tache de couleur, l'anime dessous, le rang dans un rond bombe.
// Couleur de bombe tiree de la graine (5 filtres, un par couleur).
// Animation : a l'apparition, la peinture est pulverisee de gauche a
// droite et les coulures descendent ; une nouvelle coulure toutes les
// 8 s ; une lumiere rasante suit la souris sur le mur.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Couleurs de bombe */
const INKS = ["#d8262e", "#0e9c9a", "#f2b51a", "#e4467c", "#2f6fd6"];
const DARK = [0.07, 0.07, 0.08];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/** Trois niveaux : noir, couleur, mur nu (alpha 0 la ou c'est blanc) */
function Stencil({ id, ink }: { id: string; ink: string }) {
  const c = rgb(ink);
  const table = (k: number) => [DARK[k], DARK[k], c[k], c[k], c[k], c[k], 1, 1].join(" ");
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
      <feGaussianBlur stdDeviation="1.1" />
      <feComponentTransfer>
        <feFuncR type="discrete" tableValues={table(0)} />
        <feFuncG type="discrete" tableValues={table(1)} />
        <feFuncB type="discrete" tableValues={table(2)} />
      </feComponentTransfer>
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -2 -2 -2 0 6" />
    </filter>
  );
}

/** Mur de beton : taches larges et grain fin, rendus une fois */
const WALL = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>` +
    `<filter id='a'><feTurbulence type='fractalNoise' baseFrequency='0.035' numOctaves='4' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.24  0 0 0 0 0.22  0 0 0 0 0.19  0 0 0 -1.4 0.78'/></filter>` +
    `<filter id='b'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='8' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.13  0 0 0 1.3 -0.5'/></filter>` +
    `<rect width='200' height='200' fill='#c6c1b7'/><rect width='200' height='200' filter='url(#a)'/><rect width='200' height='200' filter='url(#b)'/></svg>`,
);

/** Tache de bombe : coeur plein, bord en mouchetis de pulverisation */
const splash = (ink: string, seed: number) =>
  dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 80' preserveAspectRatio='none' width='200' height='80'>` +
      `<radialGradient id='g'><stop offset='0.6' stop-color='#fff'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient>` +
      `<filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='1' seed='${seed}' result='n'/>` +
      `<feColorMatrix in='n' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0' result='na'/>` +
      `<feComposite in='SourceGraphic' in2='na' operator='arithmetic' k2='1' k3='0.9' k4='-0.62'/>` +
      `<feComponentTransfer><feFuncA type='linear' slope='6' intercept='-1.4'/></feComponentTransfer>` +
      `<feComposite in2='SourceGraphic' operator='in' result='a'/><feFlood flood-color='${ink}'/><feComposite in2='a' operator='in'/></filter>` +
      `<ellipse cx='100' cy='40' rx='98' ry='38' fill='url(#g)' filter='url(#f)'/></svg>`,
  );
const SPLASHES = INKS.map((ink, i) => splash(ink, i + 2));
const DOT = splash("#141414", 11);

export function PochoirDefs(): ReactElement {
  return (
    <>
      {INKS.map((ink, i) => (
        <Stencil key={i} id={`pc-s${i}`} ink={ink} />
      ))}
    </>
  );
}

/** Coulures sous la tache du nom : position en %, longueur en em, noire ou de couleur */
function drips(seed: number) {
  const r = rng(seed);
  return Array.from({ length: 5 }, (_, i) => ({
    x: 14 + i * 15 + r() * 8,
    len: 0.7 + r() * 1.6,
    dark: false,
  }));
}

export function Pochoir({ card, seed }: P) {
  const k = Math.abs(seed) % INKS.length;
  const ink = INKS[k];
  const stencil = { filter: `url(#pc-s${k})` } as CSSProperties;
  return (
    <div className="sk sk-pc" style={{ "--pc-wall": WALL, "--pc-ink": ink, "--pc-splash": SPLASHES[k], "--pc-dot": DOT } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="pc-mist">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} style={stencil} />
      </Win>
      <Win x={0} y={0} w={220} h={307} className="pc-art">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} style={stencil} />
      </Win>
      <i className="pc-light" />
      <div className="pc-tag">
        <i className="pc-splash" />
        {drips(seed).map((d, i) => (
          <i
            key={i}
            className={d.dark ? "pc-drip pc-dark" : "pc-drip"}
            style={{ left: `${d.x}%`, height: `${d.len}em`, animationDelay: `${1 + i * 0.18}s` } as CSSProperties}
          />
        ))}
        <div className="pc-name fr-line" style={{ fontSize: fit(card.name, 2.1, 11, 1.15) }}>
          {card.name}
        </div>
        <div className="pc-anime fr-line">{card.anime || "—"}</div>
      </div>
      <div className="pc-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
