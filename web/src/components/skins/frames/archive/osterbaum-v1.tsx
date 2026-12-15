import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./osterbaum-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques ». Version 6 (2026-12-15) : la v5 faisait « un truc de
// cerisier plutot que Paques » (fleurs roses et blanches, petales qui tombent).
// Les fleurs deviennent forsythia jaune, chatons de saule et jeunes feuilles ;
// une prairie avec des oeufs caches (peints et en papier d'alu) occupe le bas ;
// plus de petales. Version 5 (2026-12-15), refaite de zero en directeur
// artistique : les versions 1 a 4 suivaient des idees des joueurs a la lettre
// (frise de pysanka, oeuf qui se casse, demi-oeuf qui porte le nom) et n'etaient
// qu'une bordure et quelques animations.
//
// Planche de tendance : printemps ; arbre de Paques (branches fleuries ou l'on
// suspend des oeufs peints) ; oeufs peints a la main (rayures, zigzags, pois) ;
// rubans ; fleurs de pommier blanches et roses ; forsythia jaune ; jeunes
// feuilles vert tendre ; petales qui tombent ; matin clair, soleil doux, reflets
// ronds ; chocolat ; lapin ; cloches ; poussins ; panier ; herbe.
// Retenu : l'arbre de Paques et la lumiere du matin. Laisses dans la planche :
// lapin, cloches, poussins, panier, herbe (objets dessines = clip-art, cf Plage).
//
// Idee : le perso, un matin de Paques, sous les branches fleuries de l'arbre ou
// pendent les oeufs peints. Construction (meme force que la Foret d'automne,
// acceptee) :
//   - la canopee : une branche calculee longe le haut et descend le flanc droit,
//     couverte de fleurs de pommier (deux plans), de forsythia et de jeunes
//     feuilles ; pas de cadre ;
//   - cinq oeufs peints suspendus a des rubans, sur les bords, jamais devant le
//     visage ; le rang est peint sur le plus grand ;
//   - la lumiere : halo du soleil en haut a gauche, en mode ecran ;
//   - premier plan flou : grappes de fleurs hors du point en bas ;
//   - le nom en bas a gauche, en italique blanc, dans une ombre douce.
// Animations, toutes tirees de l'idee :
//   - entree : les fleurs s'ouvrent une a une, les oeufs descendent au bout de
//     leur ruban et rebondissent ;
//   - boucle : chaque oeuf se balance a son rythme, des petales tombent en
//     tournoyant, les grappes bruissent ;
//   - survol : coup de vent, les oeufs se balancent plus fort, une volee de petales.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f2 = (n: number) => n.toFixed(2);

function cubic(p: Pt[], t: number): Pt {
  const m = 1 - t;
  const a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
}
/** Polygone d'une branche le long de points, largeur de w0 a w1, et son arete eclairee */
function tube(pts: Pt[], w0: number, w1: number) {
  const L: Pt[] = [];
  const R: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([p[0] - (dy / len) * w, p[1] + (dx / len) * w]);
    R.push([p[0] + (dy / len) * w, p[1] - (dx / len) * w]);
  });
  const ring = [...L, ...[...R].reverse()];
  return {
    body: `M${ring.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(" L")} Z`,
    rim: `M${R.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(" L")}`,
  };
}
const sample = (f: (t: number) => Pt, n: number) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/** Branches : la maitresse longe le haut, la seconde descend le flanc droit */
const MAIN: Pt[] = [[-10, 30], [50, 2], [140, 16], [232, -4]];
const SIDE: Pt[] = [[232, 18], [200, 40], [222, 96], [206, 150]];
const TWIGS: [Pt[], number][] = [
  [[[38, 10], [44, 26], [36, 40], [30, 52]], 1.6],
  [[[120, 12], [114, 24], [122, 34], [116, 44]], 1.3],
  [[[176, 8], [168, 22], [176, 30], [172, 42]], 1.4],
  [[[214, 70], [196, 82], [192, 98], [186, 108]], 1.4],
];

type Bloom = { x: number; y: number; a: number; s: number; k: "forsy" | "catkin" | "leaf"; d: number };

/** Toute la canopee, tiree une fois */
const CANOPY = (() => {
  const r = rng(4242);
  const main = tube(sample((t) => cubic(MAIN, t), 40), 6, 1.6);
  const side = tube(sample((t) => cubic(SIDE, t), 30), 4.4, 1.2);
  const twigs = TWIGS.map(([p, w]) => tube(sample((t) => cubic(p, t), 14), w, 0.5));
  const back: Bloom[] = [];
  const front: Bloom[] = [];
  const along = (curve: Pt[], n: number, spread: number, t0 = 0, t1 = 1) => {
    for (let i = 0; i < n; i++) {
      const t = t0 + (t1 - t0) * r();
      const [x, y] = cubic(curve, t);
      const kind = r();
      const b: Bloom = {
        x: x + (r() - 0.5) * spread,
        y: y + (r() - 0.4) * spread,
        a: r() * 360,
        s: 0.95 + r() * 0.6,
        k: kind < 0.55 ? "forsy" : kind < 0.75 ? "catkin" : "leaf",
        d: 0.15 + t * 0.9 + r() * 0.25,
      };
      (r() < 0.35 ? back : front).push(b);
    }
  };
  along(MAIN, 44, 24);
  along(SIDE, 22, 20);
  TWIGS.forEach(([p]) => along(p, 6, 12));
  front.sort((p, q) => p.s - q.s);
  return { main, side, twigs, back, front };
})();

/** Oeufs suspendus : attache, longueur du ruban, taille, motif, periode du balancement */
type Egg = { ax: number; ay: number; len: number; s: number; m: 0 | 1 | 2 | 3 | 4; t: number; d: number };
const EGGS: Egg[] = [
  { ax: 30, ay: 52, len: 46, s: 1.25, m: 0, t: 3.4, d: 0.9 },
  { ax: 76, ay: 8, len: 14, s: 0.95, m: 1, t: 2.8, d: 1.15 },
  { ax: 148, ay: 14, len: 12, s: 0.9, m: 2, t: 3.1, d: 1.3 },
  { ax: 199, ay: 128, len: 24, s: 1.6, m: 3, t: 3.9, d: 1.05 },
  { ax: 8, ay: 32, len: 104, s: 1.05, m: 4, t: 3.6, d: 1.45 },
  { ax: 106, ay: 10, len: 8, s: 0.8, m: 0, t: 2.6, d: 1.2 },
  { ax: 176, ay: 18, len: 22, s: 0.85, m: 1, t: 3.3, d: 1.35 },
  { ax: 48, ay: 18, len: 30, s: 0.8, m: 2, t: 3, d: 1.0 },
];

/** Contour d'oeuf (plus etroit en haut), centre en 0, demi-hauteur 13, demi-largeur 10 */
const EGG_D = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const x = 10 * Math.sin(t) * (1 - 0.16 * Math.cos(t));
    const y = -13 * Math.cos(t);
    pts.push(`${f2(x)} ${f2(y)}`);
  }
  return `M${pts.join(" L")} Z`;
})();
const zig = (y: number, h: number, n: number) => {
  let d = `M-12 ${y}`;
  for (let i = 0; i < n; i++) d += ` L${f2(-12 + (24 * (i + 0.5)) / n)} ${y - h} L${f2(-12 + (24 * (i + 1)) / n)} ${y}`;
  return d;
};
/** Motifs peints : fond, puis decor ; palette de printemps (rose, jaune, bleu ciel, blanc) */
const EGG_PAINT: { base: [string, string]; deco: ReactElement }[] = [
  {
    base: ["#ffd1e0", "#f07aa4"],
    deco: (
      <>
        <path d={zig(1, 4, 6)} fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        <path d={zig(7, 4, 6)} fill="none" stroke="#ffd84a" strokeWidth="1.4" strokeLinejoin="round" />
        {[-6, 0, 6].map((x) => (
          <circle key={x} cx={x} cy={-7} r="1.3" fill="#fff" />
        ))}
      </>
    ),
  },
  {
    base: ["#d4ecff", "#6fb2ee"],
    deco: (
      <>
        <rect x="-12" y="-4" width="24" height="2.2" fill="#fff" />
        <rect x="-12" y="2.2" width="24" height="2.2" fill="#fff" />
        {[-7, -3.5, 0, 3.5, 7].map((x) => (
          <circle key={x} cx={x} cy={-0.9} r="0.9" fill="#f07aa4" />
        ))}
      </>
    ),
  },
  {
    base: ["#fff3b0", "#f2c230"],
    deco: (
      <>
        {[-10, -4, 2, 8].map((x) => (
          <path key={x} d={`M${x} -14 L${x + 4} -14 L${x - 6} 14 L${x - 10} 14 Z`} fill="#f9a0bf" opacity="0.9" />
        ))}
      </>
    ),
  },
  {
    base: ["#ffffff", "#e8e2f4"],
    deco: (
      <>
        <path d={`${zig(-5, 3.4, 7)} L12 -14 L-12 -14 Z`} fill="#6fb2ee" />
        <path d={`${zig(5, -3.4, 7)} L12 14 L-12 14 Z`} fill="#6fb2ee" />
        <rect x="-12" y="-1.6" width="24" height="3.2" fill="#f07aa4" opacity="0.9" />
      </>
    ),
  },
  {
    base: ["#e6f8d2", "#8fd06a"],
    deco: (
      <>
        {[
          [-4, -6],
          [4, -2],
          [-3, 4],
          [5, 8],
          [-6, 9],
        ].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-1.3" rx="0.9" ry="1.3" fill="#fff" transform={`rotate(${a})`} />
            ))}
            <circle r="0.7" fill="#ffd84a" />
          </g>
        ))}
      </>
    ),
  },
];

/** Prairie du bas : brins d'herbe (base, pointe, largeur, teinte), en deux plans */
type Blade = { d: string; c: number; t: number; dl: number };
const GRASS = (() => {
  const r = rng(91);
  const make = (n: number, top: number, h: number): Blade[] =>
    Array.from({ length: n }, () => {
      const x = -6 + r() * 232;
      // plus haute sur les cotes, basse au centre sous le visage
      const side = Math.abs(x - 110) / 110;
      const hh = h * (0.45 + 0.75 * side) * (0.7 + r() * 0.5);
      const lean = (r() - 0.5) * 18;
      const w = 2.2 + r() * 2.2;
      const by = top + r() * 10;
      return {
        d: `M${f2(x - w / 2)} ${f2(by)} Q${f2(x + lean * 0.3)} ${f2(by - hh * 0.6)} ${f2(x + lean)} ${f2(by - hh)} Q${f2(x + lean * 0.3 + w * 0.3)} ${f2(by - hh * 0.55)} ${f2(x + w / 2)} ${f2(by)} Z`,
        c: Math.floor(r() * 3),
        t: 3.5 + r() * 2.5,
        dl: -r() * 5,
      };
    });
  return { back: make(70, 300, 50), front: make(52, 312, 40) };
})();
/** Oeufs caches dans l'herbe, en bas a droite (loin du nom) : x, y, taille, rotation, motif ou papier d'alu */
const NEST: { x: number; y: number; s: number; a: number; m: number | "gold" | "blue" }[] = [
  { x: 186, y: 284, s: 1.25, a: -14, m: 1 },
  { x: 208, y: 276, s: 1.05, a: 18, m: "gold" },
  { x: 200, y: 300, s: 1.1, a: 70, m: 2 },
  { x: 172, y: 302, s: 0.95, a: -60, m: "blue" },
];

const bloomUse = (b: Bloom, key: string | number) => (
  <use key={key} href={`#ap-${b.k}`} x="-8" y="-8" width="16" height="16" transform={`translate(${f2(b.x)} ${f2(b.y)}) rotate(${f2(b.a)}) scale(${f2(b.s)})`} />
);

export function OsterbaumDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ap-g-catkin" cx="0.4" cy="0.35" r="0.7">
        <Stops s={[[0, "#ffffff"], [0.45, "#e9e6e2"], [0.85, "#b9b2aa"], [1, "#8e857c"]]} />
      </radialGradient>
      <linearGradient id="ap-foil-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff6c0"], [0.2, "#f2c33a"], [0.38, "#fff0a0"], [0.55, "#c88a10"], [0.72, "#f6d264"], [1, "#8a5a06"]]} />
      </linearGradient>
      <linearGradient id="ap-foil-blue" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#e6f4ff"], [0.2, "#4aa0ee"], [0.38, "#bfe2ff"], [0.55, "#1e62b8"], [0.72, "#7ec0f6"], [1, "#0e3a78"]]} />
      </linearGradient>
      {[
        ["#2f7a1c", "#7cc444"],
        ["#3e8f22", "#9ad858"],
        ["#25661a", "#66b23a"],
      ].map(([a, b], i) => (
        <linearGradient key={i} id={`ap-grass-${i}`} gradientUnits="userSpaceOnUse" x1="0" y1="312" x2="0" y2="250">
          <Stops s={[[0, a], [1, b]]} />
        </linearGradient>
      ))}
      <linearGradient id="ap-g-forsy" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#e8a400"], [0.5, "#ffd23a"], [1, "#fff2a0"]]} />
      </linearGradient>
      <linearGradient id="ap-g-leaf" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#4c9a2a"], [0.6, "#8fd04a"], [1, "#c8f08a"]]} />
      </linearGradient>
      <linearGradient id="ap-bark" x1="0" y1="0" x2="0.1" y2="1">
        <Stops s={[[0, "#8a5a3a"], [0.35, "#5e3a22"], [1, "#2e1a0e"]]} />
      </linearGradient>
      <radialGradient id="ap-halo" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,250,225,0.95)"], [0.25, "rgba(255,236,200,0.55)"], [0.6, "rgba(255,214,230,0.18)"], [1, "rgba(255,214,230,0)"]]} />
      </radialGradient>
      {/* Chaton de saule : bourgeon gris argente, duveteux */}
      <symbol id="ap-catkin" viewBox="-8 -8 16 16" overflow="visible">
        <path d="M0 6 L0 3" stroke="#6a4a2a" strokeWidth="0.8" />
        <ellipse cx="0" cy="-1" rx="2.6" ry="4.4" fill="url(#ap-g-catkin)" />
        <ellipse cx="-0.8" cy="-2.4" rx="0.8" ry="1.6" fill="#fff" opacity="0.7" />
      </symbol>
      <symbol id="ap-forsy" viewBox="-8 -8 16 16" overflow="visible">
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M0 0 C-2.6 -2 -2.4 -6.4 0 -7.2 C2.4 -6.4 2.6 -2 0 0 Z" fill="url(#ap-g-forsy)" stroke="#c88600" strokeWidth="0.25" transform={`rotate(${a + 20})`} />
        ))}
        <circle r="0.8" fill="#c88600" />
      </symbol>
      <symbol id="ap-leaf" viewBox="-8 -8 16 16" overflow="visible">
        <path d="M0 6 C-3.4 2 -3 -4 0 -7 C3 -4 3.4 2 0 6 Z" fill="url(#ap-g-leaf)" stroke="#3a7a1e" strokeWidth="0.3" />
        <path d="M0 5.5 V-6" stroke="#e8ffc0" strokeWidth="0.3" opacity="0.6" />
      </symbol>
      <clipPath id="ap-egg-clip">
        <path d={EGG_D} />
      </clipPath>
      {EGG_PAINT.map((e, i) => (
        <radialGradient key={i} id={`ap-egg-${i}`} cx="0.36" cy="0.32" r="0.8">
          <Stops s={[[0, "#ffffff"], [0.25, e.base[0]], [0.85, e.base[1]], [1, e.base[1]]]} />
        </radialGradient>
      ))}
      <radialGradient id="ap-egg-shade" cx="0.36" cy="0.3" r="0.85">
        <Stops s={[[0, "rgba(255,255,255,0.55)"], [0.3, "rgba(255,255,255,0)"], [0.75, "rgba(60,30,60,0)"], [1, "rgba(60,30,60,0.32)"]]} />
      </radialGradient>
    </>
  );
}

function PaintedEgg({ e, i, rank }: { e: Egg; i: number; rank?: string }) {
  const p = EGG_PAINT[e.m];
  return (
    <g transform={`translate(${e.ax} ${e.ay})`}>
      <g className="ap-swing" style={{ "--t": `${e.t}s`, "--d": `${e.d}s` } as CSSProperties}>
        <g className="ap-drop" style={{ "--d": `${e.d}s`, "--len": `${e.len}px` } as CSSProperties}>
          <path d={`M0 0 V${e.len}`} stroke="#f07aa4" strokeWidth="0.9" />
          <g transform={`translate(0 ${e.len + 12 * e.s}) scale(${e.s})`}>
            {/* noeud du ruban */}
            <path d="M0 -13 C-5 -18 -8 -15 -6 -12.5 C-4 -11 -2 -12 0 -13 Z M0 -13 C5 -18 8 -15 6 -12.5 C4 -11 2 -12 0 -13 Z" fill="#f07aa4" />
            <path d={EGG_D} fill="#3a1e30" opacity="0.18" transform="translate(1.2 1.6)" />
            <path d={EGG_D} fill={`url(#ap-egg-${i})`} />
            <g clipPath="url(#ap-egg-clip)">{p.deco}</g>
            <path d={EGG_D} fill="url(#ap-egg-shade)" />
            <ellipse cx="-3.6" cy="-6" rx="1.6" ry="3.4" fill="#fff" opacity="0.7" transform="rotate(18 -3.6 -6)" />
            {rank && (
              <text y="1.4" textAnchor="middle" fontFamily="Sora" fontWeight="800" fontSize={rank.length > 4 ? 4.6 : 5.8} fill="#fff" stroke="#e8508a" strokeWidth="0.9" paintOrder="stroke">
                {rank}
              </text>
            )}
          </g>
        </g>
      </g>
    </g>
  );
}

export function Osterbaum({ card, day }: P) {
  const { main, side, twigs, back, front } = CANOPY;
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-ap">
      <Win x={0} y={0} w={220} h={307} className="ap-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Matin de printemps : fraicheur rosee en haut, ombre douce sous le nom */}
      <i className="ap-morning" />
      <i className="ap-shade" />
      <Layer className="ap-light">
        <circle cx="26" cy="22" r="92" fill="url(#ap-halo)" />
      </Layer>
      {/* La canopee : fleurs du fond, branches, fleurs de devant, oeufs */}
      <Layer className="ap-canopy">
        <g className="ap-back">{back.map((b, i) => bloomUse(b, i))}</g>
        {twigs.map((tw, i) => (
          <path key={i} d={tw.body} fill="url(#ap-bark)" />
        ))}
        <path d={side.body} fill="url(#ap-bark)" />
        <path d={side.rim} fill="none" stroke="#e8c8a8" strokeWidth="0.45" opacity="0.7" />
        <path d={main.body} fill="url(#ap-bark)" />
        <path d={main.rim} fill="none" stroke="#f0d6b8" strokeWidth="0.5" opacity="0.75" />
        <g className="ap-rustle">
          {front.map((b, i) => (
            <g key={i} className="ap-bloom" style={{ "--d": `${b.d.toFixed(2)}s` } as CSSProperties}>
              {bloomUse(b, i)}
            </g>
          ))}
        </g>
        {EGGS.map((e, i) => (
          <PaintedEgg key={i} e={e} i={e.m} rank={i === 3 ? rank : undefined} />
        ))}
      </Layer>
      {/* Prairie : herbe du fond, oeufs caches, herbe de devant */}
      <Layer className="ap-meadow">
        {GRASS.back.map((b, i) => (
          <path key={i} className="ap-blade" d={b.d} fill={`url(#ap-grass-${b.c})`} style={{ "--t": `${b.t.toFixed(1)}s`, "--d": `${b.dl.toFixed(1)}s` } as CSSProperties} />
        ))}
        {NEST.map((e, i) => (
          <g key={i} className="ap-hid" style={{ "--d": `${(1.6 + i * 0.15).toFixed(2)}s` } as CSSProperties}>
            <g transform={`translate(${e.x} ${e.y}) rotate(${e.a}) scale(${e.s})`}>
              <path d={EGG_D} fill="#1e3a10" opacity="0.3" transform="translate(1.5 2)" />
              {typeof e.m === "number" ? (
                <>
                  <path d={EGG_D} fill={`url(#ap-egg-${e.m})`} />
                  <g clipPath="url(#ap-egg-clip)">{EGG_PAINT[e.m].deco}</g>
                </>
              ) : (
                <>
                  <path d={EGG_D} fill={`url(#ap-foil-${e.m})`} />
                  {/* plis du papier d'alu */}
                  <path d="M-8 -6 L-3 -2 L-6 3 M2 -10 L4 -4 L0 1 L5 6 M-4 8 L1 5 L6 10" fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.55" />
                  <path d="M-7 -5 L-2 -1 M3 -9 L5 -3 M0 2 L5 7" fill="none" stroke="#000" strokeWidth="0.4" opacity="0.2" />
                </>
              )}
              <path d={EGG_D} fill="url(#ap-egg-shade)" />
              <ellipse cx="-3.6" cy="-6" rx="1.6" ry="3.4" fill="#fff" opacity="0.6" transform="rotate(18 -3.6 -6)" />
            </g>
          </g>
        ))}
        {GRASS.front.map((b, i) => (
          <path key={i} className="ap-blade" d={b.d} fill={`url(#ap-grass-${b.c})`} style={{ "--t": `${b.t.toFixed(1)}s`, "--d": `${b.dl.toFixed(1)}s` } as CSSProperties} />
        ))}
      </Layer>
      {/* Premier plan flou : grappes de fleurs hors du point */}
      <Layer className="ap-front">
        {bloomUse({ x: 4, y: 128, a: 20, s: 3, k: "forsy", d: 0 }, "a")}
        {bloomUse({ x: 222, y: 200, a: 70, s: 2.6, k: "catkin", d: 0 }, "b")}
      </Layer>
      <div className="ap-txt">
        <div className="ap-name fr-line" style={{ fontSize: fit(card.name, 1.9, 12, 1) }}>
          {card.name}
        </div>
        <div className="ap-anime fr-line">
          {card.anime || "—"} · jour {day}
        </div>
      </div>
    </div>
  );
}
