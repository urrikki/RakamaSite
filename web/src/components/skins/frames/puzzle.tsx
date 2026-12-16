import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt, rng } from "./kit";
import "./puzzle.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Puzzle » (id timbre), version 1 du 2026-12-16.
// Remplace Releve topographique (2/2). Le perso en puzzle de 35 pieces,
// celui qu'on vient de finir sur la table du salon.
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

const COLS = 5;
const ROWS = 7;
const CW = 220 / COLS;
const CH = 307 / ROWS;
const f = (n: number) => n.toFixed(1);

const r = rng(77);
const H = Array.from({ length: ROWS - 1 }, () => Array.from({ length: COLS }, () => (r() < 0.5 ? 1 : -1)));
const V = Array.from({ length: ROWS }, () => Array.from({ length: COLS - 1 }, () => (r() < 0.5 ? 1 : -1)));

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

const GRID = (() => {
  let d = "";
  for (let i = 0; i < ROWS - 1; i++)
    for (let c = 0; c < COLS; c++) {
      const y = (i + 1) * CH;
      d += `M${f(c * CW)} ${f(y)} ${edge(c * CW, y, (c + 1) * CW, y, H[i][c])} `;
    }
  for (let i = 0; i < ROWS; i++)
    for (let c = 0; c < COLS - 1; c++) {
      const x = (c + 1) * CW;
      d += `M${f(x)} ${f(i * CH)} ${edge(x, i * CH, x, (i + 1) * CH, V[i][c])} `;
    }
  return d;
})();

/** contour d'une piece (sens horaire) */
function piece(c: number, i: number) {
  const x0 = c * CW;
  const y0 = i * CH;
  const x1 = x0 + CW;
  const y1 = y0 + CH;
  const top = i > 0 ? H[i - 1][c] : 0;
  const right = c < COLS - 1 ? V[i][c] : 0;
  const bottom = i < ROWS - 1 ? H[i][c] : 0;
  const left = c > 0 ? V[i][c - 1] : 0;
  return `M${f(x0)} ${f(y0)} ${edge(x0, y0, x1, y0, top)} ${edge(x1, y0, x1, y1, right)} ${edge(x1, y1, x0, y1, -bottom)} ${edge(x0, y1, x0, y0, -left)} Z`;
}
const LAST = piece(0, 4);

export function Puzzle({ card, day }: P) {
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
      <div className="jz-box">
        <b>1000</b>
        <small>PIÈCES</small>
        <span>{rankTxt(card.rank)}</span>
      </div>
      <div className="jz-txt">
        <div className="jz-name fr-line" style={{ fontSize: fit(card.name, 1.9, 11, 1) }}>
          {card.name}
        </div>
        <div className="jz-anime fr-line">
          {card.anime || "—"} · fini le jour {day}
        </div>
      </div>
    </div>
  );
}
