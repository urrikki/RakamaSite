import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt, rng } from "./kit";
import "./puzzle.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Puzzle » (id timbre), version 1 du 2026-12-16.
// Remplace Releve topographique (2/2). Le perso en puzzle, celui qu'on vient
// de finir sur la table du salon. Version 2 du 17/12 (Urrikki) : le nombre
// de pieces suit le classement du perso (300 a 2000, grille plus fine en
// haut du classement), le nom et l'anime sont ecrits comme sur une boite de
// jeu de societe (logo de la marque, titre en relief, ruban, age et joueurs).
// Planche de tendance : les decoupes a tenons et mortaises, le leger relief
// de chaque piece (ombre d'un cote, lumiere de l'autre), la derniere piece
// qu'on pose, la boite et son etiquette « 1000 pieces », le reflet du
// carton glace.
// Construction :
//   - l'image plein cadre ;
//   - la grille des decoupes calculee (5 x 7, tenons tires au sort mais
//     toujours les memes), en creux : trait sombre et lumiere decalee ;
//   - le trou de la derniere piece, puis la piece qui se pose ;
//   - l'etiquette de la boite en haut a droite (le rang), le nom en bas.
// Animations :
//   - entree : la grille s'efface presque, la derniere piece tombe et se
//     cale ;
//   - boucle : toutes les 10 s, la piece se souleve et se repose ;
//   - survol : la piece se souleve, son trou apparait.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f = (n: number) => n.toFixed(1);

/** bord de a vers b ; d = cote du tenon (0 = bord droit) ; commence par L */
function edge(ax: number, ay: number, bx: number, by: number, d: number) {
  if (!d) return `L${f(bx)} ${f(by)}`;
  const len = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / len;
  const uy = (by - ay) / len;
  const k = len * 0.24 * d;
  const p = (t: number, s: number) => `${f(ax + ux * len * t - uy * k * s)} ${f(ay + uy * len * t + ux * k * s)}`;
  return `L${p(0.38, 0)} C${p(0.42, 0.15)} ${p(0.3, 1)} ${p(0.5, 1)} C${p(0.7, 1)} ${p(0.58, 0.15)} ${p(0.62, 0)} L${p(1, 0)}`;
}

/** paliers : plus le perso est haut au classement, plus le puzzle a de pieces (et plus la grille est fine) */
const TIERS = [
  { max: 100, pieces: 2000, cols: 8, rows: 11 },
  { max: 1000, pieces: 1000, cols: 7, rows: 10 },
  { max: 3000, pieces: 500, cols: 6, rows: 8 },
  { max: Infinity, pieces: 300, cols: 5, rows: 7 },
];

type Grid = { grid: string; last: string };
const cache = new Map<number, Grid>();

function makeGrid(cols: number, rows: number): Grid {
  const hit = cache.get(cols);
  if (hit) return hit;
  const CW = 220 / cols;
  const CH = 307 / rows;
  const r = rng(77);
  const H = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, () => (r() < 0.5 ? 1 : -1)));
  const V = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, () => (r() < 0.5 ? 1 : -1)));
  let grid = "";
  for (let i = 0; i < rows - 1; i++)
    for (let c = 0; c < cols; c++) {
      const y = (i + 1) * CH;
      grid += `M${f(c * CW)} ${f(y)} ${edge(c * CW, y, (c + 1) * CW, y, H[i][c])} `;
    }
  for (let i = 0; i < rows; i++)
    for (let c = 0; c < cols - 1; c++) {
      const x = (c + 1) * CW;
      grid += `M${f(x)} ${f(i * CH)} ${edge(x, i * CH, x, (i + 1) * CH, V[i][c])} `;
    }
  // la derniere piece : premiere colonne, au niveau du bas de l'image
  const c = 0;
  const i = Math.round(rows * 0.58);
  const x0 = c * CW;
  const y0 = i * CH;
  const x1 = x0 + CW;
  const y1 = y0 + CH;
  const top = i > 0 ? H[i - 1][c] : 0;
  const right = c < cols - 1 ? V[i][c] : 0;
  const bottom = i < rows - 1 ? H[i][c] : 0;
  const left = c > 0 ? V[i][c - 1] : 0;
  const last = `M${f(x0)} ${f(y0)} ${edge(x0, y0, x1, y0, top)} ${edge(x1, y0, x1, y1, right)} ${edge(x1, y1, x0, y1, -bottom)} ${edge(x0, y1, x0, y0, -left)} Z`;
  const g = { grid, last };
  cache.set(cols, g);
  return g;
}

export function Puzzle({ card, day }: P) {
  const tier = TIERS.find((x) => (card.rank ?? Infinity) <= x.max) ?? TIERS[3];
  const { grid: GRID, last: LAST } = makeGrid(tier.cols, tier.rows);
  return (
    <div className="sk sk-jz">
      <Win x={0} y={0} w={220} h={307} className="jz-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="jz-cuts">
        <path d={GRID} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.7" transform="translate(0.6 0.6)" />
        <path d={GRID} fill="none" stroke="rgba(10,10,20,0.55)" strokeWidth="0.8" />
      </Layer>
      <Layer className="jz-last">
        <path className="jz-hole" d={LAST} fill="#2a1e14" />
        <g className="jz-piece">
          <path d={LAST} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="2.4" transform="translate(1.4 2)" />
          <path d={LAST} fill="none" stroke="#fff" strokeWidth="0.9" opacity="0.8" />
        </g>
      </Layer>
      <i className="jz-shade" />
      <div className="jz-brand">
        RAKAMA <span>PUZZLE</span>
      </div>
      <div className="jz-box">
        <b>{tier.pieces}</b>
        <small>PIÈCES</small>
        <span>{rankTxt(card.rank)}</span>
      </div>
      <div className="jz-txt">
        <div className="jz-name fr-line" style={{ fontSize: fit(card.name, 2.1, 10, 1.1) }}>
          {card.name}
        </div>
        <div className="jz-anime">
          <span className="fr-line">{card.anime || "—"}</span>
        </div>
        <div className="jz-age">
          8+ · 1 à 2 joueurs · fini le jour {day}
        </div>
      </div>
    </div>
  );
}
