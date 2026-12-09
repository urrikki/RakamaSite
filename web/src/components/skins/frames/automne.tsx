import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, rrect } from "./kit";
import "./automne.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Foret d'automne » (id thanksgiving), version 7 du 2026-12-09.
// Theme visuel : un apres-midi dore, vu sous les branches. Le soleil bas
// passe a travers les feuilles, qui s'allument comme du verre ambre.
// Elements qui vont ensemble :
//   - la lumiere : etalonnage chaud, soleil en haut a droite, rais qui
//     descendent en diagonale, poussieres dorees dans les rais ;
//   - la canopee : une branche calculee qui longe le haut et le flanc
//     gauche, ses rameaux et une quarantaine de feuilles en contre-jour
//     (erable, chene, hetre ; or, orange, rouge) sur deux plans ;
//   - le sol : un tas de feuilles tombees en bas a droite, a l'ombre.
// Animation qui suit le theme : les rameaux bruissent, des feuilles se
// detachent et tombent en tournoyant, les rais respirent.
// Textes : le rang est ecrit sur le disque du soleil, le nom et l'anime
// en bas a gauche, dans l'ombre du sous-bois.
// L'image couvre toute la carte ; le fond du .sk (bokeh dore) apparait si
// le joueur la reduit. Anciennes versions : frames/archive/ et git.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f2 = (n: number) => n.toFixed(2);
const rad = (deg: number) => (deg * Math.PI) / 180;

// ── Formes de feuilles : tige en (0, 10), pointe vers (0, -10) ──

/** Feuille d'erable a 5 lobes */
const MAPLE = (() => {
  const P: Pt[] = [
    [-150, 2.4], [-122, 5.4], [-106, 6.8], [-93, 4.8], [-79, 3.8], [-64, 7.6], [-52, 9.2], [-40, 6.8], [-27, 4.6],
    [-13, 7.8], [0, 10.2], [13, 7.8], [27, 4.6], [40, 6.8], [52, 9.2], [64, 7.6], [79, 3.8], [93, 4.8], [106, 6.8],
    [122, 5.4], [150, 2.4],
  ];
  const pts = P.map(([a, r]) => `${f2(r * Math.sin(rad(a)))} ${f2(-r * Math.cos(rad(a)))}`);
  return `M${pts.join(" L")} L0.5 3.4 L0.7 10 L-0.7 10 L-0.5 3.4 Z`;
})();

/** Feuille allongee de la pointe (u = 0) a la base (u = 1), contour donne par halfW(u) */
function blade(halfW: (u: number) => number, top = -10, bottom = 6): string {
  const n = 36;
  const right: string[] = [];
  const left: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const y = top + (bottom - top) * u;
    const w = halfW(u);
    right.push(`${f2(w)} ${f2(y)}`);
    left.unshift(`${f2(-w)} ${f2(y)}`);
  }
  return `M${right.join(" L")} L0.5 ${bottom} L0.6 10 L-0.6 10 L-0.5 ${bottom} L${left.join(" L")} Z`;
}
/** Chene : enveloppe ovale, 4 lobes arrondis de chaque cote */
const OAK = blade((u) => Math.pow(Math.sin(Math.PI * u), 0.75) * 5.6 * (0.62 + 0.38 * Math.abs(Math.cos(u * Math.PI * 4.5))));
/** Hetre : ovale pointu, bord finement dente */
const BEECH = blade((u) => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.9) * 4.6 * (1 + 0.06 * Math.sin(u * Math.PI * 22)));

const VEIN_MAPLE =
  "M0 9.6 V-9.4 M0 1.6 L7.6 -5.8 M0 1.6 L-7.6 -5.8 M0 2.6 L6.4 4.4 M0 2.6 L-6.4 4.4" +
  " M0 -4 L2.2 -6.4 M0 -4 L-2.2 -6.4 M3.6 -1.8 L4.4 -4.4 M-3.6 -1.8 L-4.4 -4.4";
const VEIN_LONG = (() => {
  let d = "M0 9.6 V-9.2";
  for (const y of [-6, -3, 0, 3]) d += ` M0 ${y + 2} L3.6 ${y - 0.6} M0 ${y + 2} L-3.6 ${y - 0.6}`;
  return d;
})();

const SHAPES = { maple: [MAPLE, VEIN_MAPLE], oak: [OAK, VEIN_LONG], beech: [BEECH, VEIN_LONG] } as const;
type Shape = keyof typeof SHAPES;

/** Feuilles en contre-jour : centre presque blanc, bord sature puis sombre */
const TINTS = {
  gold: [[0, "#fff4c2"], [0.32, "#ffd65a"], [0.72, "#eea21c"], [1, "#9a5806"]],
  orange: [[0, "#ffe0a8"], [0.32, "#ffa646"], [0.72, "#e8601c"], [1, "#8c2c08"]],
  red: [[0, "#ffc49a"], [0.32, "#f87046"], [0.72, "#cc3218"], [1, "#6c1206"]],
  dry: [[0, "#e6b278"], [0.36, "#bc7636"], [0.76, "#844218"], [1, "#4a1e08"]],
  shade: [[0, "#a04a18"], [0.4, "#72280a"], [0.8, "#4a1604"], [1, "#260a02"]],
} as const;
type Tint = keyof typeof TINTS;
const EDGE: Record<Tint, string> = { gold: "#7a4204", orange: "#6e2006", red: "#560c04", dry: "#3a1606", shade: "#1e0802" };

// ── Branches : courbes calculees, epaisseur qui s'affine ──

function cubic(p: Pt[], t: number): Pt {
  const m = 1 - t;
  const a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
}
function quad(p: Pt[], t: number): Pt {
  const m = 1 - t;
  return [m * m * p[0][0] + 2 * m * t * p[1][0] + t * t * p[2][0], m * m * p[0][1] + 2 * m * t * p[1][1] + t * t * p[2][1]];
}
/** Polygone d'une branche le long de points, largeur de w0 a w1 ; renvoie aussi l'arete eclairee */
function tube(pts: Pt[], w0: number, w1: number): { body: string; rim: string } {
  const L: Pt[] = [];
  const R: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([p[0] + nx * w, p[1] + ny * w]);
    R.push([p[0] - nx * w, p[1] - ny * w]);
  });
  const ring = [...L, ...R.reverse()];
  const body = `M${ring.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(" L")} Z`;
  // L'arete du haut (cote soleil) : celle des deux dont y moyen est le plus petit
  const top = L.reduce((s, p) => s + p[1], 0) < R.reduce((s, p) => s + p[1], 0) ? L : R.reverse();
  const rim = `M${top.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(" L")}`;
  return { body, rim };
}
const sample = (f: (t: number) => Pt, n: number) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

type Leaf = { x: number; y: number; a: number; s: number; shape: Shape; tint: Tint };
type Twig = { body: string; rim: string };
type Cluster = { ox: number; oy: number; t: number; d: number; back: Leaf[]; front: Leaf[] };

const MAIN: Pt[] = [[-8, 70], [20, 28], [80, 6], [232, 2]];

/** Toute la canopee, tiree une fois (meme composition sur chaque carte) */
const CANOPY = (() => {
  const r = rng(1109);
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const shapes: Shape[] = ["maple", "maple", "oak", "beech"];

  const main = tube(sample((t) => cubic(MAIN, t), 40), 7, 1.8);
  // Rameaux visibles entre les feuilles : [t sur la branche, angle, longueur, courbure]
  const SPEC: [number, number, number, number][] = [
    [0.08, 82, 92, 8],
    [0.2, 58, 34, 20],
    [0.36, 86, 24, 10],
    [0.56, 98, 12, 6],
    [0.95, 98, 34, -8],
  ];
  const twigs: Twig[] = SPEC.map(([t, a, len, bend]) => {
    const base = cubic(MAIN, t);
    const ctrl: Pt = [base[0] + Math.cos(rad(a)) * len * 0.5, base[1] + Math.sin(rad(a)) * len * 0.5];
    const end: Pt = [base[0] + Math.cos(rad(a + bend)) * len, base[1] + Math.sin(rad(a + bend)) * len];
    return tube(sample((u) => quad([base, ctrl, end], u), 16), len > 40 ? 3 : 2, 0.7);
  });

  // Masses de feuillage : centre, rayons, nombre, taille, direction des feuilles, teintes
  type Spec = [number, number, number, number, number, number, number, readonly Tint[]];
  const WARM = ["red", "orange", "red", "orange", "gold"] as const;
  const MID = ["orange", "gold", "orange", "red"] as const;
  const LIT = ["gold", "gold", "orange"] as const;
  const MASSES: Spec[] = [
    [12, 16, 42, 30, 30, 1.75, 70, WARM],
    [6, 72, 16, 30, 16, 1.55, 40, WARM],
    [2, 126, 12, 26, 10, 1.35, 30, MID],
    [0, 172, 8, 14, 4, 1.1, 40, MID],
    [74, 4, 30, 9, 14, 1.35, 95, MID],
    [128, 2, 26, 7, 10, 1.2, 95, LIT],
    [178, -3, 18, 5, 6, 1.1, 90, LIT],
    [214, 18, 12, 24, 10, 1.4, 120, LIT],
  ];
  const clusters: Cluster[] = MASSES.map(([cx, cy, rx, ry, n, s, dir, tints]) => {
    const back: Leaf[] = [];
    const front: Leaf[] = [];
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2;
      const k = Math.sqrt(r());
      const x = cx + Math.cos(a) * rx * k;
      const y = cy + Math.sin(a) * ry * k;
      const deep = r() < 0.38;
      const l: Leaf = {
        x, y,
        a: dir + (r() - 0.5) * 150,
        s: s * (0.7 + r() * 0.55) * (deep ? 1.1 : 1),
        shape: pick(shapes),
        tint: deep ? pick(["shade", "dry", "shade"] as const) : pick(tints),
      };
      (deep ? back : front).push(l);
    }
    front.sort((p, q) => p.s - q.s);
    return { ox: cx, oy: Math.min(cy, 0), t: 4.5 + r() * 3, d: -r() * 6, back, front };
  });

  // Tas de feuilles tombees en bas a droite (vues a plat, a l'ombre)
  const pile: Leaf[] = [];
  for (let i = 0; i < 26; i++) {
    const x = 138 + r() * 92;
    const top = 308 - Math.sin(Math.min(1, Math.max(0, (x - 132) / 84)) * Math.PI * 0.55) * 34;
    const y = top + r() * (312 - top);
    const lit = y < top + 9;
    pile.push({ x, y, a: r() * 360, s: 1.15 + r() * 0.5, shape: pick(shapes), tint: lit ? pick(["gold", "orange", "red"] as const) : pick(["dry", "shade", "red"] as const) });
  }
  // Quelques feuilles eparses le long du bas, sous le nom
  for (let i = 0; i < 7; i++) pile.push({ x: 4 + i * 20 + r() * 10, y: 304 + r() * 6, a: r() * 360, s: 0.8 + r() * 0.3, shape: pick(shapes), tint: pick(["dry", "shade"] as const) });
  pile.sort((p, q) => p.y - q.y);

  return { main, twigs, clusters, pile };
})();

/** Feuilles qui tombent : depart, balancement, duree, retard, forme, teinte */
const FALL: { x: number; y: number; sx: number; t: number; d: number; shape: Shape; tint: Tint }[] = [
  { x: 14, y: 70, sx: 12, t: 11, d: 0, shape: "maple", tint: "orange" },
  { x: 30, y: 120, sx: -10, t: 13, d: -6, shape: "oak", tint: "red" },
  { x: 202, y: 60, sx: -12, t: 12, d: -3, shape: "maple", tint: "gold" },
  { x: 188, y: 110, sx: 10, t: 14, d: -9, shape: "beech", tint: "gold" },
  { x: 8, y: 150, sx: 14, t: 10, d: -4.5, shape: "beech", tint: "orange" },
  { x: 210, y: 140, sx: -8, t: 12.5, d: -11, shape: "oak", tint: "orange" },
];
/** Poussieres dorees qui flottent dans les rais */
const MOTES: [number, number, number][] = [
  [150, 92, 1.1], [172, 128, 0.8], [132, 150, 1.3], [190, 176, 0.9], [118, 196, 0.7],
  [160, 214, 1.2], [200, 98, 0.8], [146, 238, 0.9], [96, 226, 1], [182, 232, 0.7],
];

const SUN: Pt = [184, 40];
/** Rais : quadrilateres qui partent du soleil vers le bas a gauche */
const SHAFTS = [[-6, 13], [8, 8], [19, 16], [34, 9], [46, 6]].map(([off, w]) => {
  const a = rad(124 + off * 0.55);
  const L = 330;
  const n: Pt = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
  const s0: Pt = [SUN[0] + n[0] * 3, SUN[1] + n[1] * 3];
  const e: Pt = [SUN[0] + Math.cos(a) * L, SUN[1] + Math.sin(a) * L];
  return `M${f2(SUN[0])} ${f2(SUN[1])} L${f2(s0[0])} ${f2(s0[1])} L${f2(e[0] + n[0] * w * 2.2)} ${f2(e[1] + n[1] * w * 2.2)} L${f2(e[0] - n[0] * w)} ${f2(e[1] - n[1] * w)} Z`;
});

/** Etoile de rayons fins autour du soleil, longueurs alternees */
const RAYS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const L = i % 2 ? 30 : i % 3 ? 44 : 58;
  const w = rad(i % 2 ? 2.2 : 3);
  const p = (ang: number, d: number) => `${f2(SUN[0] + Math.cos(ang) * d)} ${f2(SUN[1] + Math.sin(ang) * d)}`;
  return `M${p(a - w, 16)} L${p(a, L)} L${p(a + w, 16)} Z`;
}).join(" ");
/** Reflets ronds d'objectif : x, y, rayon */
const BOKEH: [number, number, number][] = [[152, 72, 5], [134, 94, 3], [120, 112, 2]];

const leafUse = (l: Leaf, key: number | string) => (
  <use
    key={key}
    href={`#ta-${l.shape}-${l.tint}`}
    x="-12"
    y="-12"
    width="24"
    height="24"
    transform={`translate(${f2(l.x)} ${f2(l.y)}) rotate(${f2(l.a + 90)}) scale(${f2(l.s)}) translate(0 -10)`}
  />
);

export function AutomneDefs(): ReactElement {
  return (
    <>
      {(Object.keys(TINTS) as Tint[]).map((t) => (
        <radialGradient key={t} id={`ta-g-${t}`} cx="0.5" cy="0.42" r="0.62">
          <Stops s={TINTS[t].map(([o, c]) => [o, c])} />
        </radialGradient>
      ))}
      {(Object.keys(SHAPES) as Shape[]).flatMap((sh) =>
        (Object.keys(TINTS) as Tint[]).map((t) => (
          <symbol key={`${sh}-${t}`} id={`ta-${sh}-${t}`} viewBox="-12 -12 24 24" overflow="visible">
            <path d={SHAPES[sh][0]} fill={`url(#ta-g-${t})`} stroke={EDGE[t]} strokeWidth="0.35" strokeLinejoin="round" />
            <path d={SHAPES[sh][1]} fill="none" stroke={EDGE[t]} strokeWidth="0.32" strokeLinecap="round" opacity="0.7" />
            <path d={SHAPES[sh][1]} fill="none" stroke="#fff6d8" strokeWidth="0.16" strokeLinecap="round" opacity="0.35" transform="translate(-0.25 -0.2)" />
          </symbol>
        )),
      )}
      {/* Ecorce : brun chaud en haut (contre-jour), presque noir en bas */}
      <linearGradient id="ta-bark" x1="0" y1="0" x2="0.15" y2="1">
        <Stops s={[[0, "#6e3c16"], [0.25, "#4a240c"], [0.6, "#2c1406"], [1, "#160802"]]} />
      </linearGradient>
      {/* Disque du soleil et halos */}
      <radialGradient id="ta-sun" cx="0.45" cy="0.42" r="0.6">
        <Stops s={[[0, "#fffdf0"], [0.45, "#fff0b8"], [0.8, "#ffd772"], [1, "#f6b23c"]]} />
      </radialGradient>
      <radialGradient id="ta-halo" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,236,170,0.95)"], [0.2, "rgba(255,214,120,0.6)"], [0.5, "rgba(255,180,80,0.22)"], [1, "rgba(255,160,60,0)"]]} />
      </radialGradient>
      <linearGradient id="ta-shaft" gradientUnits="userSpaceOnUse" x1="184" y1="40" x2="10" y2="300">
        <Stops s={[[0, "rgba(255,236,170,0.85)"], [0.3, "rgba(255,210,120,0.42)"], [0.7, "rgba(255,190,100,0.14)"], [1, "rgba(255,190,100,0)"]]} />
      </linearGradient>
      <radialGradient id="ta-ray" gradientUnits="userSpaceOnUse" cx="184" cy="40" r="58">
        <Stops s={[[0.25, "rgba(255,244,200,0.9)"], [0.6, "rgba(255,220,140,0.35)"], [1, "rgba(255,200,110,0)"]]} />
      </radialGradient>
      <radialGradient id="ta-bokeh" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,214,140,0.14)"], [0.78, "rgba(255,206,128,0.22)"], [0.92, "rgba(255,226,170,0.42)"], [1, "rgba(255,220,160,0)"]]} />
      </radialGradient>
      <radialGradient id="ta-pileshade" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(20,8,2,0.75)"], [1, "rgba(20,8,2,0)"]]} />
      </radialGradient>
    </>
  );
}

export function Automne({ card }: P) {
  const { main, twigs, clusters, pile } = CANOPY;
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-ta">
      <Win x={0} y={0} w={220} h={307} className="ta-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Etalonnage : or chaud, puis ombre du sous-bois sur les bords et en bas */}
      <i className="ta-warm" />
      <i className="ta-shade" />

      {/* Lumiere : halo du soleil, rais, en mode ecran */}
      <Layer className="ta-light">
        <g className="ta-shafts">
          {SHAFTS.map((d, i) => (
            <path key={i} d={d} fill="url(#ta-shaft)" />
          ))}
        </g>
        <circle className="ta-halo" cx={SUN[0]} cy={SUN[1]} r="78" fill="url(#ta-halo)" />
        <path className="ta-rays" d={RAYS} fill="url(#ta-ray)" />
        {/* Reflets d'objectif dans l'axe du soleil, hors du visage */}
        {BOKEH.map(([x, y, rr], i) => (
          <circle key={i} cx={x} cy={y} r={rr} fill="url(#ta-bokeh)" />
        ))}
        {/* Ciel dore derriere le feuillage : les feuilles se detachent en contre-jour */}
        <ellipse cx="30" cy="20" rx="80" ry="62" fill="url(#ta-halo)" opacity="0.55" />
        <ellipse cx="110" cy="0" rx="90" ry="26" fill="url(#ta-halo)" opacity="0.45" />
      </Layer>

      {/* Canopee : soleil, feuilles d'arriere-plan, branches, feuilles de devant */}
      <Layer className="ta-canopy">
        <path d={rrect(4.5, 4.5, 211, 298, 9)} fill="none" stroke="#2a1204" strokeWidth="1.6" opacity="0.7" />
        <path d={rrect(4.5, 4.5, 211, 298, 9)} fill="none" stroke="#f2c470" strokeWidth="0.6" opacity="0.85" />
        <circle cx={SUN[0]} cy={SUN[1]} r="19" fill="url(#ta-sun)" />
        <circle cx={SUN[0]} cy={SUN[1]} r="15.5" fill="none" stroke="#e8a030" strokeWidth="0.5" opacity="0.6" />
        {/* Feuilles du fond, a l'ombre, qui donnent la masse */}
        <g className="ta-back">{clusters.flatMap((c, k) => c.back.map((l, i) => leafUse(l, `${k}-${i}`)))}</g>
        {twigs.map((tw, k) => (
          <g key={k}>
            <path d={tw.body} fill="url(#ta-bark)" />
            <path d={tw.rim} fill="none" stroke="#ffcf7c" strokeWidth="0.35" opacity="0.6" />
          </g>
        ))}
        <path d={main.body} fill="url(#ta-bark)" />
        <path d={main.rim} fill="none" stroke="#ffd690" strokeWidth="0.5" opacity="0.75" />
        {/* Feuilles eclairees, chaque masse bruisse autour de son attache */}
        {clusters.map((c, k) => (
          <g
            key={k}
            className="ta-rustle"
            style={{ "--t": `${c.t.toFixed(1)}s`, "--d": `${c.d.toFixed(1)}s`, transformOrigin: `${f2(c.ox)}px ${f2(c.oy)}px` } as CSSProperties}
          >
            {c.front.map((l, i) => leafUse(l, i))}
          </g>
        ))}

        {/* Sol : ombre portee puis tas de feuilles */}
        <ellipse cx="196" cy="306" rx="46" ry="16" fill="url(#ta-pileshade)" />
        <g className="ta-pile">
          {pile.map((l, i) => (
            <use
              key={i}
              href={`#ta-${l.shape}-${l.tint}`}
              x="-12"
              y="-12"
              width="24"
              height="24"
              transform={`translate(${f2(l.x)} ${f2(l.y)}) scale(1 0.58) rotate(${f2(l.a)}) scale(${f2(l.s)})`}
            />
          ))}
        </g>
      </Layer>

      {/* Feuilles qui tombent et poussieres */}
      <Layer className="ta-air">
        {FALL.map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y})`}>
            <g className="ta-fall" style={{ "--t": `${f.t}s`, "--d": `${f.d}s`, "--sx": `${f.sx}px` } as CSSProperties}>
              <g className="ta-tumble" style={{ "--t": `${(f.t / 3.2).toFixed(2)}s` } as CSSProperties}>
                <use href={`#ta-${f.shape}-${f.tint}`} x="-12" y="-12" width="24" height="24" transform="scale(0.62)" />
              </g>
            </g>
          </g>
        ))}
        {MOTES.map(([x, y, s], i) => (
          <circle key={i} className="ta-mote" cx={x} cy={y} r={s} fill="#fff0c0" style={{ "--i": i } as CSSProperties} />
        ))}
      </Layer>

      {/* Premier plan flou : grandes feuilles hors du point, en parallaxe */}
      <Layer className="ta-front">
        {leafUse({ x: -2, y: 312, a: -60, s: 2.6, shape: "maple", tint: "red" }, "a")}
        {leafUse({ x: 228, y: -6, a: 140, s: 1.9, shape: "oak", tint: "gold" }, "b")}
        {leafUse({ x: -10, y: 196, a: -10, s: 1.7, shape: "beech", tint: "orange" }, "c")}
      </Layer>

      <div className="ta-rank" title="Rang de favori AniList" style={{ fontSize: fit(rank, 1.3, 3.5, 0.8) }}>
        {rank}
      </div>
      <div className="ta-txt">
        <div className="ta-name fr-line" style={{ fontSize: fit(card.name, 1.55, 13, 0.85) }}>
          {card.name}
        </div>
        <div className="ta-anime fr-line">{card.anime || "—"}</div>
      </div>
      <i className="fr-sheen ta-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
