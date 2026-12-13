import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt } from "./kit";
import { f2 } from "./trace";
import "./poste.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Timbre-poste » (id blueprint), version du 2026-12-13. Remplace
// le Steampunk (3/3 au mieux : des engrenages autour d'une image).
// La phrase : le perso est le dessin d'un timbre-poste dentele, range dans
// l'album d'un collectionneur.
// Construction A, un vrai timbre. Ses codes : la dentelure (les trous du bord
// laissent voir la page noire de l'album), la marge de papier blanc, la valeur
// faciale en gros chiffres dans un coin, le nom du pays, la legende gravee dans
// la marge du bas, le cachet rond de la poste qui deborde sur le bord.
// Le nom est la legende gravee ; le rang est la valeur faciale ; le jour est la
// date du cachet.
// Animation : le cachet tombe sur le timbre (coup de tampon), reste, s'efface,
// retombe. A la souris, on tient le timbre devant la lampe : le filigrane
// apparait dans la marge, comme le font les philatelistes.
// Squelette : valeur en haut a gauche, cachet en haut a droite, legende en bas.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Bord du papier, puis la fenetre de l'image (le dessin du timbre) */
const PAPER = { x: 4, y: 4, w: 212, h: 299 };
const ART = { x: 12, y: 12, w: 196, h: 249 };
const R = 3.3;

/** Trous de la dentelure, centres sur le bord du papier */
const HOLES = (() => {
  const out: [number, number][] = [];
  const nx = 23;
  const ny = 32;
  const px = PAPER.w / nx;
  const py = PAPER.h / ny;
  for (let i = 0; i < nx; i++) {
    const x = PAPER.x + px * (i + 0.5);
    out.push([x, PAPER.y], [x, PAPER.y + PAPER.h]);
  }
  for (let j = 0; j < ny; j++) {
    const y = PAPER.y + py * (j + 0.5);
    out.push([PAPER.x, y], [PAPER.x + PAPER.w, y]);
  }
  return out;
})();
const circle = (x: number, y: number, r: number) => `M${f2(x - r)} ${f2(y)} a${r} ${r} 0 1 0 ${f2(r * 2)} 0 a${r} ${r} 0 1 0 ${f2(-r * 2)} 0 Z`;
const rect = (b: { x: number; y: number; w: number; h: number }) => `M${b.x} ${b.y} h${b.w} v${b.h} h${-b.w} Z`;
const HOLE_D = HOLES.map(([x, y]) => circle(x, y, R)).join(" ");

/** Filigrane : un R dans un ovale, repete dans la marge */
const MARKS: [number, number][] = [
  [26, 282], [62, 296], [98, 282], [134, 296], [170, 282], [204, 296],
  [8, 60], [8, 130], [8, 200], [212, 96], [212, 166], [212, 236],
];

/** Cachet : centre et rayons */
const PM = { x: 182, y: 42, r: 30 };

/** Grain d'encre du cachet : des manques ou le tampon n'a pas touche */
const WORN = (() => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>" +
    "<filter id='n' x='0' y='0' width='100%' height='100%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='7'/>" +
    "<feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  9 0 0 0 -5.9'/>" +
    "</filter><rect width='120' height='120' filter='url(#n)'/></svg>";
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
})();

export function PosteDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ps-paper" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fbf6ea" />
        <stop offset="0.55" stopColor="#f1e8d4" />
        <stop offset="1" stopColor="#e6dabf" />
      </linearGradient>
      <pattern id="ps-worn-p" patternUnits="userSpaceOnUse" width="40" height="40">
        <image href={WORN} width="40" height="40" />
      </pattern>
      <mask id="ps-worn" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="307">
        <rect width="220" height="307" fill="#fff" />
        <rect width="220" height="307" fill="url(#ps-worn-p)" />
      </mask>
      <path id="ps-ring" d={`M${PM.x - 24.6} ${PM.y} a24.6 24.6 0 1 1 49.2 0 a24.6 24.6 0 1 1 -49.2 0`} />
      <symbol id="ps-wm" viewBox="-8 -10 16 20">
        <ellipse rx="6.6" ry="8.6" fill="none" stroke="#fff" strokeWidth="1.1" />
        <text y="3.6" textAnchor="middle" fontSize="10" fontFamily="'Bodoni Moda', serif" fontWeight="700" fill="#fff">
          R
        </text>
      </symbol>
    </>
  );
}

export function Poste({ card, day }: P) {
  const rank = rankTxt(card.rank);
  const vSize = Math.min(30, 112 / (rank.length * 0.62));
  return (
    <div className="sk sk-ps">
      <Win x={0} y={0} w={220} h={307} className="ps-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Le timbre : marge de papier, dentelure, filet grave autour du dessin */}
      <Layer className="ps-stamp">
        <path d={`${rect({ x: 0, y: 0, w: 220, h: 307 })} ${rect(PAPER)}`} fillRule="evenodd" className="ps-album" />
        <path d={`${rect(PAPER)} ${rect(ART)}`} fillRule="evenodd" fill="url(#ps-paper)" />
        <path d={`${rect(PAPER)} ${rect(ART)}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.1" />
        <path d={HOLE_D} className="ps-album" />
        <rect x={ART.x - 0.6} y={ART.y - 0.6} width={ART.w + 1.2} height={ART.h + 1.2} fill="none" stroke="#1f2b4d" strokeWidth="1.2" />
        <rect x={ART.x + 2.6} y={ART.y + 2.6} width={ART.w - 5.2} height={ART.h - 5.2} fill="none" stroke="#fff8e6" strokeWidth="0.5" opacity="0.75" />
        <rect x={ART.x - 3.6} y={ART.y - 3.6} width={ART.w + 7.2} height={ART.h + 7.2} fill="none" stroke="#1f2b4d" strokeWidth="0.4" opacity="0.55" />
      </Layer>

      {/* Filigrane : visible seulement quand on tient le timbre devant la lampe */}
      <Layer className="ps-wm">
        {MARKS.map(([x, y], i) => (
          <use key={i} href="#ps-wm" x={x - 4} y={y - 5} width="8" height="10" />
        ))}
      </Layer>

      {/* Valeur faciale et pays, imprimes sur le dessin */}
      <Layer className="ps-face">
        <text x="20" y={f2(17 + vSize * 0.78)} fontSize={f2(vSize)} className="ps-value">
          {rank}
        </text>
        <text x="21" y={f2(27 + vSize * 0.78)} className="ps-country">
          RAKAMA
        </text>
      </Layer>

      {/* Legende gravee dans la marge du bas */}
      <div className="ps-name fr-line" style={{ fontSize: fit(card.name, 1.45, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="ps-anime fr-line">{card.anime || "—"}</div>

      {/* Le cachet de la poste : il deborde sur la dentelure */}
      <Layer className="ps-pm">
        <g mask="url(#ps-worn)">
          <g className="ps-pm-ink">
            <circle cx={PM.x} cy={PM.y} r={PM.r} fill="none" strokeWidth="2" />
            <circle cx={PM.x} cy={PM.y} r={PM.r - 10.4} fill="none" strokeWidth="1.1" />
            <path d={`M${PM.x - 15} ${PM.y - 1.4} H${PM.x + 15} M${PM.x - 15} ${PM.y + 1} H${PM.x + 15}`} strokeWidth="0.6" />
            <text className="ps-pm-ring">
              <textPath href="#ps-ring" startOffset="0" textLength="150" lengthAdjust="spacing">
                RAKAMA · POSTE · 2027 ·
              </textPath>
            </text>
            <text x={PM.x} y={PM.y - 5.2} textAnchor="middle" className="ps-pm-small">
              JOUR
            </text>
            <text x={PM.x} y={PM.y + 12.4} textAnchor="middle" className="ps-pm-day">
              {day}
            </text>
          </g>
        </g>
      </Layer>
    </div>
  );
}
