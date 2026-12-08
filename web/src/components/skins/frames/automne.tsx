import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, frameMask, rankTxt, rng } from "./kit";
import "./automne.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Foret d'automne » (id thanksgiving), version 3 du 2026-12-08.
// La carte est le tronc d'un vieux chene : le perso apparait dans le creux
// de l'arbre, borde du bourrelet de bois que l'ecorce forme en se refermant.
// Ecorce en plaques calculees (crevasses, aretes eclairees d'en haut a
// gauche, lichen), branches d'erable et de chene qui entrent par le haut,
// glands, champignons en console sur le flanc, mousse au pied.
// Le nom est grave au couteau dans une entaille d'aubier clair (cernes,
// bord d'ecorce arrache) ; le rang et le jour sont dans deux noeuds du bois.
// Vivant : rais de soleil bas qui respirent, feuilles qui frissonnent,
// feuilles qui tombent en tournoyant, parallaxe des branches a la souris.
// L'ancienne version est gardee dans frames/archive/automne-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f1 = (n: number) => n.toFixed(1);
const f2 = (n: number) => n.toFixed(2);

// ── Le creux : ovale irregulier, plus etroit en bas
const HX = 110;
const HY = 120;
const RX = 90;
const RY = 109;
function holePt(t: number, k = 0): Pt {
  const wob = 1 + 0.03 * Math.sin(3 * t + 0.7) + 0.02 * Math.sin(5 * t + 2.1) + 0.012 * Math.sin(11 * t + 0.3);
  const narrow = 1 - 0.1 * Math.max(0, Math.sin(t));
  return [HX + (RX * wob * narrow + k) * Math.cos(t), HY + (RY * wob + k) * Math.sin(t)];
}
const N = 144;
const ring = (k: number) =>
  Array.from({ length: N }, (_, i) => holePt((i / N) * Math.PI * 2, k))
    .map(([x, y], i) => `${i ? "L" : "M"}${f2(x)} ${f2(y)}`)
    .join(" ") + " Z";
const HOLE = ring(0);
/** Epaisseur du bourrelet selon l'angle : plus gros en bas et sur les flancs, bosses irregulieres */
const lipK = (t: number) => 7 + 3.4 * Math.max(0, Math.sin(t)) + 1.6 * Math.sin(4 * t + 1) + 1.1 * Math.sin(9 * t + 0.4);
const ringBy = (k: (t: number) => number) =>
  Array.from({ length: N }, (_, i) => {
    const t = (i / N) * Math.PI * 2;
    return holePt(t, k(t));
  })
    .map(([x, y], i) => `${i ? "L" : "M"}${f2(x)} ${f2(y)}`)
    .join(" ") + " Z";
const LIP_OUT = ringBy(lipK);
const LIP_MID = ringBy((t) => lipK(t) * 0.55);
const LIP_HI = ringBy((t) => lipK(t) * 0.32);
const LIP_IN = ring(-1.6);

// Fenetre HTML de l'image : boite englobante du creux et polygone relatif
const BOX = { x: 14, y: 6, w: 192, h: 230 };
const CLIP = `polygon(${Array.from({ length: 72 }, (_, i) => {
  const [x, y] = holePt((i / 72) * Math.PI * 2, 1.5);
  return `${f2(((x - BOX.x) / BOX.w) * 100)}% ${f2(((y - BOX.y) / BOX.h) * 100)}%`;
}).join(", ")})`;

/** Stries du bourrelet : petits traits perpendiculaires au bord */
const LIP_TICKS = (() => {
  const r = rng(77);
  let d = "";
  for (let i = 0; i < 110; i++) {
    const t = ((i + r() * 0.6) / 110) * Math.PI * 2;
    const [x0, y0] = holePt(t, 0.5 + r() * 1.5);
    const [x1, y1] = holePt(t, lipK(t) * (0.45 + r() * 0.5));
    d += `M${f1(x0)} ${f1(y0)} L${f1(x1)} ${f1(y1)} `;
  }
  return d;
})();

// ── Ecorce : cretes verticales qui s'ecartent autour du creux, comme le fil
// du bois autour d'une blessure. Chaque crete est coupee en plaques par de
// petites fissures ; arete claire a gauche, ombre a droite (lumiere d'en haut a gauche).
/** Ecarte une ligne d'ecorce (x0 a la hauteur y) autour du creux */
function flowX(x0: number, y: number): number {
  const dx = x0 - HX;
  const e = Math.hypot(dx / (RX + 6), (y - HY) / (RY + 6));
  const k = Math.max(0, 1.75 - e);
  return HX + dx * (1 + 0.42 * k * k);
}
const BARK = (() => {
  const r = rng(4242);
  const ridges = ["", "", ""];
  const widths = [5.4, 4.6, 3.8];
  let lit = "";
  let dark = "";
  let cracks = "";
  let lichen = "";
  const line = (pts: Pt[], dx = 0) => `M${pts.map(([x, y]) => `${f1(x + dx)} ${f1(y)}`).join(" L")} `;
  for (let x0 = -44; x0 < 266; x0 += 5.6 + r() * 1.8) {
    const ph = r() * 6.3;
    const ph2 = r() * 6.3;
    const shade = Math.floor(r() * 3);
    const w = widths[shade];
    for (let y = -14 - r() * 24; y < 320; ) {
      const len = 9 + r() * 28;
      const pts: Pt[] = [];
      for (let yy = y; yy <= y + len; yy += 3) {
        const xw = x0 + 1.9 * Math.sin(yy / 21 + ph) + 0.8 * Math.sin(yy / 6.3 + ph2);
        pts.push([flowX(xw, yy), yy]);
      }
      if (pts.length > 1) {
        ridges[shade] += line(pts);
        lit += line(pts.slice(0, -1), -w / 2 + 0.7);
        dark += line(pts.slice(1), w / 2 - 0.6);
        if (r() < 0.12) {
          const [lx, ly] = pts[Math.floor(pts.length / 2)];
          for (let k = 0; k < 4; k++) {
            const rr = 0.6 + r() * 1;
            const cx = lx + (r() - 0.5) * 3.4;
            const cy = ly + (r() - 0.5) * 5;
            lichen += `M${f1(cx - rr)} ${f1(cy)} a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(rr * 2)} 0 a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(-rr * 2)} 0 `;
          }
        }
        if (r() < 0.35) {
          const [cx, cy] = pts[Math.floor(r() * pts.length)];
          cracks += `M${f1(cx - 2)} ${f1(cy - 1.5)} L${f1(cx + 2.4)} ${f1(cy + 2.2)} `;
        }
      }
      y += len + 1.4 + r() * 1.4;
    }
  }
  return { ridges, widths, lit, dark, cracks, lichen };
})();
const BARK_COLORS = ["#5e4330", "#4e3726", "#3f2c1e"];

// ── Branches effilees le long d'une courbe de Bezier cubique
function taper(p: [Pt, Pt, Pt, Pt], w0: number, w1: number, n = 26): string {
  const B = (t: number): Pt => {
    const u = 1 - t;
    return [
      u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
      u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1],
    ];
  };
  const L: Pt[] = [];
  const R: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const [x, y] = B(t);
    const [xa, ya] = B(Math.max(0, t - 0.01));
    const [xb, yb] = B(Math.min(1, t + 0.01));
    const len = Math.hypot(xb - xa, yb - ya) || 1;
    const nx = -(yb - ya) / len;
    const ny = (xb - xa) / len;
    const w = (w0 + (w1 - w0) * t) / 2;
    L.push([x + nx * w, y + ny * w]);
    R.push([x - nx * w, y - ny * w]);
  }
  return `M${[...L, ...R.reverse()].map(([x, y]) => `${f1(x)} ${f1(y)}`).join(" L")} Z`;
}
const BRANCHES = [
  taper([[-10, 34], [24, 24], [58, 6], [98, -8]], 9, 2),
  taper([[34, 19], [42, 26], [52, 32], [66, 34]], 3, 0.8),
  taper([[12, 28], [10, 38], [6, 46], [-2, 54]], 2.6, 0.8),
  taper([[230, 52], [204, 40], [180, 18], [148, -6]], 8, 1.8),
  taper([[196, 34], [190, 42], [186, 48], [180, 52]], 2.4, 0.8),
  taper([[174, 13], [166, 18], [160, 24], [152, 26]], 2.2, 0.6),
];
/** Arete claire sur le dessus des grosses branches */
const BRANCH_LIT = "M-6 30 C26 21 58 3 96 -8 M226 47 C202 36 180 15 150 -5";

// ── Feuilles (centrees sur 0, 0, tige vers le bas, environ 20 u)
const MAPLE = (() => {
  const P: [number, number][] = [
    [-150, 2.4], [-122, 5.4], [-106, 6.8], [-93, 4.8], [-79, 3.8], [-64, 7.6], [-52, 9.2], [-40, 6.8], [-27, 4.6],
    [-13, 7.8], [0, 10.2], [13, 7.8], [27, 4.6], [40, 6.8], [52, 9.2], [64, 7.6], [79, 3.8], [93, 4.8], [106, 6.8],
    [122, 5.4], [150, 2.4],
  ];
  const pts = P.map(([a, r]) => {
    const t = (a * Math.PI) / 180;
    return `${f2(r * Math.sin(t))} ${f2(-r * Math.cos(t))}`;
  });
  return `M${pts.join(" L")} L0.5 3.4 L0.7 10 L-0.7 10 L-0.5 3.4 Z`;
})();
const MAPLE_VEINS = "M0 9.6 V-9 M0 1.6 L7.4 -5.6 M0 1.6 L-7.4 -5.6 M0 2.6 L6 4.4 M0 2.6 L-6 4.4";
const OAK =
  "M0 -10 C2 -10 3 -8 2.4 -6.6 C4.4 -6.8 5 -4.6 3.4 -3.6 C5.6 -3.4 5.8 -0.8 3.8 -0.2 C5.6 0.6 5.2 3.2 3 3.4 C3.8 5.2 2 6.8 0.6 6.4 L0.5 10 L-0.5 10 L-0.6 6.4 C-2 6.8 -3.8 5.2 -3 3.4 C-5.2 3.2 -5.6 0.6 -3.8 -0.2 C-5.8 -0.8 -5.6 -3.4 -3.4 -3.6 C-5 -4.6 -4.4 -6.8 -2.4 -6.6 C-3 -8 -2 -10 0 -10 Z";
const OAK_VEINS = "M0 9.6 V-8.4 M0 -4.6 L2.8 -5.4 M0 -4.6 L-2.8 -5.4 M0 -1 L3.6 -1.6 M0 -1 L-3.6 -1.6 M0 2.6 L3 3 M0 2.6 L-3 3";

const RED = ["#9e1f17", "#c8361c", "#e0621a", "#f09a22", "#f5c540", "#7e2c12"];

/** Feuilles du premier plan, vivantes : [x, y, angle, echelle, couleur, chene] */
const CANOPY: [number, number, number, number, number, boolean][] = [
  [4, 18, -130, 1.5, 1, false],
  [22, 6, -165, 1.6, 2, false],
  [-2, 42, -105, 1.3, 0, true],
  [40, 2, 170, 1.3, 3, false],
  [30, 26, -150, 1.15, 4, true],
  [52, 16, 150, 1.25, 5, false],
  [66, 28, 165, 1.0, 2, true],
  [74, 0, 135, 1.05, 1, false],
  [12, 32, 160, 1.0, 3, false],
  [90, -2, 150, 0.85, 4, true],
  [-4, 64, -80, 1.1, 2, false],
  [216, 26, 118, 1.5, 2, false],
  [198, 14, 150, 1.4, 4, false],
  [222, 56, 95, 1.25, 1, true],
  [180, 2, -170, 1.3, 0, false],
  [166, 20, 175, 1.05, 3, true],
  [206, 42, 140, 1.1, 5, false],
  [152, 0, -150, 0.9, 2, false],
  [146, 22, 160, 0.85, 4, false],
  [222, 80, 80, 1.0, 3, false],
];
/** Feuilles du fond, plus sombres, dans l'ombre des branches : [x, y, angle, echelle, couleur, chene] */
const BACK: [number, number, number, number, string, boolean][] = [
  [10, 4, -140, 1.5, "#6a1c0e", false],
  [46, -4, 160, 1.4, "#7e2e10", true],
  [0, 28, -120, 1.3, "#5a1a0c", false],
  [62, 10, 140, 1.2, "#8a4214", false],
  [28, 16, 180, 1.3, "#6a2a10", true],
  [80, 12, 120, 1.0, "#5a1a0c", false],
  [206, 4, 140, 1.5, "#7e2e10", false],
  [188, -4, -160, 1.4, "#6a1c0e", true],
  [224, 40, 110, 1.3, "#8a4214", false],
  [172, 10, 170, 1.2, "#5a1a0c", false],
  [158, -6, -150, 1.0, "#6a2a10", true],
  [214, 66, 100, 1.1, "#5a1a0c", true],
];

/** Feuilles qui tombent, surtout le long des bords : x, taille, duree, retard, derive, repos */
const FALL = (() => {
  const r = rng(2611);
  return Array.from({ length: 8 }, (_, i) => {
    const side = i % 4;
    const x = side === 0 ? 4 + r() * 26 : side === 1 ? 190 + r() * 26 : side === 2 ? 26 + r() * 40 : 154 + r() * 40;
    return {
      x,
      s: 0.7 + r() * 0.45,
      c: Math.floor(r() * RED.length),
      oak: r() < 0.35,
      t: 8 + r() * 6,
      d: -r() * 14,
      dx: (r() - 0.5) * 36,
      y0: 70 + r() * 150,
      a0: Math.floor(r() * 360),
    };
  });
})();

// ── Entaille au couteau ou le nom est grave : une lentille irreguliere
// d'aubier clair, bordee du liber roux et de l'ecorce arrachee
const BX0 = 38;
const BX1 = 182;
const BY0 = 240;
const BY1 = 292;
const BLAZE = (() => {
  const r = rng(515);
  const pts: Pt[] = [];
  const cy = (BY0 + BY1) / 2;
  const hh = (BY1 - BY0) / 2;
  const n = 64;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    // super-ellipse (bords presque droits, bouts arrondis) + accrocs
    const c = Math.cos(t);
    const s = Math.sin(t);
    const ex = Math.sign(c) * Math.pow(Math.abs(c), 0.42);
    const ey = Math.sign(s) * Math.pow(Math.abs(s), 0.62);
    const jag = (r() - 0.5) * 2.2 + (i % 5 === 0 ? (r() - 0.5) * 2.6 : 0);
    pts.push([110 + ex * ((BX1 - BX0) / 2) + c * jag, cy + ey * hh + s * jag - Math.abs(c) * 1.5]);
  }
  return `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(" L")} Z`;
})();
/** Cernes de l'aubier : arcs concentriques centres sous la carte */
const RINGS = (() => {
  let d = "";
  for (let rr = 52; rr < 150; rr += 5.5) {
    let s = "";
    for (let a = -60; a <= 60; a += 4) {
      const t = ((a - 90) * Math.PI) / 180;
      const w = rr + Math.sin(a / 9 + rr) * 1.1;
      s += `${s ? " L" : "M"}${f1(110 + Math.cos(t) * w * 1.25)} ${f1(334 + Math.sin(t) * w)}`;
    }
    d += s + " ";
  }
  return d;
})();
/** Fibres du bois, presque verticales */
const FIBERS = (() => {
  const r = rng(333);
  let d = "";
  for (let i = 0; i < 34; i++) {
    const x = BX0 + 4 + r() * (BX1 - BX0 - 8);
    const ph = r() * 6;
    let s = "";
    for (let y = BY0 - 2; y <= BY1 + 2; y += 4) s += `${s ? " L" : "M"}${f1(x + Math.sin(y / 9 + ph) * 1.2)} ${y}`;
    d += s + " ";
  }
  return d;
})();
/** Coups de couteau sur le bord de l'entaille */
const CHIPS = "M46 244 l5 3 M60 242 l4 4 M150 242 l-4 4 M166 245 l-5 3 M44 286 l6 -3 M174 287 l-6 -3 M100 291 l3 -4 M128 240 l3 4";

// ── Noeuds du bois en forme d'oeil (rang a gauche, jour a droite)
const KNOTS: Pt[] = [
  [19, 264],
  [201, 264],
];
const eye = (x: number, y: number, rx: number, ry: number) =>
  `M${f1(x)} ${f1(y - ry)} C${f1(x + rx * 1.32)} ${f1(y - ry * 0.5)} ${f1(x + rx * 1.32)} ${f1(y + ry * 0.5)} ${f1(x)} ${f1(y + ry)} C${f1(x - rx * 1.32)} ${f1(y + ry * 0.5)} ${f1(x - rx * 1.32)} ${f1(y - ry * 0.5)} ${f1(x)} ${f1(y - ry)} Z`;

// ── Champignons en console sur le flanc gauche, sous le creux : [y, longueur]
const SHELF_X = 34;
const SHELVES: [number, number][] = [
  [186, 16],
  [200, 22],
  [214, 13],
];
const shelf = (y: number, L: number, x = SHELF_X) =>
  `M${x} ${y - 6} C${f1(x - L * 0.55)} ${y - 8.5} ${f1(x - L)} ${y - 4} ${f1(x - L)} ${y} C${f1(x - L)} ${y + 2.6} ${f1(x - L * 0.5)} ${y + 4.2} ${x} ${y + 3} Z`;

/** Mousse : petites boules regroupees, trois verts ; elle grimpe aux coins */
const MOSS = (() => {
  const r = rng(909);
  const out = ["", "", ""];
  const blob = (cx: number, cy: number, rr: number) => `M${f1(cx - rr)} ${f1(cy)} a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(rr * 2)} 0 a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(-rr * 2)} 0 `;
  for (let x = -2; x < 224; x += 2) {
    const climb = Math.max(0, 1 - x / 26) * 16 + Math.max(0, (x - 192) / 28) * 12;
    const top = 299 - Math.abs(Math.sin(x / 19)) * 4 - Math.abs(Math.sin(x / 7 + 1)) * 3 - climb - r() * 2;
    for (let y = top; y < 310; y += 2.2) {
      const edge = y < top + 3;
      out[edge ? 2 : Math.floor(r() * 3)] += blob(x + (r() - 0.5) * 1.6, y, (edge ? 1 : 1.3) + r() * 0.9);
    }
  }
  // quatre touffes posees sur le bas du bourrelet
  for (const c of [0.31, 0.43, 0.6, 0.69]) {
    const n = 9 + Math.floor(r() * 6);
    for (let i = 0; i < n; i++) {
      const t = Math.PI * (c + (r() - 0.5) * 0.07);
      const [x, y] = holePt(t, 3 + r() * 8);
      out[Math.floor(r() * 3)] += blob(x, y, 0.8 + r() * 1.3);
    }
  }
  return out;
})();

const GRAIN =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9 .12' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.6 -.55'/></filter><rect width='80' height='80' filter='url(#n)'/></svg>",
  );

export function AutomneDefs(): ReactElement {
  return (
    <>
      {/* Matieres */}
      <pattern id="ta-grain" width="40" height="40" patternUnits="userSpaceOnUse">
        <image href={GRAIN} width="40" height="40" />
      </pattern>
      <linearGradient id="ta-lip" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="200" y2="232">
        <Stops s={[[0, "#c08a55"], [0.18, "#a06b3c"], [0.4, "#7a4e2a"], [0.62, "#5a381c"], [0.8, "#3e2512"], [1, "#2a180a"]]} />
      </linearGradient>
      <linearGradient id="ta-lip-hi" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="190" y2="220">
        <Stops s={[[0, "rgba(255,224,170,0.85)"], [0.35, "rgba(255,214,160,0.35)"], [0.6, "rgba(255,214,160,0)"]]} />
      </linearGradient>
      <linearGradient id="ta-branch" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#7a5636"], [0.35, "#5a3c24"], [0.7, "#3a2616"], [1, "#24160c"]]} />
      </linearGradient>
      <linearGradient id="ta-sap" gradientUnits="userSpaceOnUse" x1="36" y1="236" x2="184" y2="291">
        <Stops s={[[0, "#f4dcae"], [0.25, "#ebcb94"], [0.5, "#e0b87c"], [0.75, "#d3a466"], [1, "#bf8c50"]]} />
      </linearGradient>
      <radialGradient id="ta-knot" cx="42%" cy="38%" r="70%">
        <Stops s={[[0, "#f0d3a0"], [0.45, "#d9ad72"], [0.8, "#b07c44"], [1, "#7a4e26"]]} />
      </radialGradient>
      <linearGradient id="ta-leafshade" x1="0" y1="0" x2="1" y2="0.3">
        <Stops s={[[0, "rgba(255,238,200,0.28)"], [0.48, "rgba(255,238,200,0)"], [0.52, "rgba(40,8,0,0)"], [1, "rgba(40,8,0,0.34)"]]} />
      </linearGradient>
      <radialGradient id="ta-nut" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#e8b86a"], [0.4, "#b77a32"], [1, "#6a3e14"]]} />
      </radialGradient>
      <linearGradient id="ta-shelf" x1="1" y1="0" x2="0" y2="0">
        <Stops s={[[0, "#5a2e10"], [0.35, "#9a5220"], [0.6, "#d98a32"], [0.85, "#f0c27a"], [1, "#fbe6c0"]]} />
      </linearGradient>
      <radialGradient id="ta-hollow" cx="50%" cy="45%" r="60%">
        <Stops s={[[0, "rgba(30,12,2,0)"], [0.72, "rgba(30,12,2,0)"], [1, "rgba(30,12,2,0.55)"]]} />
      </radialGradient>
      <clipPath id="ta-hole">
        <path d={HOLE} />
      </clipPath>
      <clipPath id="ta-outside" clipRule="evenodd">
        <path d={`${FULL} ${HOLE}`} clipRule="evenodd" />
      </clipPath>
      <clipPath id="ta-blaze">
        <path d={BLAZE} />
      </clipPath>
      <pattern id="ta-cap" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="3" height="3" fill="#7a5530" />
        <path d="M0 0 H3 M0 0 V3" stroke="#3e2612" strokeWidth="0.7" />
        <circle cx="1.5" cy="1.5" r="0.5" fill="#a87c4c" />
      </pattern>

      {/* Feuilles : la couleur vient de color= sur le <use> */}
      <symbol id="ta-maple" viewBox="-11 -11 22 22" overflow="visible">
        <path d={MAPLE} fill="currentColor" stroke="currentColor" strokeWidth="0.5" strokeLinejoin="round" />
        <path d={MAPLE} fill="url(#ta-leafshade)" />
        <path d={MAPLE_VEINS} fill="none" stroke="rgba(70,18,0,0.55)" strokeWidth="0.45" strokeLinecap="round" />
        <path d="M-0.4 8 V-7.6" fill="none" stroke="rgba(255,236,190,0.45)" strokeWidth="0.3" />
      </symbol>
      <symbol id="ta-oak" viewBox="-11 -11 22 22" overflow="visible">
        <path d={OAK} fill="currentColor" stroke="currentColor" strokeWidth="0.4" />
        <path d={OAK} fill="url(#ta-leafshade)" />
        <path d={OAK_VEINS} fill="none" stroke="rgba(70,18,0,0.55)" strokeWidth="0.4" strokeLinecap="round" />
      </symbol>
      <symbol id="ta-acorn" viewBox="-6 -8 12 18" overflow="visible">
        <ellipse cx="0" cy="3.2" rx="3.4" ry="4.6" fill="url(#ta-nut)" stroke="#4a2a0e" strokeWidth="0.4" />
        <ellipse cx="-1.1" cy="2" rx="0.8" ry="1.6" fill="#fff4d8" opacity="0.5" />
        <path d="M0 7.8 l0 0.9" stroke="#4a2a0e" strokeWidth="0.8" strokeLinecap="round" />
        <path d="M-4.2 0.4 C-4.2 -3.6 4.2 -3.6 4.2 0.4 C2.6 1.6 -2.6 1.6 -4.2 0.4 Z" fill="url(#ta-cap)" stroke="#3e2612" strokeWidth="0.5" />
        <path d="M-3.6 -0.8 C-2 -2.6 2 -2.6 3.6 -0.8" fill="none" stroke="#c89a62" strokeWidth="0.35" opacity="0.7" />
        <path d="M0 -2.4 C0.2 -4.4 1.2 -5.6 2.4 -6.2" fill="none" stroke="#4a2a0e" strokeWidth="0.9" strokeLinecap="round" />
      </symbol>

      {/* Le tronc, perce du creux */}
      <symbol id="ta-tree" viewBox="0 0 220 307">
        <g clipPath="url(#ta-outside)">
          {/* Ecorce : fond des crevasses, plaques, aretes, lichen, grain */}
          <path d={FULL} fill="#120904" />
          {BARK.ridges.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={BARK_COLORS[i]} strokeWidth={BARK.widths[i]} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          <path d={BARK.lit} fill="none" stroke="#a07c58" strokeWidth="0.8" strokeLinecap="round" opacity="0.55" />
          <path d={BARK.dark} fill="none" stroke="#0a0502" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
          <path d={BARK.cracks} fill="none" stroke="#0a0502" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
          <path d={BARK.lichen} fill="#93a27c" opacity="0.55" />
          <path d={FULL} fill="url(#ta-grain)" opacity="0.5" />
          {/* Lumiere d'en haut a gauche sur tout le tronc */}
          <path d={FULL} fill="url(#ta-lip-hi)" opacity="0.25" />
        </g>

        {/* Bourrelet du creux : gorge, rouleau de bois, stries, arete claire */}
        <path d={LIP_OUT} fill="none" stroke="#000" strokeWidth="4" opacity="0.35" transform="translate(0.8 1.4)" />
        {/* bourrelet : ecorce qui s'enroule (sombre) puis bois roule (chaud, eclaire en haut a gauche) */}
        <path d={`${LIP_OUT} ${LIP_IN}`} fillRule="evenodd" fill="#3a2516" />
        <path d={`${LIP_OUT} ${LIP_IN}`} fillRule="evenodd" fill="url(#ta-grain)" opacity="0.5" />
        <path d={`${LIP_MID} ${LIP_IN}`} fillRule="evenodd" fill="url(#ta-lip)" />
        <path d={LIP_TICKS} fill="none" stroke="#2a1608" strokeWidth="0.45" opacity="0.55" />
        <path d={LIP_HI} fill="none" stroke="url(#ta-lip-hi)" strokeWidth="1.6" />
        <path d={LIP_MID} fill="none" stroke="#1e1208" strokeWidth="0.8" opacity="0.6" />
        <path d={ring(-1.2)} fill="none" stroke="#1a0d04" strokeWidth="1.1" opacity="0.8" />

        {/* Profondeur dans le creux */}
        <g clipPath="url(#ta-hole)">
          <path d={HOLE} fill="url(#ta-hollow)" />
          <g fill="none" stroke="#120700">
            <path d={HOLE} strokeWidth="22" opacity="0.18" />
            <path d={HOLE} strokeWidth="12" opacity="0.25" />
            <path d={HOLE} strokeWidth="5" opacity="0.4" />
          </g>
        </g>

        {/* Champignons en console sur le flanc gauche */}
        {SHELVES.map(([y, L], i) => (
          <g key={i}>
            <path d={shelf(y + 2.6, L)} fill="#000" opacity="0.4" />
            <path d={shelf(y, L)} fill="url(#ta-shelf)" stroke="#4a2408" strokeWidth="0.5" />
            <path d={shelf(y - 0.6, L * 0.74)} fill="none" stroke="#7a3a12" strokeWidth="0.5" opacity="0.7" />
            <path d={shelf(y - 1.1, L * 0.48)} fill="none" stroke="#5a2a0c" strokeWidth="0.5" opacity="0.7" />
            <path d={`M${f1(SHELF_X - L)} ${y + 0.6} C${f1(SHELF_X - L * 0.6)} ${y + 3.6} ${f1(SHELF_X - L * 0.3)} ${y + 3.8} ${SHELF_X} ${y + 3.2}`} fill="none" stroke="#fff2d6" strokeWidth="0.5" opacity="0.6" />
          </g>
        ))}

        {/* Entaille : ombre portee, ecorce arrachee, liber roux, aubier clair */}
        <path d={BLAZE} fill="none" stroke="#000" strokeWidth="9" opacity="0.28" />
        <path d={BLAZE} fill="none" stroke="#24140a" strokeWidth="6" />
        <path d={BLAZE} fill="none" stroke="#6a3a1c" strokeWidth="3" />
        <path d={BLAZE} fill="none" stroke="#a24a1e" strokeWidth="1.2" />
        <path d={BLAZE} fill="url(#ta-sap)" />
        <g clipPath="url(#ta-blaze)">
          <path d={RINGS} fill="none" stroke="#9a6634" strokeWidth="0.55" opacity="0.45" />
          <path d={FIBERS} fill="none" stroke="#a87444" strokeWidth="0.35" opacity="0.35" />
          <path d={FULL} fill="url(#ta-grain)" opacity="0.3" />
          {/* Paroi du haut dans l'ombre, paroi du bas eclairee : la coupe est en creux */}
          <path d={BLAZE} fill="none" stroke="#4a2410" strokeWidth="6" opacity="0.45" transform="translate(0 2.6)" />
          <path d={BLAZE} fill="none" stroke="#4a2410" strokeWidth="3" opacity="0.35" transform="translate(0 1.2)" />
          <path d={BLAZE} fill="none" stroke="#fff3d6" strokeWidth="2.2" opacity="0.45" transform="translate(0 -1.6)" />
        </g>
        <path d={CHIPS} fill="none" stroke="#7a4a1e" strokeWidth="0.6" strokeLinecap="round" opacity="0.6" />

        {/* Noeuds en oeil : bourrelet d'ecorce, bois clair, cernes excentres */}
        {KNOTS.map(([x, y], i) => (
          <g key={i}>
            <path d={eye(x + 0.8, y + 1.8, 17, 25)} fill="#000" opacity="0.4" />
            <path d={eye(x, y, 17, 25)} fill="url(#ta-branch)" stroke="#120904" strokeWidth="0.8" />
            <path d={eye(x, y, 14.8, 22)} fill="none" stroke="#a07c58" strokeWidth="0.6" opacity="0.5" />
            <path d={eye(x, y, 13.4, 19.6)} fill="url(#ta-knot)" stroke="#3a2210" strokeWidth="0.8" />
            <g fill="none" stroke="#8a5428" strokeWidth="0.45" opacity="0.5">
              <path d={eye(x + 0.5, y + 1.2, 10.2, 15)} />
              <path d={eye(x + 1, y + 2.4, 6.8, 10)} />
            </g>
            <path d={`M${x - 14} ${y - 4} C${x - 12.6} ${y - 13} ${x - 7} ${y - 20} ${x} ${y - 23}`} fill="none" stroke="#fff0cc" strokeWidth="0.7" opacity="0.55" />
          </g>
        ))}

        {/* Mousse au pied et sur le bas du bourrelet */}
        <path d={MOSS[0]} fill="#2a3a12" />
        <path d={MOSS[1]} fill="#3d5218" />
        <path d={MOSS[2]} fill="#6a7e2a" />

        {/* Petits champignons dans la mousse */}
        {[
          [196, 299, 1],
          [207, 302, 0.75],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M-1.4 0 L-1 -6 H1 L1.4 0 Z" fill="#f1e2c4" stroke="#8a6a44" strokeWidth="0.4" />
            <path d="M-6 -5.4 C-5.4 -11 5.4 -11 6 -5.4 C3 -4.4 -3 -4.4 -6 -5.4 Z" fill="#a8341c" stroke="#5a1a0a" strokeWidth="0.5" />
            <circle cx="-2.4" cy="-8" r="0.8" fill="#f6e6c8" />
            <circle cx="1.6" cy="-9" r="0.6" fill="#f6e6c8" />
            <circle cx="3.4" cy="-6.8" r="0.5" fill="#f6e6c8" />
          </g>
        ))}
        {/* Feuilles tombees sur la mousse */}
        {[
          [14, 300, 40, 0.6, "#c8361c", "ta-maple"],
          [62, 302, -70, 0.55, "#f09a22", "ta-oak"],
          [150, 301, 110, 0.6, "#9e1f17", "ta-maple"],
          [178, 304, -20, 0.5, "#f5c540", "ta-oak"],
        ].map(([x, y, a, s, c, id], i) => (
          <g key={`l${i}`} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <use href={`#${id}`} x="-11" y="-11" width="22" height="22" color={c as string} />
          </g>
        ))}
      </symbol>

      {/* Branches du haut (sans les feuilles, qui vivent dans la carte) */}
      <symbol id="ta-boughs" viewBox="0 0 220 307">
        {/* Feuilles du fond, dans l'ombre */}
        {BACK.map(([x, y, a, sc, c, oak], i) => (
          <g key={`b${i}`} transform={`translate(${x} ${y}) rotate(${a}) scale(${sc})`}>
            <use href={oak ? "#ta-oak" : "#ta-maple"} x="-11" y="-11" width="22" height="22" color={c} />
          </g>
        ))}
        {BRANCHES.map((d, i) => (
          <path key={`s${i}`} d={d} fill="#000" opacity="0.35" transform="translate(1.2 2)" />
        ))}
        {BRANCHES.map((d, i) => (
          <path key={i} d={d} fill="url(#ta-branch)" stroke="#140b05" strokeWidth="0.5" />
        ))}
        <path d={BRANCH_LIT} fill="none" stroke="#a88260" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
        <path d="M30 18 l1.4 2.4 M64 4 l1 2.6 M196 33 l-1.2 2.6 M168 10 l-1 2.4" stroke="#24160c" strokeWidth="0.6" />
        {/* Glands pendus a la branche de droite */}
        <use href="#ta-acorn" x="174" y="46" width="12" height="18" />
        <use href="#ta-acorn" x="182" y="50" width="11" height="16.5" />
      </symbol>
    </>
  );
}

const SHEEN_MASK = frameMask(HOLE);

export function Automne({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ta">
      <Win x={BOX.x} y={BOX.y} w={BOX.w} h={BOX.h} className="ta-img" style={{ clipPath: CLIP }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ta-sun" />
      <Layer>
        <use href="#ta-tree" />
      </Layer>
      <Layer className="ta-canopy">
        <use href="#ta-boughs" />
        {CANOPY.map(([x, y, a, s, c, oak], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <g className="ta-pop" style={{ "--i": i } as CSSProperties}>
              <g className="ta-shiver" style={{ "--i": i } as CSSProperties}>
                <use href={oak ? "#ta-oak" : "#ta-maple"} x="-11" y="-11" width="22" height="22" color={RED[c]} />
              </g>
            </g>
          </g>
        ))}
      </Layer>
      <Layer className="ta-live">
        {FALL.map((f, i) => (
          <g key={i} transform={`translate(${f1(f.x)} 0)`}>
            <g
              className="ta-fall"
              style={{ "--t": `${f1(f.t)}s`, "--d": `${f1(f.d)}s`, "--dx": `${f1(f.dx)}px`, "--y0": `${f1(f.y0)}px`, "--a0": `${f.a0}deg` } as CSSProperties}
            >
              <use href={f.oak ? "#ta-oak" : "#ta-maple"} x="-11" y="-11" width="22" height="22" transform={`scale(${f2(f.s)})`} color={RED[f.c]} />
            </g>
          </g>
        ))}
      </Layer>
      <div className="ta-rank" title="Rang de favori AniList" style={{ fontSize: rankTxt(card.rank).length > 5 ? "0.54em" : "0.64em" }}>
        {rankTxt(card.rank)}
      </div>
      <div className="ta-day" title={`Jour ${d} sur 7`}>
        <b>{d}</b>
        <small>jour</small>
      </div>
      <div className="ta-name fr-line" style={{ fontSize: fit(card.name, 1.32, 13, 0.82) }}>
        {card.name}
      </div>
      <div className="ta-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen ta-sheen" style={{ "--fr-mask": SHEEN_MASK } as CSSProperties} />
    </div>
  );
}
