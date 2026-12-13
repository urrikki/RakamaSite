import type { ReactElement, ReactNode } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rng, type Stop } from "../kit";
import "./gothique-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Gothique » (id vitrail), refaite le 2026-12-12.
// Avis : Urrikki 4/5 (« les losanges plus visibles et partout »), Sigeir 1/5
// (« il n'y a rien de gothique, c'est juste un peu violet »). Le theme passe donc
// par des objets, plus par une couleur : pierre noire et argent, sans violet.
// Theme : la galerie des gargouilles d'une cathedrale, la nuit. Emotion :
// l'inquietude, ces betes de pierre ne sont peut-etre pas en pierre.
//   - haut : arc brise a redents et crochets, croix a la pointe, deux roses de
//     vitrail (le rang, le jour), verre a losanges qui laisse voir l'image ;
//   - cotes : pinacles a fleches, lancettes eclairees, colonnettes ;
//   - bas : deux gargouilles accroupies sur la balustrade, pierre gravee de
//     losanges, nom en lettres de missel.
// Animation : les yeux des gargouilles s'allument, elles respirent, une aile
// fremit, la lune passe d'un losange a l'autre. Sous la souris, elles se
// reveillent : les ailes s'ouvrent.
// L'image couvre toute la carte. Version d'avant (palier NOIR du cadre
// gothic/) : commit 7ba06cf.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
/** Point ; un troisieme terme vrai en fait un angle vif */
type Pt = [number, number, 1?];

const f2 = (v: number) => v.toFixed(2);
const MIRROR = "translate(220 0) scale(-1 1)";

/** Courbe lisse qui passe par des points */
function trace(pts: Pt[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = b[2] ? [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3] : [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = c[2] ? [c[0] - (c[0] - b[0]) / 3, c[1] - (c[1] - b[1]) / 3] : [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C${f2(c1[0])} ${f2(c1[1])} ${f2(c2[0])} ${f2(c2[1])} ${f2(c[0])} ${f2(c[1])}`;
  }
  return closed ? `${d} Z` : d;
}

// ── Arc brise : deux arcs de rayon RAD, centres decales de DX
const CX = 110;
const XL = 14;
const SY = 158;
const AY = 13;
const HALF = CX - XL;
const RAD = ((SY - AY) ** 2 / HALF + HALF) / 2;
const DX = RAD - HALF;
const apexY = (d: number) => SY - Math.sqrt((RAD + d) ** 2 - DX * DX);

/** Point de l'arc gauche : t de 0 (naissance) a 1 (pointe), decale de d vers l'exterieur */
function arc(t: number, d = 0) {
  const r = RAD + d;
  const a = Math.PI + (Math.PI - Math.acos(-DX / r)) * t;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: CX + DX + r * c, y: SY + r * s, nx: c, ny: s, tx: -s, ty: c };
}
/** Arc entier decale de d, ouvert en bas */
const ogive = (d: number) => {
  const r = f2(RAD + d);
  return `M${f2(XL - d)} ${SY} A${r} ${r} 0 0 1 ${CX} ${f2(apexY(d))} A${r} ${r} 0 0 1 ${f2(220 - XL + d)} ${SY}`;
};

/** Ombre portee de l'arc et des contreforts sur l'image */
const SHADOW = `M${XL - 2} 250 V${SY} A${f2(RAD + 2)} ${f2(RAD + 2)} 0 0 1 ${CX} ${f2(apexY(2))} A${f2(RAD + 2)} ${f2(RAD + 2)} 0 0 1 ${220 - XL + 2} ${SY} V250`;

/** Redents : lobes entre des pointes tournees vers le perso */
const CUSP_T = [0.27, 0.52, 0.77];
const DEPTH = 9;
const CUSPS = CUSP_T.map((t) => arc(t, -DEPTH));
const FOILS = (() => {
  const left: [number, number][] = [[XL, SY], ...CUSPS.map((p) => [p.x, p.y] as [number, number]), [CX, AY]];
  const all = [...left, ...left.slice(0, -1).reverse().map(([x, y]) => [220 - x, y] as [number, number])];
  let d = `M${XL} ${SY}`;
  for (let i = 1; i < all.length; i++) {
    const [a, b] = [all[i - 1], all[i]];
    const c = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const edge = i === 1 || i === all.length - 1 || i === left.length - 1 || i === left.length;
    const s = edge ? 6.4 : DEPTH + 1;
    const rho = f2((c * c) / 4 / (2 * s) + s / 2);
    d += ` A${rho} ${rho} 0 0 1 ${f2(b[0])} ${f2(b[1])}`;
  }
  return d;
})();
/** Verre des ecoincons : tout ce qui est au-dessus de l'arc */
const GLASS = (() => {
  const d = 8;
  const r = f2(RAD + d);
  return `M0 0 H220 V${SY} H${f2(220 - XL + d)} A${r} ${r} 0 0 0 ${CX} ${f2(apexY(d))} A${r} ${r} 0 0 0 ${f2(XL - d)} ${SY} H0 Z`;
})();
/** Crochets : feuilles enroulees posees sur l'arc */
const CROCKETS = [0.14, 0.25, 0.36, 0.47, 0.58, 0.69, 0.8, 0.9].map((t) => arc(t, 8));

/** Frise sous la main courante : vingt petits arcs brises */
const FRIEZE_EDGE = `M0 264.6 ${Array.from({ length: 20 }, (_, i) => `C${f2(i * 11 + 0.6)} 261.6 ${f2(i * 11 + 2.6)} 259.6 ${f2(i * 11 + 5.5)} 258.4 C${f2(i * 11 + 8.4)} 259.6 ${f2(i * 11 + 10.4)} 261.6 ${f2(i * 11 + 11)} 264.6`).join(" ")}`;
const FRIEZE = `${FRIEZE_EDGE} V254 H0 Z`;

// ── Losanges : verriere a treillis de plomb
const LW = 11;
const LH = 15.5;
const lozenge = (cx: number, cy: number, k = 1) =>
  `M${f2(cx - (LW / 2) * k)} ${f2(cy)} L${f2(cx)} ${f2(cy - (LH / 2) * k)} L${f2(cx + (LW / 2) * k)} ${f2(cy)} L${f2(cx)} ${f2(cy + (LH / 2) * k)} Z`;
const TILE_X = 4;
const TILE_Y = 3;
const PANES = (() => {
  const r = rng(77);
  const tint = () => {
    const v = r();
    if (v < 0.14) return "rgba(190,208,240,0.3)";
    if (v < 0.36) return "rgba(104,126,170,0.34)";
    if (v < 0.48) return "rgba(34,60,134,0.5)";
    if (v < 0.78) return "rgba(18,24,42,0.48)";
    return "rgba(8,10,20,0.6)";
  };
  const grid = Array.from({ length: TILE_Y * 2 }, () => Array.from({ length: TILE_X }, tint));
  const out: { d: string; c: string }[] = [];
  for (let j = 0; j <= TILE_Y * 2; j++)
    for (let i = 0; i <= TILE_X; i++) {
      const odd = j % 2;
      out.push({ d: lozenge((i + (odd ? 0.5 : 0)) * LW, (j * LH) / 2), c: grid[j % (TILE_Y * 2)][i % TILE_X] });
    }
  return out;
})();
/** Losanges qui prennent la lune : six bandes, de gauche a droite (loin de l'arc, des roses et des fleches) */
const MOONLIT = (() => {
  const r = rng(31);
  const bands = Array.from({ length: 6 }, () => "");
  for (let j = 0; j <= 18; j++)
    for (let i = 0; i <= 20; i++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * LW;
      const y = (j * LH) / 2;
      const sx = Math.min(x, 220 - x);
      const free = Math.hypot(sx - CX - DX, y - SY) > RAD + 14 && Math.hypot(sx - 28.5, y - 29) > 28 && (sx > 17 || y < 40);
      if (free && r() > 0.4) bands[Math.min(5, Math.floor(x / 37))] += lozenge(x, y, 0.94);
    }
  return bands;
})();

// ── Gargouille accroupie, tournee vers la droite (repere 120 x 120, rebord a y 112)
const BEAST: Record<"tail" | "torso" | "leg" | "arm" | "wing" | "head" | "horn" | "ear", Pt[]> = {
  tail: [[30, 104], [20, 108], [10, 106], [3, 110], [1, 118], [6, 124], [12, 121, 1], [9, 119], [6, 116], [10, 112], [22, 114], [34, 112]],
  torso: [[78, 46], [66, 41], [54, 45], [41, 55], [32, 69], [27, 86], [28, 101], [36, 111], [56, 111], [66, 98], [73, 82], [82, 66], [86, 56]],
  leg: [[29, 96], [40, 83], [56, 73], [68, 70], [75, 75], [72, 86], [65, 97], [62, 104], [70, 107], [78, 113, 1], [64, 112.5], [46, 112.5], [44, 106], [40, 109], [31, 107]],
  arm: [[57, 51], [67, 47], [77, 53], [86, 66], [91, 79], [91, 92], [93, 102], [100, 107], [105, 115, 1], [99, 112], [97, 118, 1], [93, 112.5], [89, 118, 1], [86, 111], [83, 101], [81, 89], [76, 79], [66, 71], [58, 62]],
  wing: [[56, 50], [50, 33], [41, 18], [33, 8], [33, -3, 1], [27, 7], [15, 12], [1, 25, 1], [11, 38], [-3, 53, 1], [10, 63], [1, 81, 1], [16, 83], [15, 100, 1], [27, 90], [38, 74], [48, 62]],
  head: [[74, 52], [69, 41], [72, 31], [80, 25], [90, 24], [98, 27], [103, 32, 1], [101, 35], [106, 37], [112, 37], [116, 42], [113, 47], [108, 47], [106, 55, 1], [102, 48], [94, 47], [89, 49], [93, 57], [98, 59], [100, 53, 1], [103, 60], [108, 63], [111, 71, 1], [102, 68], [96, 74, 1], [92, 67], [82, 61]],
  horn: [[77, 30], [72, 18], [61, 10], [48, 10, 1], [62, 4], [77, 9], [87, 19], [88, 27]],
  ear: [[76, 36], [66, 31], [54, 31, 1], [64, 41], [76, 46]],
};
const BONES: Pt[][] = [
  [[33, 8], [18, 14], [1, 25]],
  [[32, 9], [14, 27], [-3, 53]],
  [[33, 10], [18, 40], [1, 81]],
  [[34, 12], [24, 52], [15, 100]],
];
const SKIN = ["#d3dae8", "#6a7285", "#39404e", "#1c2029"];
const SKIN_WING = ["#b4bccc", "#424958", "#2a2f3a", "#171a21"];
const SKIN_BACK = ["#626a7c", "#2b303b", "#1b1f27", "#101218"];
const SHIFT = [
  [0, 0],
  [-1.5, 1.2],
  [-4, 3.4],
  [-8, 7],
];

/** Traits de ciseau : cotes, plis, doigts ; un creux noir et son arete claire */
function Chisel({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#050609" strokeWidth="1.5" />
      <path d={d} stroke="#9aa4b7" strokeWidth="0.6" transform="translate(0.7 0.7)" />
    </g>
  );
}

/** Volume : la meme forme, decalee quatre fois, du liseré de lune a l'ombre */
function Volume({ k, skin = SKIN }: { k: keyof typeof BEAST; skin?: string[] }) {
  const d = trace(BEAST[k]);
  return (
    <>
      <g clipPath={`url(#gq-c-${k})`}>
        {SHIFT.map(([x, y], i) => (
          <path key={i} d={d} fill={skin[i]} transform={`translate(${x} ${y})`} />
        ))}
        <rect x="-12" y="-12" width="140" height="140" fill="url(#gq-grain)" opacity="0.6" />
      </g>
      <path d={d} fill="none" stroke="#050609" strokeWidth="0.9" />
    </>
  );
}

/** Grain de pierre, calcule une seule fois en image */
const GRAIN = `data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><filter id='n' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='0.62' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0.01  0 0 0 0 0.03  0 0 0 2.6 -1.15'/></filter><rect width='96' height='96' filter='url(#n)'/></svg>",
)}`;

const STONE: Stop[] = [
  [0, "#3d4350"],
  [0.14, "#1b1e26"],
  [0.3, "#0d0f14"],
  [0.46, "#2c313c"],
  [0.6, "#12141a"],
  [0.78, "#262a34"],
  [1, "#0a0b0f"],
];
const SILVER: Stop[] = [
  [0, "#f4f7fd"],
  [0.2, "#aab3c5"],
  [0.38, "#e2e8f3"],
  [0.55, "#6d7689"],
  [0.72, "#c3cad9"],
  [0.88, "#596173"],
  [1, "#a3acbd"],
];

function Both({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform={MIRROR}>{children}</g>
    </>
  );
}

/** Rose de vitrail : douze lancettes autour du disque qui porte le chiffre */
function Rose() {
  const n = 12;
  const P = (r: number, a: number) => `${f2(r * Math.cos(a))} ${f2(r * Math.sin(a))}`;
  const w = (Math.PI / n) * 0.76;
  return (
    <>
      <circle r="23.4" fill="#000" opacity="0.4" />
      <circle r="22" fill="url(#gq-stone)" stroke="#040508" strokeWidth="0.8" />
      <circle r="20.9" fill="none" stroke="url(#gq-silver)" strokeWidth="1.1" />
      {Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n - Math.PI / 2;
        return (
          <path
            key={i}
            d={`M${P(12.6, a - w * 0.86)} L${P(16.4, a - w)} A3.25 3.25 0 0 1 ${P(16.4, a + w)} L${P(12.6, a + w * 0.86)} A12.6 12.6 0 0 0 ${P(12.6, a - w * 0.86)} Z`}
            fill={i % 3 === 0 ? "url(#gq-ruby)" : "url(#gq-night)"}
            stroke="#040508"
            strokeWidth="0.7"
          />
        );
      })}
      {Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) * 2 * Math.PI) / n - Math.PI / 2;
        return <circle key={i} cx={f2(19 * Math.cos(a))} cy={f2(19 * Math.sin(a))} r="0.8" fill="#dfe6f3" />;
      })}
      <circle r="12.1" fill="#07080c" stroke="url(#gq-silver)" strokeWidth="1.2" />
    </>
  );
}

/** Contrefort de gauche : pinacle, lancette, chapiteau, trois colonnettes */
function Pier() {
  return (
    <>
      <rect x="0" y="150" width="14.6" height="100" fill="#07080b" />
      {[
        [0.6, 3.6],
        [4.7, 5.2],
        [10.4, 3.6],
      ].map(([x, w]) => (
        <rect key={x} x={x} y="164" width={w} height="76" fill="url(#gq-shaft)" />
      ))}
      <rect x="-1" y="200.4" width="16" height="3.4" rx="1.6" fill="url(#gq-roll)" stroke="#040508" strokeWidth="0.6" />
      <rect x="-1" y="236.6" width="16" height="3.4" rx="1.6" fill="url(#gq-roll)" stroke="#040508" strokeWidth="0.6" />
      <rect x="-1" y="240" width="17.4" height="9" fill="url(#gq-stone)" stroke="#040508" strokeWidth="0.6" />
      {/* Chapiteau a feuilles */}
      <path d="M1 166 C1.4 161 -1 158 -1 154 H17.4 C17 158 14 161 13.6 166 Z" fill="url(#gq-stone)" stroke="#040508" strokeWidth="0.6" />
      {[2.2, 7.4, 12.6].map((x) => (
        <path key={x} d={`M${x} 165 C${x - 2.6} 161 ${x - 1.8} 157.4 ${x} 156 C${x + 1.8} 157.4 ${x + 2.6} 161 ${x} 165 Z`} fill="#4a5262" stroke="url(#gq-silver)" strokeWidth="0.55" />
      ))}
      <rect x="-1" y="150.6" width="19" height="3.6" fill="url(#gq-roll)" stroke="#040508" strokeWidth="0.6" />
      {/* Pile et lancette eclairee */}
      <rect x="1" y="102" width="12.4" height="48.6" fill="url(#gq-stone)" stroke="#040508" strokeWidth="0.6" />
      <path d="M4.2 147 V118.5 Q4.4 112.6 7.2 109.4 Q10 112.6 10.2 118.5 V147 Z" fill="url(#gq-lancet)" stroke="#040508" strokeWidth="0.9" />
      <path d="M7.2 111 V147 M4.2 127 H10.2 M4.2 137 H10.2" stroke="#040508" strokeWidth="0.7" />
      <path d="M1.5 103 V150 M12.9 103 V150" stroke="url(#gq-silver)" strokeWidth="0.5" opacity="0.8" />
      {/* Fleche, crochets, gable */}
      <path d="M2.6 98 L7.2 54 L11.8 98 Z" fill="url(#gq-spire)" stroke="#040508" strokeWidth="0.6" />
      {[90, 82, 74, 66].map((y) => {
        const h = ((y - 54) / 44) * 4.6;
        return (
          <g key={y} fill="#8d96a9" stroke="#040508" strokeWidth="0.4">
            <path d={`M${f2(7.2 - h)} ${y + 1.6} q-3.2 -0.2 -2.6 -3 q1.8 0.2 2.8 1.2 Z`} />
            <path d={`M${f2(7.2 + h)} ${y + 1.6} q3.2 -0.2 2.6 -3 q-1.8 0.2 -2.8 1.2 Z`} />
          </g>
        );
      })}
      <path d="M-0.6 107 L7.2 88 L15 107 Z" fill="url(#gq-stone)" stroke="url(#gq-silver)" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M7.2 96.6 a2 2 0 0 1 1.9 2.6 a2 2 0 1 1 -1.9 3 a2 2 0 1 1 -1.9 -3 a2 2 0 0 1 1.9 -2.6 Z" fill="#040508" />
      <path d="M7.2 45.6 V56 M4.2 49.4 H10.2" stroke="#040508" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M7.2 45.8 V55.6 M4.4 49.4 H10" stroke="url(#gq-silver)" strokeWidth="1.4" strokeLinecap="round" />
    </>
  );
}

export function GothiqueDefs(): ReactElement {
  return (
    <>
      <linearGradient id="gq-stone" x1="0" y1="0.1" x2="1" y2="0.9">
        <Stops s={STONE} />
      </linearGradient>
      <linearGradient id="gq-ring" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="200" y2="170">
        <Stops s={STONE} />
      </linearGradient>
      <linearGradient id="gq-silver" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="26" y2="18" spreadMethod="reflect">
        <Stops s={SILVER} />
      </linearGradient>
      <linearGradient id="gq-shaft" x1="0" x2="1" y1="0" y2="0">
        <Stops s={[[0, "#040508"], [0.2, "#4b5364"], [0.36, "#d6dcea"], [0.5, "#5b6477"], [0.78, "#171a21"], [1, "#040508"]]} />
      </linearGradient>
      <linearGradient id="gq-roll" x1="0" x2="0" y1="0" y2="1">
        <Stops s={[[0, "#8b94a7"], [0.22, "#e4e9f4"], [0.5, "#5b6477"], [1, "#0c0e13"]]} />
      </linearGradient>
      <linearGradient id="gq-spire" x1="0" x2="1" y1="0" y2="0">
        <Stops s={[[0, "#2c313c"], [0.46, "#a9b2c4"], [0.52, "#12141a"], [1, "#2a2f3a"]]} />
      </linearGradient>
      <linearGradient id="gq-lancet" x1="0" x2="0" y1="0" y2="1">
        <Stops s={[[0, "#f2f6ff"], [0.4, "#9db6e4"], [1, "#2c437c"]]} />
      </linearGradient>
      <radialGradient id="gq-night" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="20">
        <Stops s={[[0.58, "#dbe6fb"], [0.77, "#6f8dcb"], [1, "#1c2f66"]]} />
      </radialGradient>
      <radialGradient id="gq-ruby" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="20">
        <Stops s={[[0.58, "#ffc9c4"], [0.77, "#c4283f"], [1, "#4d0717"]]} />
      </radialGradient>
      <linearGradient id="gq-wall" x1="0" x2="0" y1="0" y2="1">
        <Stops s={[[0, "rgba(8,10,18,0.16)"], [1, "rgba(5,6,10,0.4)"]]} />
      </linearGradient>
      {/* Calme derriere le nom */}
      <radialGradient id="gq-hush" cx="0.5" cy="0.52" r="0.5">
        <Stops s={[[0, "rgba(5,6,11,0.9)"], [0.6, "rgba(5,6,11,0.74)"], [1, "rgba(5,6,11,0)"]]} />
      </radialGradient>

      <pattern id="gq-grain" width="48" height="48" patternUnits="userSpaceOnUse">
        <image href={GRAIN} width="48" height="48" />
      </pattern>
      <pattern id="gq-glass" width={TILE_X * LW} height={TILE_Y * LH} patternUnits="userSpaceOnUse">
        {PANES.map((p, i) => (
          <path key={i} d={p.d} fill={p.c} />
        ))}
        {PANES.map((p, i) => (
          <path key={i} d={p.d} fill="none" stroke="#05060a" strokeWidth="1.7" />
        ))}
        {PANES.map((p, i) => (
          <path key={i} d={p.d} fill="none" stroke="#aeb8cb" strokeWidth="0.6" transform="translate(-0.2 -0.3)" />
        ))}
      </pattern>
      {/* Haut et cotes : verre, arc, roses, contreforts */}
      <g id="gq-facade">
        <path d={GLASS} fill="url(#gq-glass)" />
        {[34, 30, 26, 22, 18, 14].map((w) => (
          <path key={w} d={SHADOW} fill="none" stroke="#000" strokeWidth={w} opacity="0.075" />
        ))}
        {[...CROCKETS, ...CROCKETS.map((p) => ({ ...p, x: 220 - p.x, nx: -p.nx, tx: -p.tx }))].map((p, i) => (
          <path
            key={i}
            d="M-2 -0.6 C-2.3 2.6 -0.6 4.7 2 5 C4.5 5.2 5.6 3.2 4.5 1.8 C3.7 0.9 2.5 1.5 2.8 2.6 C1.7 2.3 1.3 1 1.8 -0.6 Z"
            transform={`matrix(${f2(p.tx * 1.35)} ${f2(p.ty * 1.35)} ${f2(p.nx * 1.35)} ${f2(p.ny * 1.35)} ${f2(p.x)} ${f2(p.y)})`}
            fill="#6b7487"
            stroke="#040508"
            strokeWidth="0.5"
          />
        ))}
        <path d={`${ogive(8)} Z ${FOILS} Z`} fillRule="evenodd" fill="url(#gq-ring)" />
        <path d={`${ogive(8)} Z ${FOILS} Z`} fillRule="evenodd" fill="url(#gq-grain)" opacity="0.7" />
        <path d={ogive(8)} fill="none" stroke="#040508" strokeWidth="0.8" />
        <path d={ogive(7)} fill="none" stroke="url(#gq-silver)" strokeWidth="1" />
        <path d={ogive(5.3)} fill="none" stroke="#040508" strokeWidth="1.5" />
        <path d={ogive(3.4)} fill="none" stroke="#4d5566" strokeWidth="2" />
        <path d={ogive(3.9)} fill="none" stroke="url(#gq-silver)" strokeWidth="0.7" />
        <path d={ogive(1.4)} fill="none" stroke="#040508" strokeWidth="1.3" />
        <Both>
          {CUSP_T.map((t) => {
            const [a, b, c] = [arc(t - 0.05, -0.8), arc(t + 0.05, -0.8), arc(t, -6)];
            return <path key={t} d={trace([[a.x, a.y, 1], [b.x, b.y, 1], [c.x, c.y, 1]])} fill="#040508" stroke="#7a8396" strokeWidth="0.5" />;
          })}
        </Both>
        <path d={FOILS} fill="none" stroke="#040508" strokeWidth="2.4" />
        <path d={FOILS} fill="none" stroke="url(#gq-silver)" strokeWidth="1.1" />
        <Both>
          {CUSPS.map((p) => (
            <g key={p.x}>
              <circle cx={f2(p.x - p.nx * 0.6)} cy={f2(p.y - p.ny * 0.6)} r="2.2" fill="#8d96a9" stroke="#040508" strokeWidth="0.7" />
              <circle cx={f2(p.x - p.nx * 0.6 - 0.6)} cy={f2(p.y - p.ny * 0.6 - 0.7)} r="0.8" fill="#fff" />
            </g>
          ))}
          <g transform="translate(28.5 29)">
            <Rose />
          </g>
          <Pier />
        </Both>
        {/* Croix a la pointe de l'arc */}
        <g transform="translate(110 13.5)">
          <path d="M0 -11.5 V12 M-8.6 -2.6 H8.6" stroke="#040508" strokeWidth="5.4" strokeLinecap="round" />
          <path d="M0 -11.2 V11.6 M-8.2 -2.6 H8.2" stroke="#596274" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M0 -11.2 V11.6 M-8.2 -2.6 H8.2" stroke="url(#gq-silver)" strokeWidth="1.5" strokeLinecap="round" />
          <circle cy="-2.6" r="3.1" fill="#07080c" stroke="url(#gq-silver)" strokeWidth="1" />
          <circle cy="-2.6" r="1.4" fill="#c4283f" />
        </g>
      </g>

      {/* Bas : balustrade, frise d'arcs brises, meme verriere qu'en haut */}
      <g id="gq-rail">
        <rect x="0" y="254" width="220" height="53" fill="url(#gq-glass)" />
        <rect x="0" y="254" width="220" height="53" fill="url(#gq-wall)" />
        <rect x="0" y="254" width="220" height="53" fill="url(#gq-hush)" />
        <path d={FRIEZE} fill="#1b1e26" stroke="#040508" strokeWidth="1.6" strokeLinejoin="round" />
        <path d={FRIEZE} fill="url(#gq-grain)" opacity="0.7" />
        <path d={FRIEZE_EDGE} fill="none" stroke="url(#gq-silver)" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="0" y="248" width="220" height="4.4" fill="url(#gq-roll)" />
        <rect x="0" y="252.4" width="220" height="1.6" fill="#040508" />
        <rect x="0" y="254" width="220" height="2.2" fill="#4d5566" />
        <rect x="0" y="256.2" width="220" height="1" fill="#040508" />
        <rect x="0" y="303.6" width="220" height="0.9" fill="#040508" />
        <rect x="0" y="304.5" width="220" height="2.5" fill="url(#gq-roll)" />
      </g>

      {(Object.keys(BEAST) as (keyof typeof BEAST)[]).map((k) => (
        <clipPath key={k} id={`gq-c-${k}`}>
          <path d={trace(BEAST[k])} />
        </clipPath>
      ))}
      <g id="gq-wing2">
        <Volume k="wing" skin={SKIN_BACK} />
      </g>
      <g id="gq-body">
        <Volume k="tail" />
        <Volume k="torso" />
        <Chisel d="M60 68 q9 3 13 10 M55 75 q9 4 12 11 M50 83 q8 4 10 10" />
      </g>
      <g id="gq-wing">
        <Volume k="wing" skin={SKIN_WING} />
        {BONES.map((b, i) => (
          <g key={i} fill="none" strokeLinecap="round">
            <path d={trace(b, false)} stroke="#050609" strokeWidth="2.8" />
            <path d={trace(b, false)} stroke="#a3acbd" strokeWidth="1.1" />
          </g>
        ))}
      </g>
      <g id="gq-limbs">
        <Volume k="leg" />
        <Chisel d="M41 92 q11 -10 24 -13 M66 108 q3 1 5 3" />
        <Volume k="arm" />
        <Chisel d="M72 60 q7 7 10 15 M95 105 l3 5 M90 106 l1 5" />
      </g>
      <g id="gq-head">
        <path d={trace([[88, 49], [101, 47], [109, 47], [105, 61], [95, 59]])} fill="#030406" />
        <Volume k="horn" />
        <Volume k="head" />
        <Volume k="ear" />
        <path d={trace([[83, 34], [91, 31], [100, 34], [95, 39], [87, 39]])} fill="#030406" />
        <path d="M110 40 q2 -0.6 2.6 1.2" stroke="#030406" strokeWidth="1.2" fill="none" />
        <Chisel d="M84 29 q7 -2 13 1 M83 47 q2 8 9 12 M104 39 q-2 3 -5 4" />
      </g>
    </>
  );
}

/** Une partie de la bete, dans sa boite de 140 x 140 */
function Part({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg className={`gq-part ${className}`} viewBox="-14 -14 140 140" aria-hidden>
      <use href={`#${id}`} />
    </svg>
  );
}

/** Bete de gauche ; celle de droite est son reflet, en retard d'un souffle */
function Gargoyle({ right }: { right?: boolean }) {
  return (
    <div className={`gq-beast${right ? " is-right" : ""}`}>
      <div className="gq-land">
        <div className="gq-open2">
          <Part id="gq-wing2" />
        </div>
        <Part id="gq-body" />
        <div className="gq-open">
          <Part id="gq-wing" className="gq-flap" />
        </div>
        <Part id="gq-limbs" />
        <div className="gq-head">
          <Part id="gq-head" />
          <i className="gq-eye" />
        </div>
      </div>
    </div>
  );
}

function rose(rank: number | null | undefined): { text: string; size: string } {
  if (!rank) return { text: "5k+", size: "0.95em" };
  if (rank < 100) return { text: `#${rank}`, size: "1em" };
  if (rank < 1000) return { text: `#${rank}`, size: "0.84em" };
  return { text: String(rank), size: "0.84em" };
}

export function Gothique({ card, day }: P) {
  const rank = rose(card.rank);
  return (
    <div className="sk sk-gq">
      <Win x={0} y={0} w={220} h={307} className="gq-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="gq-dusk" />
      <i className="gq-fog" />
      <Layer>
        <use href="#gq-facade" />
      </Layer>
      {MOONLIT.map((d, i) => (
        <svg key={i} className="fr-layer gq-moon" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden style={{ animationDelay: `${2 + i * 0.55}s` }}>
          <path d={d} fill="#dfe9ff" />
        </svg>
      ))}
      <Layer>
        <use href="#gq-rail" />
      </Layer>
      <Gargoyle />
      <Gargoyle right />
      <div className="gq-rank" title="Rang de favori AniList" style={{ fontSize: rank.size }}>
        {rank.text}
      </div>
      <div className="gq-day" title={`Jour ${day} sur 7`}>
        J{day}
      </div>
      <div className="gq-name fr-line" style={{ fontSize: fit(card.name, 2.35, 17, 1.3) }}>
        {card.name}
      </div>
      <div className="gq-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
