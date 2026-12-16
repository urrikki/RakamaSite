import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { bez, dir, f2, taper, type Pt } from "../trace";
import "./hanami-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Hanami » (id thermique), version du 2026-12-13. Remplace le Dragon
// et la Camera thermique (2 au mieux, « deguelasse ou ok tier »).
// La phrase : le perso est sous les cerisiers en fleur, dans la pluie de
// petales.
// Construction B : une lumiere (le soleil de printemps, rose et dore, qui
// tombe du haut a gauche) et un motif fin d'une seule famille qui pousse des
// bords et passe sur l'image : les branches de cerisier des deux coins du haut,
// puis leurs petales qui tombent sur tout le perso. Le visage reste clair.
// Le nom est ecrit au pinceau, penche, en bas a gauche ; le rang est le sceau
// rouge de la signature ; l'anime est ecrit plus petit, au pinceau fin.
// Animation : les petales tombent en tournant ; de temps en temps un coup de
// vent fait plier les branches et emporte une volee de petales. A la souris,
// les branches et les petales bougent en profondeur avec la main.
// Squelette : rien sur les cotes ni en bas a droite ; le nom n'est pas centre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

type Branch = { d: string; flowers: [number, number, number, number][]; buds: [number, number, number][] };

/** Une branche : tige principale effilee, rameaux, fleurs au bout et le long */
function branch(main: Pt[], twigs: [number, number, number, number][], seed: number, w0: number): Branch {
  const r = rng(seed);
  const pts = bez(main, 40);
  let d = taper(pts, (u) => w0 * (1 - u * 0.82));
  const flowers: Branch["flowers"] = [];
  const buds: Branch["buds"] = [];
  for (const [at, ang, len, side] of twigs) {
    const i = Math.round(at * (pts.length - 1));
    const { t, n } = dir(pts, i);
    const a = Math.atan2(t[1], t[0]) + side * ang;
    const p = pts[i];
    const end: Pt = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len];
    const mid: Pt = [p[0] + Math.cos(a) * len * 0.5 + n[0] * side * 3, p[1] + Math.sin(a) * len * 0.5 + n[1] * side * 3];
    const tw = bez([p, mid, end], 14);
    d += taper(tw, (u) => w0 * 0.42 * (1 - u * 0.8));
    flowers.push([end[0], end[1], 1.05 + r() * 0.4, r() * 72]);
    flowers.push([mid[0] + (r() - 0.5) * 6, mid[1] + (r() - 0.5) * 6, 0.75 + r() * 0.3, r() * 72]);
    flowers.push([end[0] + (r() - 0.5) * 10, end[1] + (r() - 0.5) * 10, 0.8 + r() * 0.3, r() * 72]);
    buds.push([end[0] + Math.cos(a) * 5, end[1] + Math.sin(a) * 5, r() * 360]);
  }
  for (let k = 0; k < 4; k++) {
    const p = pts[Math.round((0.35 + k * 0.18) * (pts.length - 1))];
    flowers.push([p[0] + (r() - 0.5) * 5, p[1] + (r() - 0.5) * 5, 0.6 + r() * 0.3, r() * 72]);
  }
  const tip = pts[pts.length - 1];
  flowers.push([tip[0], tip[1], 0.8, 20]);
  return { d, flowers, buds };
}

const LEFT = branch(
  [[-10, 104], [16, 44], [66, 14], [132, 2]],
  [[0.1, 0.9, 20, 1], [0.2, 0.8, 24, -1], [0.32, 0.9, 20, 1], [0.44, 0.7, 22, -1], [0.56, 0.8, 18, 1], [0.7, 0.9, 16, -1], [0.84, 0.6, 14, 1]],
  12,
  6.2,
);
const RIGHT = branch(
  [[230, 128], [208, 70], [192, 30], [150, -6]],
  [[0.14, 0.8, 18, -1], [0.28, 0.9, 20, 1], [0.44, 0.8, 18, -1], [0.6, 0.9, 16, 1], [0.76, 0.7, 14, -1]],
  31,
  5.4,
);

/** Petales qui tombent : depart, duree, retard, taille, derive */
const FALL = (() => {
  const r = rng(77);
  return Array.from({ length: 24 }, (_, i) => ({
    x: 4 + r() * 92,
    y: 8 + r() * 80,
    s: 0.45 + r() * 0.4,
    t: 7 + r() * 5,
    d: -r() * 12,
    w: (r() - 0.3) * 4,
    k: i % 3,
  }));
})();
/** Petales flous tout pres de l'objectif : x, y (%), taille, angle */
const NEAR: [number, number, number, number][] = [
  [-4, 58, 3.4, 30],
  [86, 64, 2.8, -40],
  [92, 86, 3.6, 160],
  [-2, 90, 2.6, -120],
];
/** Volee du coup de vent */
const GUST = (() => {
  const r = rng(5);
  return Array.from({ length: 16 }, () => ({ y: 10 + r() * 70, s: 0.4 + r() * 0.35, d: r() * 0.9, h: (r() - 0.5) * 6 }));
})();

export function HanamiDefs(): ReactElement {
  return (
    <>
      <radialGradient id="hn-pink" cx="0.5" cy="0.9" r="0.9">
        <stop offset="0" stopColor="#f39ab8" />
        <stop offset="0.45" stopColor="#ffd3e1" />
        <stop offset="1" stopColor="#fff6f9" />
      </radialGradient>
      {/* Petale de cerisier : encoche a la pointe */}
      <path id="hn-petal" d="M0 0 C-3.2 -2 -4.6 -6 -2.8 -8.6 L0 -7.2 L2.8 -8.6 C4.6 -6 3.2 -2 0 0 Z" />
      <symbol id="hn-flower" viewBox="-10 -10 20 20" overflow="visible">
        {[0, 72, 144, 216, 288].map((a) => (
          <use key={a} href="#hn-petal" transform={`rotate(${a})`} fill="url(#hn-pink)" stroke="#d77a9a" strokeWidth="0.35" />
        ))}
        <circle r="1.7" fill="#d6457a" />
        {[18, 90, 162, 234, 306].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -1.4 V-4.2" stroke="#b0325f" strokeWidth="0.35" />
            <circle cy="-4.5" r="0.55" fill="#f6c34a" />
          </g>
        ))}
      </symbol>
      <symbol id="hn-bud" viewBox="-4 -6 8 12" overflow="visible">
        <ellipse rx="2" ry="3.2" fill="#f28fb1" stroke="#b8466e" strokeWidth="0.35" />
        <path d="M-1.6 2 Q0 4.6 1.6 2" fill="#6b3a2a" />
      </symbol>
      <symbol id="hn-fall" viewBox="-5 -9 10 10" overflow="visible">
        <use href="#hn-petal" fill="url(#hn-pink)" stroke="#d77a9a" strokeWidth="0.3" />
      </symbol>
    </>
  );
}

function Tree({ b, cls }: { b: Branch; cls: string }) {
  return (
    <Layer className={`hn-branch ${cls}`}>
      <path d={b.d} fill="#2c1a14" />
      <path d={b.d} fill="none" stroke="#6b4a3a" strokeWidth="0.35" opacity="0.7" />
      {b.buds.map(([x, y, a], i) => (
        <use key={`b${i}`} href="#hn-bud" x="-4" y="-6" width="8" height="12" transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(a)})`} />
      ))}
      {b.flowers.map(([x, y, s, a], i) => (
        <use key={i} href="#hn-flower" x="-10" y="-10" width="20" height="20" transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(a)}) scale(${f2(s)})`} />
      ))}
    </Layer>
  );
}

export function Hanami({ card, day }: P) {
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-hn">
      <Win x={0} y={0} w={220} h={307} className="hn-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Soleil de printemps, rose et dore */}
      <i className="hn-sun" />

      <div className="hn-depth hn-far">
        <Tree b={RIGHT} cls="hn-r" />
        <Tree b={LEFT} cls="hn-l" />
      </div>

      <div className="hn-depth hn-near">
        {NEAR.map(([x, y, s, a], i) => (
          <svg key={`n${i}`} className="hn-bokeh" viewBox="-5 -9 10 10" style={{ left: `${x}%`, top: `${y}%`, width: `${s}em`, rotate: `${a}deg`, "--d": `${-i * 2.3}s` } as CSSProperties} aria-hidden>
            <use href="#hn-fall" x="-5" y="-9" width="10" height="10" />
          </svg>
        ))}
        {FALL.map((p, i) => (
          <svg
            key={i}
            className={`hn-p hn-p${p.k}`}
            viewBox="-5 -9 10 10"
            style={{ left: `${f2(p.x)}%`, top: `${f2(p.y)}%`, width: `${f2(p.s)}em`, "--t": `${f2(p.t)}s`, "--d": `${f2(p.d)}s`, "--w": `${f2(p.w)}em` } as CSSProperties}
            aria-hidden
          >
            <use href="#hn-fall" x="-5" y="-9" width="10" height="10" />
          </svg>
        ))}
        {GUST.map((g, i) => (
          <svg key={`g${i}`} className="hn-g" viewBox="-5 -9 10 10" style={{ top: `${f2(g.y)}%`, width: `${f2(g.s)}em`, "--d": `${f2(g.d)}s`, "--h": `${f2(g.h)}em` } as CSSProperties} aria-hidden>
            <use href="#hn-fall" x="-5" y="-9" width="10" height="10" />
          </svg>
        ))}
      </div>

      {/* Ecrit au pinceau, signe du sceau */}
      <div className="hn-sign">
        <div className="hn-name" style={{ fontSize: fit(card.name, 2.3, 10, 1.25) }}>
          {card.name}
        </div>
        <div className="hn-foot">
          <span className="hn-anime fr-line">
            {card.anime || "—"} · jour {day}
          </span>
          <b className="hn-seal" title="Rang de favori AniList">
            {rank}
          </b>
        </div>
      </div>
    </div>
  );
}
