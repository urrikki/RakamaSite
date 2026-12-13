import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt, starPts } from "./kit";
import { f2, trace, type Pt } from "./trace";
import "./riso.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Risographie » (id pellicule), version 1 du 2026-12-10.
// Remplace le Cirque, puis le Ciel de papier (« c'est pas beau »).
// Theme : une affiche imprimee a la risographe, la machine des fanzines.
// Le perso est imprime en deux encres, orange fluo et bleu, sur un papier
// creme ; les deux passages ne tombent jamais tout a fait l'un sur l'autre.
// Emotion : l'objet fait main, la petite serie numerotee au crayon.
// Elements qui vont ensemble :
//   - l'image separee en deux plaques par deux filtres SVG (globaux) : la
//     plaque orange prend les tons moyens et les couleurs chaudes, la plaque
//     bleue les ombres et les couleurs froides ; la ou elles se croisent,
//     l'encre fonce comme une vraie surimpression ;
//   - le bas de l'image qui s'efface dans le papier, pour le titre ;
//   - le nom imprime en bleu, surligne par un aplat orange decale ;
//   - l'anime en petites capitales orange ;
//   - deux croix de reperage en haut, imprimees dans les deux encres ;
//   - le grain de l'encre (petits manques ou le papier apparait) ;
//   - le rang ecrit au crayon, comme le numero d'un tirage.
// Animation : toute la plaque bleue (image, croix, nom) glisse un peu avec
// la souris, et de temps en temps le tambour patine : le bleu se decale
// d'un coup puis se recale.
// L'image couvre toute la carte. Ancienne version de la semaine :
// frames/archive/cirque-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Rgb = readonly [number, number, number];

/** Les deux encres : orange fluo et bleu moyen */
const ORANGE: Rgb = [1, 0.424, 0.184];
const BLUE: Rgb = [0.196, 0.333, 0.643];

/** Ton d'une plaque, range dans R, G et B (clampe par le filtre) :
 *  t = 1 - luminance + h * (rouge - bleu) ; la courbe de la plaque fait le reste */
function tone(h: number): string {
  const row = [-0.3 + h, -0.59, -0.11 - h, 0, 1].map((v) => v.toFixed(4)).join(" ");
  return `${row} ${row} ${row} 0 0 0 1 0`;
}
/** Courbes d'encre : l'orange porte les tons moyens et s'efface dans les noirs
 *  (pour laisser voir le bleu), le bleu porte les ombres */
const CURVE_ORANGE = "0 0.12 0.55 0.8 0.58 0.4";
const CURVE_BLUE = "0 0.02 0.2 0.58 0.9 1";
/** Pose l'encre : couleur = 1 - (1 - encre) * d */
const inkMatrix = (c: Rgb) => `${c.map((v) => `${(v - 1).toFixed(4)} 0 0 0 1`).join(" ")} 0 0 0 1 0`;

/** Grain de l'encre : petits manques blancs, rendu une seule fois */
const SPECK = (() => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>" +
    "<filter id='n' x='0' y='0' width='100%' height='100%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='11'/>" +
    "<feColorMatrix values='0 0 0 0 0.96  0 0 0 0 0.94  0 0 0 0 0.88  13 0 0 0 -8.3'/>" +
    "</filter><rect width='200' height='200' filter='url(#n)'/></svg>";
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
})();

// ── Ajouts du 2026-12-12 (Urrikki 2/5, trop vide ; Sigeir 4/5) : une vraie
// affiche. Des formes pleines decoupees dans les deux encres, sur tout le tour :
// soleil en arcs (haut gauche), etoile du tirage (haut droite), frises de demi
// ronds et de triangles (cotes), feuillages, vague du titre (bas).
// Reprise du 2026-12-13 : cette affiche avait 4 chez Urrikki mais 1 chez Sigeir,
// qui avait mis 4 a la version nue du matin. Les frises et les feuillages des
// cotes sont retires : l'image court d'un bord a l'autre, il reste le soleil,
// la trame, l'etoile du tirage et la vague du titre.

const ring = (cx: number, cy: number, r0: number, r1: number) => `M${cx - r1} ${cy} a${r1} ${r1} 0 1 0 ${r1 * 2} 0 a${r1} ${r1} 0 1 0 ${-r1 * 2} 0 Z M${cx - r0} ${cy} a${r0} ${r0} 0 1 1 ${r0 * 2} 0 a${r0} ${r0} 0 1 1 ${-r0 * 2} 0 Z`;
const disc = (cx: number, cy: number, r: number) => `M${f2(cx - r)} ${f2(cy)} a${f2(r)} ${f2(r)} 0 1 0 ${f2(r * 2)} 0 a${f2(r)} ${f2(r)} 0 1 0 ${f2(-r * 2)} 0 Z`;
const crest = (y: number, a: number, k: number, p: number) => Array.from({ length: 34 }, (_, i) => [-10 + i * 7.4, y + Math.sin(i * k + p) * a - i * 0.25] as Pt);
/** La vague orange s'arrete ou la bleue commence : chaque encre garde sa couleur */
const LOW = crest(281, 3.4, 0.6, 1);
const WAVES = [`${trace(crest(240, 5, 0.42, 0), false)} ${trace([...LOW].reverse(), false).replace("M", "L")} Z`, `${trace(LOW, false)} L240 320 L-10 320 Z`];
const DOTS = (() => {
  let d = "";
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 15; j++) {
      const [x, y] = [218 - i * 5.4 - (j % 2) * 2.7, 4 + j * 4.8];
      const r = 2.5 * (1 - Math.hypot(220 - x, y) / 84);
      if (r > 0.35) d += disc(x, y, r);
    }
  return d;
})();
const ART = {
  orange: [
    ring(0, 0, 52, 64), ring(0, 0, 28, 41), disc(0, 0, 17), DOTS,
    WAVES[0],
  ],
  blue: [
    ring(0, 0, 43, 50), ring(0, 0, 19, 26),
    WAVES[1],
  ],
};
const SEAL = starPts(187, 33, 16, 29, 23.5);

/** Croix de reperage : cercle, croix et point */
function Target({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="4.2" fill="none" strokeWidth="0.7" />
      <path d="M-8 0 H8 M0 -8 V8" fill="none" strokeWidth="0.7" />
      <circle r="1.5" />
    </g>
  );
}
const TARGETS: [number, number][] = [[110, 11]];

export function RisoDefs(): ReactElement {
  return (
    <>
      <filter id="rz-a" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
        <feColorMatrix type="matrix" values={tone(0.45)} />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={CURVE_ORANGE} />
        </feComponentTransfer>
        <feColorMatrix type="matrix" values={inkMatrix(ORANGE)} />
      </filter>
      <filter id="rz-b" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
        <feColorMatrix type="matrix" values={tone(-0.45)} />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={CURVE_BLUE} />
        </feComponentTransfer>
        <feColorMatrix type="matrix" values={inkMatrix(BLUE)} />
      </filter>
      <pattern id="rz-speck" patternUnits="userSpaceOnUse" width="60" height="60">
        <image href={SPECK} width="60" height="60" />
      </pattern>
    </>
  );
}

export function Riso({ card }: P) {
  const size = fit(card.name, 3, 11.5, 1.45);
  return (
    <div className="sk sk-rz">
      {/* Plaque orange : image, croix, surlignage du nom, anime */}
      <div className="rz-plate rz-orange">
        <Win x={0} y={0} w={220} h={307} className="rz-print">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer className="rz-marks">
          {TARGETS.map(([x, y]) => (
            <Target key={x} x={x} y={y} />
          ))}
        </Layer>
      </div>

      {/* Plaque bleue : elle ne tombe jamais tout a fait juste */}
      <div className="rz-plate rz-blue">
        <Win x={0} y={0} w={220} h={307} className="rz-print">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer className="rz-marks">
          {TARGETS.map(([x, y]) => (
            <Target key={x} x={x} y={y} />
          ))}
        </Layer>
      </div>

      {/* Reserve de papier sous les formes, puis les formes dans chaque encre */}
      <Layer>
        <g fill="#f4eee1">
          <path d={[...ART.orange, ...ART.blue].join(" ")} fillRule="nonzero" />
          <polygon points={SEAL} />
        </g>
      </Layer>
      <div className="rz-plate">
        <Layer>
          <path d={ART.orange.join(" ")} fill="#ff6c2f" />
        </Layer>
        <Layer className="rz-seal">
          <polygon points={SEAL} fill="#ff6c2f" />
        </Layer>
      </div>
      <div className="rz-plate rz-blue">
        <Layer>
          <path d={ART.blue.join(" ")} fill="#3255a4" />
          <circle cx="187" cy="33" r="19" fill="none" stroke="#3255a4" strokeWidth="1.6" strokeDasharray="0.1 3.4" strokeLinecap="round" />
        </Layer>
        <div className="rz-name fr-line" style={{ fontSize: size }}>
          {card.name}
        </div>
        <div className="rz-rank" title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.25, 4.6, 0.9) }}>
          {rankTxt(card.rank)}
        </div>
      </div>
      <div className="rz-anime fr-line">{card.anime || "—"}</div>

      {/* Grain de l'encre, puis le numero au crayon */}
      <Layer className="rz-grain">
        <rect width="220" height="307" fill="url(#rz-speck)" />
      </Layer>
    </div>
  );
}
