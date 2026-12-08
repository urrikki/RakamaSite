import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./automne.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Foret d'automne » (id thanksgiving), version 4 du 2026-12-08.
// Regle : l'image couvre TOUTE la carte (le recadrage peut la remplir a 100 %),
// le decor est une scene de sous-bois construite DANS l'image, en premier plan :
//   - a gauche, le tronc d'un chene (ecorce en cretes, lisere de contre-jour,
//     consoles de champignons qui avancent sur l'image, noeud qui porte le rang) ;
//   - en haut, sa branche et deux plans de feuilles d'erable et de chene, glands ;
//   - en bas, un tronc couche : nom grave dans une entaille d'aubier sur son
//     flanc, jour grave au coeur de la coupe (cernes, fentes de sechage), mousse ;
//   - lumiere d'automne en contre-jour depuis le haut a droite, voile chaud au
//     sol, feuilles floues au tout premier plan, feuilles qui tombent.
// L'ancienne version (image plein cadre + planche) : frames/archive/automne-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f1 = (n: number) => n.toFixed(1);
const f2 = (n: number) => n.toFixed(2);
const blob = (cx: number, cy: number, rr: number) =>
  `M${f1(cx - rr)} ${f1(cy)} a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(rr * 2)} 0 a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(-rr * 2)} 0 `;

// ── Tronc debout, a gauche : bord droit irregulier, evase au pied
const trunkX = (y: number) => 30 + 3 * Math.sin(y / 23 + 0.5) + 1.6 * Math.sin(y / 7.3) + Math.max(0, y - 196) * 0.2;
const TRUNK = (() => {
  let d = "M-6 -6";
  for (let y = -6; y <= 312; y += 4) d += ` L${f1(trunkX(y))} ${y}`;
  return d + " L-6 312 Z";
})();
const TRUNK_EDGE = (() => {
  let d = "";
  for (let y = -6; y <= 250; y += 4) d += `${d ? " L" : "M"}${f1(trunkX(y) - 0.6)} ${y}`;
  return d;
})();

// ── Tronc couche, en bas : flanc et coupe (bout scie) a droite
const logTop = (x: number) => 246 - x * 0.03 + 1.2 * Math.sin(x / 17);
const END = { cx: 196, cy: 275, rx: 14.5, ry: 31 };
const LOG = (() => {
  let d = "M-8 312";
  for (let x = -8; x <= END.cx; x += 4) d += ` L${f1(x)} ${f1(logTop(x))}`;
  return d + ` L${END.cx} ${END.cy - END.ry} L${END.cx} 312 Z`;
})();
const LOG_RIM = (() => {
  let d = "";
  for (let x = -8; x <= END.cx; x += 4) d += `${d ? " L" : "M"}${f1(x)} ${f1(logTop(x) + 0.8)}`;
  return d;
})();

// ── Ecorce : cretes coupees en plaques par de petites fissures.
// vertical : cretes du tronc debout (qui s'evasent au pied) ; sinon cretes du tronc couche.
function bark(seed: number, vertical: boolean) {
  const r = rng(seed);
  const ridges = ["", "", ""];
  let lit = "";
  let dark = "";
  let cracks = "";
  let lichen = "";
  const widths = [5.2, 4.4, 3.6];
  const line = (pts: Pt[], dx: number, dy: number) => `M${pts.map(([x, y]) => `${f1(x + dx)} ${f1(y + dy)}`).join(" L")} `;
  const [a0, a1, b0, b1] = vertical ? [-8, 58, -16, 318] : [232, 318, -14, 204];
  for (let u = a0; u < a1; u += 5 + r() * 1.8) {
    const ph = r() * 6.3;
    const ph2 = r() * 6.3;
    const shade = Math.floor(r() * 3);
    const w = widths[shade];
    for (let v = b0 - r() * 20; v < b1; ) {
      const len = 9 + r() * 26;
      const pts: Pt[] = [];
      for (let vv = v; vv <= v + len; vv += 3) {
        const wob = 1.7 * Math.sin(vv / 21 + ph) + 0.8 * Math.sin(vv / 6.3 + ph2);
        if (vertical) pts.push([((u + wob) * trunkX(vv)) / 30, vv]);
        else pts.push([vv, u + wob - vv * 0.03]);
      }
      if (pts.length > 1) {
        ridges[shade] += line(pts, 0, 0);
        // arete eclairee du cote de la lumiere (contre-jour, haut a droite), ombre de l'autre
        lit += vertical ? line(pts, w / 2 - 0.7, 0) : line(pts, 0, -w / 2 + 0.7);
        dark += vertical ? line(pts, -w / 2 + 0.6, 0) : line(pts, 0, w / 2 - 0.6);
        if (r() < 0.12) {
          const [lx, ly] = pts[Math.floor(pts.length / 2)];
          for (let k = 0; k < 4; k++) lichen += blob(lx + (r() - 0.5) * 4, ly + (r() - 0.5) * 4, 0.6 + r());
        }
        if (r() < 0.35) {
          const [cx, cy] = pts[Math.floor(r() * pts.length)];
          cracks += vertical ? `M${f1(cx - 2)} ${f1(cy - 1.5)} L${f1(cx + 2.4)} ${f1(cy + 2.2)} ` : `M${f1(cx - 1.5)} ${f1(cy - 2)} L${f1(cx + 2.2)} ${f1(cy + 2.4)} `;
        }
      }
      v += len + 1.4 + r() * 1.4;
    }
  }
  return { ridges, widths, lit, dark, cracks, lichen };
}
const BARK_T = bark(4242, true);
const BARK_L = bark(5151, false);
const BARK_COLORS = ["#5e4330", "#4e3726", "#3f2c1e"];

function Bark({ b, clip }: { b: ReturnType<typeof bark>; clip: string }) {
  return (
    <g clipPath={`url(#${clip})`}>
      <path d={FULL} fill="#120904" />
      {b.ridges.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={BARK_COLORS[i]} strokeWidth={b.widths[i]} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <path d={b.lit} fill="none" stroke="#b08860" strokeWidth="0.8" strokeLinecap="round" opacity="0.55" />
      <path d={b.dark} fill="none" stroke="#0a0502" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <path d={b.cracks} fill="none" stroke="#0a0502" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
      <path d={b.lichen} fill="#93a27c" opacity="0.55" />
      <path d={FULL} fill="url(#ta-grain)" opacity="0.5" />
    </g>
  );
}

// ── Branches effilees le long d'une courbe de Bezier cubique
function taper(p: [Pt, Pt, Pt, Pt], w0: number, w1: number, n = 28): string {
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
  taper([[22, 44], [56, 10], [140, -2], [234, -8]], 11, 3),
  taper([[44, 22], [54, 28], [62, 32], [72, 33]], 3, 0.8),
  taper([[150, 0], [160, 8], [168, 14], [176, 17]], 2.6, 0.7),
  taper([[196, -3], [204, 6], [210, 12], [216, 16]], 2.4, 0.6),
  taper([[10, 20], [4, 10], [0, 4], [-6, -2]], 6, 2.5),
];
/** Lisere de contre-jour sur le dessus de la grande branche */
const BRANCH_LIT = "M27 35 C58 3 142 -7 232 -12";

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
type Leaf = [number, number, number, number, number, boolean];

/** Feuilles du premier plan, vivantes : [x, y, angle, echelle, couleur, chene] (rien au-dessus du visage) */
const CANOPY: Leaf[] = [
  [8, 14, -140, 1.5, 1, false],
  [26, 4, -170, 1.4, 2, false],
  [42, 26, 165, 1.2, 4, true],
  [58, 14, 150, 1.3, 5, false],
  [62, 30, 170, 1.0, 2, true],
  [74, 34, 160, 0.9, 3, false],
  [64, 2, 140, 1.1, 1, false],
  [100, 0, 160, 0.9, 4, true],
  [176, 20, 175, 1.1, 3, true],
  [164, 10, 160, 1.0, 1, false],
  [188, 6, -170, 1.3, 0, false],
  [206, 16, 150, 1.4, 4, false],
  [218, 24, 120, 1.3, 2, false],
  [212, 4, -150, 1.2, 5, true],
  [222, 44, 100, 1.1, 1, true],
  [140, 0, -160, 0.9, 2, false],
];
/** Feuilles du fond, plus sombres, a l'ombre de la branche */
const BACK: [number, number, number, number, string, boolean][] = [
  [16, 0, -150, 1.5, "#6a1c0e", false],
  [48, 6, 160, 1.4, "#7e2e10", true],
  [36, 14, 180, 1.2, "#5a1a0c", false],
  [76, 10, 140, 1.1, "#8a4214", false],
  [120, 2, 150, 1.0, "#6a2a10", true],
  [196, -2, -160, 1.5, "#7e2e10", false],
  [224, 10, 120, 1.4, "#6a1c0e", true],
  [170, 4, 170, 1.2, "#5a1a0c", false],
  [222, 36, 100, 1.2, "#8a4214", false],
  [154, -4, -150, 1.1, "#6a2a10", false],
];
/** Feuilles posees sur le tronc couche */
const GROUND: [number, number, number, number, string, string][] = [
  [56, 247, 40, 0.7, "#c8361c", "ta-maple"],
  [96, 245, -70, 0.6, "#f09a22", "ta-oak"],
  [132, 244, 110, 0.65, "#9e1f17", "ta-maple"],
  [36, 250, -20, 0.55, "#f5c540", "ta-oak"],
  [176, 242, 160, 0.6, "#e0621a", "ta-maple"],
];
/** Feuilles floues du tout premier plan (profondeur de champ) */
const BOKEH: [number, number, number, number, string, string][] = [
  [-4, 300, 30, 3.2, "#a8301a", "ta-maple"],
  [222, -6, -160, 2.8, "#d9701e", "ta-maple"],
  [228, 150, 100, 2.2, "#8a2a12", "ta-oak"],
];

/** Feuilles qui tombent, surtout le long des bords : x, taille, duree, retard, derive, repos */
const FALL = (() => {
  const r = rng(2611);
  return Array.from({ length: 8 }, (_, i) => {
    const side = i % 4;
    const x = side === 0 ? 34 + r() * 24 : side === 1 ? 186 + r() * 28 : side === 2 ? 54 + r() * 30 : 150 + r() * 36;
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

// ── Entaille sur le flanc du tronc couche, ou le nom est grave au couteau
const BX0 = 36;
const BX1 = 168;
const BY0 = 254;
const BY1 = 299;
const BLAZE = (() => {
  const r = rng(515);
  const pts: Pt[] = [];
  const cx = (BX0 + BX1) / 2;
  const cy = (BY0 + BY1) / 2;
  const n = 64;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const ex = Math.sign(c) * Math.pow(Math.abs(c), 0.42);
    const ey = Math.sign(s) * Math.pow(Math.abs(s), 0.62);
    const jag = (r() - 0.5) * 2 + (i % 5 === 0 ? (r() - 0.5) * 2.4 : 0);
    pts.push([cx + ex * ((BX1 - BX0) / 2) + c * jag, cy + ey * ((BY1 - BY0) / 2) + s * jag - Math.abs(c) * 1.4]);
  }
  return `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(" L")} Z`;
})();
/** Fibres de l'aubier, dans le sens du tronc couche (horizontales) */
const FIBERS = (() => {
  const r = rng(333);
  let d = "";
  for (let i = 0; i < 22; i++) {
    const y = BY0 + 2 + r() * (BY1 - BY0 - 4);
    const ph = r() * 6;
    let s = "";
    for (let x = BX0 - 2; x <= BX1 + 2; x += 4) s += `${s ? " L" : "M"}${x} ${f1(y + Math.sin(x / 11 + ph) * 0.9 - x * 0.03)}`;
    d += s + " ";
  }
  return d;
})();
const CHIPS = "M44 258 l4 4 M60 256 l3 4 M150 255 l-3 4 M162 259 l-4 3 M42 294 l5 -3 M160 295 l-5 -3 M98 300 l3 -4 M126 254 l3 4";

// ── Coupe du tronc couche : ecorce, aubier, coeur, cernes, fentes de sechage
const END_RINGS = (() => {
  let d = "";
  for (let k = 1; k <= 7; k++) {
    const rx = (END.rx - 4.4) * (k / 7.6);
    const ry = (END.ry - 6) * (k / 7.6);
    let s = "";
    for (let a = 0; a <= 360; a += 15) {
      const t = (a * Math.PI) / 180;
      const w = 1 + 0.05 * Math.sin(3 * t + k);
      s += `${s ? " L" : "M"}${f1(END.cx + 0.6 + Math.cos(t) * rx * w)} ${f1(END.cy + 1.4 + Math.sin(t) * ry * w)}`;
    }
    d += s + " Z ";
  }
  return d;
})();
const END_CHECKS = `M${END.cx + 0.6} ${END.cy + 1.4} L${END.cx + 9} ${END.cy - 18} M${END.cx + 0.6} ${END.cy + 1.4} L${END.cx - 8} ${END.cy + 14} M${END.cx + 0.6} ${END.cy + 1.4} L${END.cx + 10} ${END.cy + 9}`;

// ── Noeud en oeil sur le tronc debout (porte le rang)
const KNOT: Pt = [16, 150];
const eye = (x: number, y: number, rx: number, ry: number) =>
  `M${f1(x)} ${f1(y - ry)} C${f1(x + rx * 1.32)} ${f1(y - ry * 0.5)} ${f1(x + rx * 1.32)} ${f1(y + ry * 0.5)} ${f1(x)} ${f1(y + ry)} C${f1(x - rx * 1.32)} ${f1(y + ry * 0.5)} ${f1(x - rx * 1.32)} ${f1(y - ry * 0.5)} ${f1(x)} ${f1(y - ry)} Z`;

// ── Champignons en console sur le bord du tronc, qui avancent sur l'image : [y, longueur]
const SHELVES: [number, number][] = [
  [188, 15],
  [202, 21],
  [216, 12],
];
const shelf = (y: number, L: number) => {
  const x = trunkX(y) - 2;
  return `M${f1(x)} ${y - 6} C${f1(x + L * 0.55)} ${y - 8.5} ${f1(x + L)} ${y - 4} ${f1(x + L)} ${y} C${f1(x + L)} ${y + 2.6} ${f1(x + L * 0.5)} ${y + 4.2} ${f1(x)} ${y + 3} Z`;
};

/** Mousse sur le dessus du tronc couche et au pied du chene : trois verts */
const MOSS = (() => {
  const r = rng(909);
  const out = ["", "", ""];
  for (let x = -4; x < END.cx - 4; x += 2) {
    const top = logTop(x) + 1;
    const h = 3 + Math.abs(Math.sin(x / 13)) * 3 + r() * 2;
    for (let y = top - h * 0.5; y < top + h * 0.5; y += 2) out[y < top - h * 0.2 ? 2 : Math.floor(r() * 2)] += blob(x + (r() - 0.5) * 1.6, y, 0.9 + r() * 0.9);
  }
  // touffes au pied du chene, contre le tronc couche
  for (let i = 0; i < 40; i++) {
    const y = 214 + r() * 34;
    const x = trunkX(y) - 4 + r() * 8;
    out[Math.floor(r() * 3)] += blob(x, y, 0.8 + r() * 1.2);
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
      <linearGradient id="ta-branch" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#7a5636"], [0.35, "#5a3c24"], [0.7, "#3a2616"], [1, "#24160c"]]} />
      </linearGradient>
      <linearGradient id="ta-sap" gradientUnits="userSpaceOnUse" x1={BX0} y1={BY0} x2={BX1} y2={BY1}>
        <Stops s={[[0, "#f4dcae"], [0.25, "#ebcb94"], [0.5, "#e0b87c"], [0.75, "#d3a466"], [1, "#bf8c50"]]} />
      </linearGradient>
      <radialGradient id="ta-knot" cx="42%" cy="38%" r="70%">
        <Stops s={[[0, "#f0d3a0"], [0.45, "#d9ad72"], [0.8, "#b07c44"], [1, "#7a4e26"]]} />
      </radialGradient>
      <radialGradient id="ta-heart" cx="45%" cy="45%" r="60%">
        <Stops s={[[0, "#e6be84"], [0.5, "#d2a062"], [0.85, "#b8823e"], [1, "#9a6a30"]]} />
      </radialGradient>
      <linearGradient id="ta-leafshade" x1="0" y1="0" x2="1" y2="0.3">
        <Stops s={[[0, "rgba(255,238,200,0.28)"], [0.48, "rgba(255,238,200,0)"], [0.52, "rgba(40,8,0,0)"], [1, "rgba(40,8,0,0.34)"]]} />
      </linearGradient>
      <radialGradient id="ta-nut" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#e8b86a"], [0.4, "#b77a32"], [1, "#6a3e14"]]} />
      </radialGradient>
      <linearGradient id="ta-shelf" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#5a2e10"], [0.35, "#9a5220"], [0.6, "#d98a32"], [0.85, "#f0c27a"], [1, "#fbe6c0"]]} />
      </linearGradient>
      {/* Volume des troncs : ombre du cote oppose a la lumiere */}
      <linearGradient id="ta-trunk-shade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="52" y2="0">
        <Stops s={[[0, "rgba(0,0,0,0.55)"], [0.6, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0)"]]} />
      </linearGradient>
      <linearGradient id="ta-log-shade" gradientUnits="userSpaceOnUse" x1="0" y1="240" x2="0" y2="307">
        <Stops s={[[0, "rgba(255,206,140,0.22)"], [0.25, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.55)"]]} />
      </linearGradient>
      {/* Ombre portee du chene sur l'image, et voile chaud au sol */}
      <linearGradient id="ta-ao" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="64" y2="0">
        <Stops s={[[0, "rgba(24,10,2,0.55)"], [1, "rgba(24,10,2,0)"]]} />
      </linearGradient>
      <linearGradient id="ta-haze" gradientUnits="userSpaceOnUse" x1="0" y1="196" x2="0" y2="252">
        <Stops s={[[0, "rgba(255,178,96,0)"], [0.7, "rgba(255,170,90,0.32)"], [1, "rgba(255,160,80,0.5)"]]} />
      </linearGradient>
      <clipPath id="ta-trunk">
        <path d={TRUNK} />
      </clipPath>
      <clipPath id="ta-logclip">
        <path d={LOG} />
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
        <path d="M-4.2 0.4 C-4.2 -3.6 4.2 -3.6 4.2 0.4 C2.6 1.6 -2.6 1.6 -4.2 0.4 Z" fill="url(#ta-cap)" stroke="#3e2612" strokeWidth="0.5" />
        <path d="M-3.6 -0.8 C-2 -2.6 2 -2.6 3.6 -0.8" fill="none" stroke="#c89a62" strokeWidth="0.35" opacity="0.7" />
        <path d="M0 -2.4 C0.2 -4.4 1.2 -5.6 2.4 -6.2" fill="none" stroke="#4a2a0e" strokeWidth="0.9" strokeLinecap="round" />
      </symbol>

      {/* Pose sur l'image : ombre du chene, voile chaud au sol */}
      <symbol id="ta-air" viewBox="0 0 220 307">
        <path d="M0 0 H70 V307 H0 Z" fill="url(#ta-ao)" />
        <path d="M0 196 H220 V307 H0 Z" fill="url(#ta-haze)" />
      </symbol>

      {/* Le chene debout et sa branche */}
      <symbol id="ta-oaktree" viewBox="0 0 220 307">
        {BACK.map(([x, y, a, sc, c, oak], i) => (
          <g key={`b${i}`} transform={`translate(${x} ${y}) rotate(${a}) scale(${sc})`}>
            <use href={oak ? "#ta-oak" : "#ta-maple"} x="-11" y="-11" width="22" height="22" color={c} />
          </g>
        ))}
        {BRANCHES.map((d, i) => (
          <path key={`s${i}`} d={d} fill="#000" opacity="0.3" transform="translate(-1.2 2)" />
        ))}
        {BRANCHES.map((d, i) => (
          <path key={i} d={d} fill="url(#ta-branch)" stroke="#140b05" strokeWidth="0.5" />
        ))}
        <path d={BRANCH_LIT} fill="none" stroke="#ffcf8a" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
        <use href="#ta-acorn" x="166" y="14" width="12" height="18" />
        <use href="#ta-acorn" x="174" y="18" width="11" height="16.5" />

        <Bark b={BARK_T} clip="ta-trunk" />
        <path d={TRUNK} fill="url(#ta-trunk-shade)" />
        {/* Lisere de contre-jour sur le bord du tronc */}
        <path d={TRUNK_EDGE} fill="none" stroke="#ffcf8a" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
        <path d={TRUNK_EDGE} fill="none" stroke="#fff0d0" strokeWidth="0.5" strokeLinecap="round" opacity="0.6" transform="translate(-0.6 0)" />

        {/* Noeud en oeil : bourrelet, bois clair, cernes excentres */}
        <path d={eye(KNOT[0] + 0.8, KNOT[1] + 1.8, 14.5, 22)} fill="#000" opacity="0.4" />
        <path d={eye(KNOT[0], KNOT[1], 14.5, 22)} fill="url(#ta-branch)" stroke="#120904" strokeWidth="0.8" />
        <path d={eye(KNOT[0], KNOT[1], 12.6, 19.4)} fill="none" stroke="#a07c58" strokeWidth="0.6" opacity="0.5" />
        <path d={eye(KNOT[0], KNOT[1], 11.2, 17)} fill="url(#ta-knot)" stroke="#3a2210" strokeWidth="0.8" />
        <g fill="none" stroke="#8a5428" strokeWidth="0.45" opacity="0.5">
          <path d={eye(KNOT[0] + 0.5, KNOT[1] + 1.2, 8.4, 12.8)} />
          <path d={eye(KNOT[0] + 1, KNOT[1] + 2.4, 5.6, 8.6)} />
        </g>
        <path
          d={`M${KNOT[0] + 11.6} ${KNOT[1] - 4} C${KNOT[0] + 10.4} ${KNOT[1] - 12} ${KNOT[0] + 6} ${KNOT[1] - 18} ${KNOT[0]} ${KNOT[1] - 20.4}`}
          fill="none"
          stroke="#ffe2b0"
          strokeWidth="0.7"
          opacity="0.6"
        />

        {/* Consoles de champignons, qui avancent sur l'image */}
        {SHELVES.map(([y, L], i) => (
          <g key={i}>
            <path d={shelf(y + 2.6, L)} fill="#000" opacity="0.4" />
            <path d={shelf(y, L)} fill="url(#ta-shelf)" stroke="#4a2408" strokeWidth="0.5" />
            <path d={shelf(y - 0.6, L * 0.74)} fill="none" stroke="#7a3a12" strokeWidth="0.5" opacity="0.7" />
            <path d={shelf(y - 1.1, L * 0.48)} fill="none" stroke="#5a2a0c" strokeWidth="0.5" opacity="0.7" />
          </g>
        ))}
      </symbol>

      {/* Le tronc couche, devant tout */}
      <symbol id="ta-log" viewBox="0 0 220 307">
        <path d={LOG} fill="#000" opacity="0.35" transform="translate(0 -3)" />
        <Bark b={BARK_L} clip="ta-logclip" />
        <path d={LOG} fill="url(#ta-log-shade)" />
        <path d={LOG_RIM} fill="none" stroke="#ffcf8a" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />

        {/* Coupe : ecorce, aubier clair, coeur, cernes, fentes */}
        <ellipse cx={END.cx} cy={END.cy} rx={END.rx} ry={END.ry} fill="#2a1a0e" stroke="#120904" strokeWidth="0.8" />
        <ellipse cx={END.cx + 0.4} cy={END.cy + 0.6} rx={END.rx - 2.4} ry={END.ry - 3.6} fill="#e8c48a" />
        <ellipse cx={END.cx + 0.6} cy={END.cy + 1.4} rx={END.rx - 4.4} ry={END.ry - 6} fill="url(#ta-heart)" />
        <path d={END_RINGS} fill="none" stroke="#8a5a2a" strokeWidth="0.45" opacity="0.55" />
        <path d={END_CHECKS} fill="none" stroke="#4a2a10" strokeWidth="0.7" strokeLinecap="round" opacity="0.6" />
        <ellipse cx={END.cx} cy={END.cy} rx={END.rx - 1} ry={END.ry - 1.4} fill="none" stroke="#ffe6b8" strokeWidth="0.5" opacity="0.5" />

        {/* Entaille : ombre, ecorce arrachee, liber roux, aubier clair */}
        <path d={BLAZE} fill="none" stroke="#000" strokeWidth="8" opacity="0.28" />
        <path d={BLAZE} fill="none" stroke="#24140a" strokeWidth="5.4" />
        <path d={BLAZE} fill="none" stroke="#6a3a1c" strokeWidth="2.8" />
        <path d={BLAZE} fill="none" stroke="#a24a1e" strokeWidth="1.2" />
        <path d={BLAZE} fill="url(#ta-sap)" />
        <g clipPath="url(#ta-blaze)">
          <path d={FIBERS} fill="none" stroke="#a87444" strokeWidth="0.4" opacity="0.4" />
          <path d={FULL} fill="url(#ta-grain)" opacity="0.3" />
          <path d={BLAZE} fill="none" stroke="#4a2410" strokeWidth="6" opacity="0.45" transform="translate(0 2.6)" />
          <path d={BLAZE} fill="none" stroke="#4a2410" strokeWidth="3" opacity="0.35" transform="translate(0 1.2)" />
          <path d={BLAZE} fill="none" stroke="#fff3d6" strokeWidth="2.2" opacity="0.45" transform="translate(0 -1.6)" />
        </g>
        <path d={CHIPS} fill="none" stroke="#7a4a1e" strokeWidth="0.6" strokeLinecap="round" opacity="0.6" />

        {/* Mousse, petits champignons, feuilles tombees */}
        <path d={MOSS[0]} fill="#2a3a12" />
        <path d={MOSS[1]} fill="#3d5218" />
        <path d={MOSS[2]} fill="#6a7e2a" />
        {[
          [150, logTop(150) - 1, 1],
          [160, logTop(160), 0.75],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>
            <path d="M-1.4 0 L-1 -6 H1 L1.4 0 Z" fill="#f1e2c4" stroke="#8a6a44" strokeWidth="0.4" />
            <path d="M-6 -5.4 C-5.4 -11 5.4 -11 6 -5.4 C3 -4.4 -3 -4.4 -6 -5.4 Z" fill="#a8341c" stroke="#5a1a0a" strokeWidth="0.5" />
            <path d="M-4.6 -7.4 C-2.6 -9.6 2.6 -9.6 4.6 -7.4" fill="none" stroke="#ffcf8a" strokeWidth="0.5" opacity="0.6" />
            <circle cx="-2.4" cy="-8" r="0.8" fill="#f6e6c8" />
            <circle cx="1.6" cy="-9" r="0.6" fill="#f6e6c8" />
            <circle cx="3.4" cy="-6.8" r="0.5" fill="#f6e6c8" />
          </g>
        ))}
        {GROUND.map(([x, y, a, s, c, id], i) => (
          <g key={`l${i}`} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <use href={`#${id}`} x="-11" y="-11" width="22" height="22" color={c} />
          </g>
        ))}
      </symbol>
    </>
  );
}

/** Le reflet ne passe que sur le bois (tronc debout, grande branche, tronc couche) */
const SHEEN_MASK = (() => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'><path d='${TRUNK} ${LOG} ${BRANCHES[0]}'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();

export function Automne({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ta">
      {/* L'image couvre toute la carte : la scene se construit dedans */}
      <Win x={0} y={0} w={220} h={307} className="ta-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ta-grade" />
      <Layer>
        <use href="#ta-air" />
      </Layer>
      <i className="ta-sun" />
      <Layer className="ta-depth">
        <use href="#ta-oaktree" />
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
      <Layer>
        <use href="#ta-log" />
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
      <Layer className="ta-bokeh">
        {BOKEH.map(([x, y, a, s, c, id], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <use href={`#${id}`} x="-11" y="-11" width="22" height="22" color={c} />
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
      <div className="ta-name fr-line" style={{ fontSize: fit(card.name, 1.25, 12, 0.8) }}>
        {card.name}
      </div>
      <div className="ta-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen ta-sheen" style={{ "--fr-mask": SHEEN_MASK } as CSSProperties} />
    </div>
  );
}
