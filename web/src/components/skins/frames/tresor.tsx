import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, frameMask, rankTxt, rng } from "./kit";
import "./tresor.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tresor des rois » (id epiphanie), version 4 du 2026-12-09.
// On garde l'idee qui plaisait (les armoiries) et on lui donne vie.
// Theme : le blason d'un roi pose sur son tresor. Emotion : la richesse,
// l'or qui brille a la lueur des bougies.
// Elements qui vont ensemble :
//   - le velours bleu roi seme de lys d'or, ou passe une vague de lumiere ;
//   - l'ecu borde d'or et cloute, ou se loge le perso (l'image couvre
//     toute la carte : le joueur la reduit pour la faire entrer dans l'ecu) ;
//   - la couronne royale fermee : bandeau bombe borde de perles, pierres
//     serties, croix et fleurs de lys, arches perlees, globe et croix, sur
//     un bonnet de velours rouge. Le rang est sur la plaque emaillee ;
//   - les lambrequins rouges et or qui ondulent de part et d'autre ;
//   - deux tas de tresor dans les coins du bas : pieces frappees d'un lys
//     (tranche cannelee, rebord, relief), piles, pieces debout, pierres
//     taillees et rang de perles. Une poussiere d'or en monte ;
//   - la banderole cramoisie qui porte le nom et l'anime.
// Animation : lumiere sur les lys, eclats sur les pierres et les pieces,
// poussiere d'or qui monte, lambrequins qui ondulent, reflet de l'or qui
// suit la souris.
// Ancienne version : frames/archive/tresor-v3.tsx (image dans l'ecu fixe).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f2 = (n: number) => n.toFixed(2);

const SHIELD = "M28 54 H192 V150 C192 204 154 236 110 250 C66 236 28 204 28 150 Z";
const MASK = frameMask(SHIELD);
const RIBBON = "M18 258 L38 252 Q110 270 182 252 L202 258 L194 271 L202 284 L182 282 Q110 300 38 282 L18 284 L26 271 Z";
const FLEUR =
  "M0 -6 C2.4 -3.4 2.4 -0.6 0 1.4 C-2.4 -0.6 -2.4 -3.4 0 -6 Z M-1 1.4 C-3 -1 -6 -1 -5.4 1.6 C-4.6 3 -3 2 -2 1.6 Z M1 1.4 C3 -1 6 -1 5.4 1.6 C4.6 3 3 2 2 1.6 Z M-3 2.6 H3 V3.6 H-3 Z M-0.8 3.6 H0.8 L0 6 Z";
/** Lambrequin : volutes qui descendent le long de l'ecu (cote gauche, miroir a droite) */
const MANTLE =
  "M46 48 C20 52 8 72 14 96 C18 112 30 110 30 100 C30 90 20 92 22 84 C26 70 36 74 32 88 C40 76 38 64 46 60 Z M14 104 C4 128 6 158 18 178 C26 190 36 184 32 172 C28 162 20 168 18 158 C16 140 28 136 30 150 C34 132 26 118 14 104 Z M20 188 C14 206 20 224 34 234 C42 238 46 230 40 224 C34 218 30 224 28 216 C26 206 34 204 38 212 C38 198 30 192 20 188 Z";
const GLINT = "M0 -5 Q0.5 -0.5 5 0 Q0.5 0.5 0 5 Q-0.5 0.5 -5 0 Q-0.5 -0.5 0 -5 Z";
/** Croix pattee, posee sur sa base en (0, 0), haute de 12.6 */
const CROSS =
  "M-1.2 -8.2 Q-1.6 -11 -3.2 -12.6 H3.2 Q1.6 -11 1.2 -8.2 Q4 -8.6 5.6 -10.2 V-3.8 Q4 -5.4 1.2 -5.8 Q1.6 -2.2 3.2 0 H-3.2 Q-1.6 -2.2 -1.2 -5.8 Q-4 -5.4 -5.6 -3.8 V-10.2 Q-4 -8.6 -1.2 -8.2 Z";

/** Point d'une courbe de Bezier cubique */
function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}
/** Point d'une courbe de Bezier quadratique */
function quad(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}
/** Octogone inscrit dans une ellipse (taille d'une pierre) */
const octo = (rx: number, ry: number) =>
  "M" +
  Array.from({ length: 8 }, (_, k) => {
    const a = ((22.5 + k * 45) * Math.PI) / 180;
    return `${f2(Math.cos(a) * rx)} ${f2(Math.sin(a) * ry)}`;
  }).join(" L") +
  " Z";

/** Clous d'or le long de la bordure de l'ecu (flanc droit puis courbe, et leur miroir) */
const STUDS: Pt[] = (() => {
  const right: Pt[] = [[192, 78], [192, 104], [192, 130]];
  for (const t of [0.12, 0.38, 0.64, 0.88]) right.push(cubic([192, 150], [192, 204], [154, 236], [110, 250], t));
  return [...right, ...right.map(([x, y]) => [220 - x, y] as Pt)];
})();

// ── Couronne royale fermee ──────────────────────────────────
/** Bandeau : cylindre vu de face, ses bords se bombent vers le bas au milieu */
const bandTop = (x: number) => 46 + 5 * (1 - ((x - 110) / 66) ** 2);
const BAND_H = 12.5;
const BAND = `M44 46 Q110 56 176 46 V${46 + BAND_H} Q110 ${56 + BAND_H} 44 ${46 + BAND_H} Z`;
/** Perles des deux bords du bandeau */
const RIM_PEARLS: Pt[] = (() => {
  const out: Pt[] = [];
  for (let i = 0; i <= 22; i++) {
    const x = 45.5 + i * (129 / 22);
    out.push([x, bandTop(x) + 0.4], [x, bandTop(x) + BAND_H - 0.4]);
  }
  return out;
})();
/** Pierres serties du bandeau (le milieu porte la plaque du rang) */
const BAND_GEMS: [number, string][] = [[61, "ze-ruby"], [83, "ze-sapph"], [137, "ze-sapph"], [159, "ze-ruby"]];
const PLAQUE: Pt = [110, bandTop(110) + BAND_H / 2];
/** Fleurons sur le bandeau : x, type, largeur apparente (les cotes fuient) */
const FLEURONS: [number, "lys" | "croix", number][] = [
  [48, "lys", 0.5], [66, "croix", 0.78], [88, "lys", 1], [110, "croix", 1], [132, "lys", 1], [154, "croix", 0.78], [172, "lys", 0.5],
];
/** Arches perlees qui montent des croix vers le globe */
const ORB: Pt = [110, 16];
const ARCH_L: [Pt, Pt, Pt, Pt] = [[66, bandTop(66) - 12.2], [66, 20], [92, 14], [110, 21.5]];
const ARCH_R: [Pt, Pt, Pt, Pt] = [[154, bandTop(154) - 12.2], [154, 20], [128, 14], [110, 21.5]];
const archD = (a: [Pt, Pt, Pt, Pt]) => `M${a[0][0]} ${f2(a[0][1])} C${a[1][0]} ${a[1][1]} ${a[2][0]} ${a[2][1]} ${a[3][0]} ${a[3][1]}`;
const ARCHES = [archD(ARCH_L), archD(ARCH_R), `M110 ${f2(bandTop(110) - 12.2)} V21.5`];
const ARCH_PEARLS: Pt[] = [
  ...[0.14, 0.3, 0.46, 0.62, 0.78].flatMap((t) => [cubic(...ARCH_L, t), cubic(...ARCH_R, t)]),
  ...[25, 29, 33].map((y) => [110, y] as Pt),
];
const CAP = "M48 47 C48 25 78 17 110 17 C142 17 172 25 172 47 Z";

// ── Tresor ──────────────────────────────────────────────────
/** Cannelures de la tranche d'une piece (rayon 10, vue a 42 %) */
const REEDS = Array.from({ length: 21 }, (_, i) => {
  const x = -9.2 + i * 0.92;
  const y = 4.2 * Math.sqrt(1 - (x / 10) ** 2);
  return `M${f2(x)} ${f2(y)} V${f2(y + 2.4)}`;
}).join(" ");
const EDGE = "M-10 0 V2.4 A10 4.2 0 0 0 10 2.4 V0 A10 4.2 0 0 1 -10 0 Z";
/** Grenetis d'une piece vue de face */
const BEADS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return `M${f2(Math.cos(a) * 7.6 - 0.45)} ${f2(Math.sin(a) * 7.6)} a0.45 0.45 0 1 0 0.9 0 a0.45 0.45 0 1 0 -0.9 0`;
}).join(" ");

type Piece = { k: "a" | "b" | "c" | "gem"; x: number; y: number; s: number; tilt: number; gem?: string; key: number };
const GEM_IDS = ["ze-ruby", "ze-emer", "ze-sapph"];
/** Un tas : pieces du fond, pile, pieces du devant, pieces debout, pierres */
function pile(cx: number, dir: 1 | -1, seed: number, stack: Pt, n: number): Piece[] {
  const r = rng(seed);
  const out: Piece[] = [];
  for (let i = 0; i < 20; i++) {
    const h = r();
    const y = 260 + h * 30;
    out.push({ k: "b", x: cx + dir * r() * (10 + h * 30) - dir * 4, y, s: 0.42 + r() * 0.14, tilt: (r() - 0.5) * 44, key: y });
  }
  for (let i = 0; i < 12; i++) {
    const h = r();
    const y = 286 + h * 20;
    out.push({ k: "a", x: cx + dir * r() * (18 + h * 34) - dir * 6, y, s: 0.6 + r() * 0.2, tilt: (r() - 0.5) * 36, key: y });
  }
  for (let i = 0; i < n; i++) {
    out.push({ k: i === n - 1 ? "a" : "b", x: stack[0] + (r() - 0.5) * 1.2, y: stack[1] - i * 2.1, s: 0.56, tilt: (r() - 0.5) * 4, key: stack[1] + i * 0.01 });
  }
  out.push({ k: "c", x: cx + dir * 12, y: 266, s: 0.68, tilt: dir * -14, key: 271 });
  out.push({ k: "c", x: cx + dir * 32, y: 288, s: 0.52, tilt: dir * 12, key: 292 });
  for (let i = 0; i < 3; i++) {
    const y = 272 + r() * 24;
    out.push({ k: "gem", x: cx + dir * r() * 36, y, s: 0.8 + r() * 0.4, tilt: (r() - 0.5) * 40, gem: GEM_IDS[(i + seed) % 3], key: y + 0.5 });
  }
  return out.sort((a, b) => a.key - b.key);
}
const PILE_X = [8, 212];
const PILES = [pile(8, 1, 61, [44, 304], 7), pile(212, -1, 1066, [178, 302], 8)];
/** Rang de perles qui deborde de chaque tas */
const STRANDS: Pt[][] = [
  Array.from({ length: 19 }, (_, i) => quad([-2, 266], [10, 292], [40, 296], i / 18)),
  Array.from({ length: 17 }, (_, i) => quad([222, 272], [210, 296], [184, 298], i / 16)),
];
/** Eclats : pierres de la couronne, globe, puis pieces du devant */
const GLINTS: Pt[] = [
  ...BAND_GEMS.map(([x]) => [x + 1.5, bandTop(x) + 5] as Pt),
  [ORB[0] - 2, ORB[1] - 2],
  [110, bandTop(110) - 7],
  ...PILES.flatMap((p) => p.filter((c) => c.k === "a" && c.y > 290).slice(-3).map((c) => [c.x - 2, c.y - 1] as Pt)),
];

/** Poussiere d'or qui monte des tas */
const MOTES = (() => {
  const r = rng(1066);
  return Array.from({ length: 16 }, (_, i) => ({
    x: i % 2 ? 182 + r() * 32 : 6 + r() * 32,
    y: 290 - r() * 14,
    s: 0.5 + r() * 0.8,
    t: 5 + r() * 4,
    d: -r() * 9,
    w: (r() - 0.5) * 12,
  }));
})();

/** Pierre taillee : culasse sombre, table claire, facettes, reflet */
function Gem({ x, y, rx, ry, fill, tilt = 0 }: { x: number; y: number; rx: number; ry: number; fill: string; tilt?: number }) {
  const out = octo(rx, ry);
  const table = octo(rx * 0.55, ry * 0.55);
  const facets = Array.from({ length: 8 }, (_, k) => {
    const a = ((22.5 + k * 45) * Math.PI) / 180;
    return `M${f2(Math.cos(a) * rx * 0.55)} ${f2(Math.sin(a) * ry * 0.55)} L${f2(Math.cos(a) * rx)} ${f2(Math.sin(a) * ry)}`;
  }).join(" ");
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${f2(tilt)})`}>
      <path d={out} fill={`url(#${fill})`} stroke="#1a0a04" strokeWidth="0.35" />
      <path d={table} fill="#fff" opacity="0.22" />
      <path d={facets} stroke="#fff" strokeWidth="0.25" opacity="0.4" />
      <ellipse cx={f2(-rx * 0.35)} cy={f2(-ry * 0.4)} rx={f2(rx * 0.22)} ry={f2(ry * 0.16)} fill="#fff" opacity="0.85" />
    </g>
  );
}

export function TresorDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ze-velvet" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "#2242a8"], [0.55, "#10205e"], [1, "#040a22"]]} />
      </radialGradient>
      <linearGradient id="ze-gold" x1="0" y1="0" x2="0.4" y2="1">
        <Stops s={[[0, "#fff4c2"], [0.22, "#f0c75a"], [0.45, "#9a6614"], [0.62, "#e8b848"], [0.78, "#f7d77c"], [1, "#7a4a0c"]]} />
      </linearGradient>
      <linearGradient id="ze-goldu" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="18" y2="30" spreadMethod="reflect">
        <Stops s={[[0, "#7a4a0c"], [0.3, "#f0c75a"], [0.5, "#fff4c2"], [0.7, "#d9a43a"], [1, "#6a3e08"]]} />
      </linearGradient>
      {/* Bandeau de la couronne : lumiere de cylindre, venue de la gauche */}
      <linearGradient id="ze-band" gradientUnits="userSpaceOnUse" x1="44" y1="0" x2="176" y2="0">
        <Stops s={[[0, "#4a2a04"], [0.1, "#a8741c"], [0.26, "#fff0b0"], [0.36, "#f2c650"], [0.58, "#c8902a"], [0.8, "#8a5a10"], [0.94, "#5a3606"], [1, "#3a2204"]]} />
      </linearGradient>
      <linearGradient id="ze-bandv" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(255,244,194,0.55)"], [0.18, "rgba(255,244,194,0)"], [0.75, "rgba(40,20,0,0)"], [1, "rgba(40,20,0,0.55)"]]} />
      </linearGradient>
      <radialGradient id="ze-ball" cx="0.36" cy="0.3" r="0.8">
        <Stops s={[[0, "#fff6cc"], [0.3, "#f2c650"], [0.7, "#b07a18"], [1, "#5a3606"]]} />
      </radialGradient>
      <radialGradient id="ze-pearl" cx="0.35" cy="0.3" r="0.75">
        <Stops s={[[0, "#ffffff"], [0.4, "#f4ede2"], [0.8, "#b9ad9a"], [1, "#6e6454"]]} />
      </radialGradient>
      <radialGradient id="ze-ruby" cx="0.5" cy="0.55" r="0.6">
        <Stops s={[[0, "#ff6a7a"], [0.45, "#d0122e"], [0.85, "#6a0010"], [1, "#2a0006"]]} />
      </radialGradient>
      <radialGradient id="ze-sapph" cx="0.5" cy="0.55" r="0.6">
        <Stops s={[[0, "#8ab4ff"], [0.45, "#2a52e0"], [0.85, "#0e1e6a"], [1, "#040a2a"]]} />
      </radialGradient>
      <radialGradient id="ze-emer" cx="0.5" cy="0.55" r="0.6">
        <Stops s={[[0, "#8af0b0"], [0.45, "#1a9a52"], [0.85, "#06401e"], [1, "#021a0a"]]} />
      </radialGradient>
      <radialGradient id="ze-red" cx="0.35" cy="0.3" r="0.9">
        <Stops s={[[0, "#f0384c"], [0.45, "#b0122a"], [0.8, "#6e0616"], [1, "#40020c"]]} />
      </radialGradient>
      <radialGradient id="ze-cap" cx="0.4" cy="0.25" r="0.85">
        <Stops s={[[0, "#e0304a"], [0.5, "#8a0a20"], [1, "#3a020a"]]} />
      </radialGradient>
      <radialGradient id="ze-puff" cx="0.4" cy="0.35" r="0.6">
        <Stops s={[[0, "rgba(255,120,140,0.55)"], [1, "rgba(255,120,140,0)"]]} />
      </radialGradient>
      {/* Pieces : tranche (cylindre), face eclairee en haut a gauche */}
      <linearGradient id="ze-edge" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3a2204"], [0.18, "#a8741c"], [0.36, "#f0c75a"], [0.55, "#b07a18"], [0.8, "#6a420a"], [1, "#3a2204"]]} />
      </linearGradient>
      <radialGradient id="ze-face" cx="0.38" cy="0.32" r="0.78">
        <Stops s={[[0, "#fff8d8"], [0.25, "#f6d26a"], [0.62, "#d29a2c"], [1, "#8a5a10"]]} />
      </radialGradient>
      <radialGradient id="ze-heap" cx="0.5" cy="0.62" r="0.5">
        <Stops s={[[0, "#c8902a"], [0.55, "#7a4c0e"], [0.82, "rgba(58,34,4,0.85)"], [1, "rgba(58,34,4,0)"]]} />
      </radialGradient>
      <pattern id="ze-lys" width="22" height="24" patternUnits="userSpaceOnUse">
        <path d={FLEUR} transform="translate(11 12) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(0 0) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(22 0) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(0 24) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(22 24) scale(0.9)" fill="#f0c75a" />
      </pattern>
      <clipPath id="ze-clip">
        <path d={SHIELD} />
      </clipPath>
      <clipPath id="ze-out">
        <path d={`${FULL} ${SHIELD}`} clipRule="evenodd" />
      </clipPath>

      {/* Piece couchee, vue a 42 % : tranche cannelee, face, rebord en relief, lys frappe */}
      <g id="ze-ca">
        <path d={EDGE} fill="url(#ze-edge)" />
        <path d={REEDS} stroke="#3a2204" strokeWidth="0.3" opacity="0.5" />
        <ellipse rx="10" ry="4.2" fill="url(#ze-face)" stroke="#6a420a" strokeWidth="0.3" />
        <ellipse rx="8.4" ry="3.5" fill="none" stroke="#7a4c0e" strokeWidth="0.6" />
        <ellipse rx="8.4" ry="3.5" fill="none" stroke="#fff4c2" strokeWidth="0.35" opacity="0.7" transform="translate(0 0.45)" />
        <path d={FLEUR} transform="translate(0.3 0.35) scale(0.8 0.34)" fill="#7a4c0e" />
        <path d={FLEUR} transform="scale(0.8 0.34)" fill="#ffe8a8" />
        <path d="M-7.4 -1.4 A9 3.7 0 0 1 -1.6 -3.6" stroke="#fff" strokeWidth="0.55" fill="none" opacity="0.75" strokeLinecap="round" />
      </g>
      {/* Piece couchee simplifiee, pour le fond des tas et les piles */}
      <g id="ze-cb">
        <path d={EDGE} fill="url(#ze-edge)" />
        <ellipse rx="10" ry="4.2" fill="url(#ze-face)" stroke="#6a420a" strokeWidth="0.35" />
        <ellipse rx="8.2" ry="3.4" fill="none" stroke="#8a5a10" strokeWidth="0.6" />
        <path d={FLEUR} transform="scale(0.75 0.32)" fill="#a8741c" />
      </g>
      {/* Piece debout, vue de face : tranche a droite, grenetis, grand lys */}
      <g id="ze-cc">
        <circle cx="2.4" r="10" fill="url(#ze-edge)" />
        <circle r="10" fill="url(#ze-face)" stroke="#6a420a" strokeWidth="0.35" />
        <circle r="8.6" fill="none" stroke="#7a4c0e" strokeWidth="0.7" />
        <circle r="8.6" fill="none" stroke="#fff4c2" strokeWidth="0.4" opacity="0.6" transform="translate(-0.4 -0.4)" />
        <path d={BEADS} fill="#a8741c" />
        <path d={FLEUR} transform="translate(0.4 0.5) scale(0.9)" fill="#7a4c0e" />
        <path d={FLEUR} transform="scale(0.9)" fill="#ffe8a8" />
        <path d="M-8 -3 A9 9 0 0 1 -3 -8" stroke="#fff" strokeWidth="0.7" fill="none" opacity="0.75" strokeLinecap="round" />
      </g>

      {/* Velours seme de lys autour de l'ecu */}
      <symbol id="ze-field" viewBox="0 0 220 307">
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-velvet)" />
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-lys)" opacity="0.14" />
      </symbol>

      {/* Lambrequin, velours rouge borde d'or, avec un pli de lumiere */}
      <symbol id="ze-mantle" viewBox="0 0 220 307" overflow="visible">
        <path d={MANTLE} fill="#000" opacity="0.35" transform="translate(1.5 2.5)" />
        <path d={MANTLE} fill="url(#ze-red)" stroke="url(#ze-gold)" strokeWidth="1.4" strokeLinejoin="round" />
        <path d={MANTLE} fill="none" stroke="#ff8a96" strokeWidth="0.5" opacity="0.35" transform="translate(-0.7 -0.7)" />
      </symbol>

      {/* Ecu, tresor, couronne et banderole */}
      <symbol id="ze-arms" viewBox="0 0 220 307">
        {/* Ombre interieure de l'ecu */}
        <g clipPath="url(#ze-clip)" fill="none" stroke="#000">
          <path d={SHIELD} strokeWidth="14" opacity="0.18" />
          <path d={SHIELD} strokeWidth="6" opacity="0.25" />
        </g>
        {/* Bordure d'or de l'ecu, double, et ses clous */}
        <path d={SHIELD} fill="none" stroke="#2a1804" strokeWidth="7.4" />
        <path d={SHIELD} fill="none" stroke="url(#ze-goldu)" strokeWidth="5.4" />
        <path d={SHIELD} fill="none" stroke="#fff4c2" strokeWidth="0.6" opacity="0.7" />
        {STUDS.map(([x, y], i) => (
          <g key={i}>
            <circle cx={f2(x)} cy={f2(y)} r="1.9" fill="url(#ze-ball)" stroke="#4a2a06" strokeWidth="0.4" />
            <circle cx={f2(x - 0.6)} cy={f2(y - 0.6)} r="0.55" fill="#fff" opacity="0.8" />
          </g>
        ))}

        {/* Couronne : bonnet de velours, arches perlees, globe et croix */}
        <path d={CAP} fill="url(#ze-cap)" />
        <ellipse cx="88" cy="31" rx="11" ry="8" fill="url(#ze-puff)" opacity="0.6" />
        <ellipse cx="132" cy="31" rx="11" ry="8" fill="url(#ze-puff)" opacity="0.35" />
        {ARCHES.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="#2a1604" strokeWidth="4.6" strokeLinecap="round" />
            <path d={d} fill="none" stroke="url(#ze-goldu)" strokeWidth="3.4" strokeLinecap="round" />
            <path d={d} fill="none" stroke="#fff4c2" strokeWidth="0.5" opacity="0.6" transform="translate(-0.7 0)" />
          </g>
        ))}
        {ARCH_PEARLS.map(([x, y], i) => (
          <circle key={i} cx={f2(x)} cy={f2(y)} r="1.05" fill="url(#ze-pearl)" />
        ))}
        <circle cx={ORB[0] + 0.8} cy={ORB[1] + 1.2} r="5.4" fill="#000" opacity="0.35" />
        <circle cx={ORB[0]} cy={ORB[1]} r="5.4" fill="url(#ze-ball)" stroke="#4a2a06" strokeWidth="0.4" />
        <path d={`M${ORB[0] - 5.4} ${ORB[1]} A5.4 1.7 0 0 0 ${ORB[0] + 5.4} ${ORB[1]} M${ORB[0]} ${ORB[1] - 5.4} V${ORB[1] + 5.4}`} fill="none" stroke="#5a3606" strokeWidth="0.9" />
        <path d={`M${ORB[0] - 5.4} ${ORB[1]} A5.4 1.7 0 0 0 ${ORB[0] + 5.4} ${ORB[1]}`} fill="none" stroke="#fff0b0" strokeWidth="0.35" opacity="0.8" />
        <g transform={`translate(${ORB[0]} ${ORB[1] - 5}) scale(0.55)`}>
          <path d={CROSS} fill="url(#ze-gold)" stroke="#4a2a06" strokeWidth="0.8" />
        </g>

        {/* Fleurons : croix pattees et fleurs de lys, en relief */}
        {FLEURONS.map(([x, kind, sx]) => {
          const base = bandTop(x) + 0.6;
          const shape = kind === "croix" ? CROSS : FLEUR;
          const tf = kind === "croix" ? `translate(${x} ${f2(base)}) scale(${sx} 1)` : `translate(${x} ${f2(base - 7.2)}) scale(${f2(1.2 * sx)} 1.2)`;
          return (
            <g key={x}>
              <g transform={tf}>
                <path d={shape} fill="#000" opacity="0.35" transform="translate(0.6 0.9)" />
                <path d={shape} fill="url(#ze-gold)" stroke="#4a2a06" strokeWidth={kind === "croix" ? 0.5 : 0.4} strokeLinejoin="round" />
                <path d={shape} fill="none" stroke="#fff4c2" strokeWidth="0.3" opacity="0.6" transform="translate(-0.3 -0.3)" />
              </g>
              {kind === "croix" && <Gem x={x} y={base - 7} rx={1.7 * sx} ry={1.7} fill={x === 110 ? "ze-sapph" : "ze-ruby"} />}
            </g>
          );
        })}

        {/* Bandeau bombe, borde de perles, pierres serties */}
        <path d={BAND} fill="#000" opacity="0.4" transform="translate(1.2 3)" />
        <path d={BAND} fill="url(#ze-band)" stroke="#3a2204" strokeWidth="0.6" />
        <path d={BAND} fill="url(#ze-bandv)" />
        {RIM_PEARLS.map(([x, y], i) => (
          <circle key={i} cx={f2(x)} cy={f2(y)} r="1.25" fill="url(#ze-pearl)" stroke="#5a4a36" strokeWidth="0.15" />
        ))}
        {BAND_GEMS.map(([x, g]) => {
          const y = bandTop(x) + BAND_H / 2;
          return (
            <g key={x}>
              <ellipse cx={x} cy={f2(y)} rx="5.4" ry="4.4" fill="#2a1604" />
              <ellipse cx={x} cy={f2(y)} rx="4.9" ry="3.9" fill="url(#ze-goldu)" />
              <Gem x={x} y={y} rx={3.8} ry={3} fill={g} />
            </g>
          );
        })}
        {/* Plaque emaillee du rang */}
        <ellipse cx={PLAQUE[0]} cy={f2(PLAQUE[1])} rx="18" ry="7.2" fill="#2a1604" />
        <ellipse cx={PLAQUE[0]} cy={f2(PLAQUE[1])} rx="17" ry="6.4" fill="url(#ze-cap)" stroke="url(#ze-gold)" strokeWidth="1.3" />

        {/* Banderole du nom */}
        <path d={RIBBON} fill="#000" opacity="0.4" transform="translate(1.5 3)" />
        <path d={RIBBON} fill="url(#ze-red)" stroke="url(#ze-gold)" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M38 252 L44 266 M182 252 L176 266 M38 282 L44 270 M182 282 L176 270" stroke="#3a0208" strokeWidth="0.8" opacity="0.6" />
        <path d="M44 257.8 Q110 274 176 257.8 M44 279.4 Q110 295.4 176 279.4" fill="none" stroke="url(#ze-gold)" strokeWidth="0.4" opacity="0.7" />

        {/* Tresor, devant les bouts de la banderole */}
        {PILES.map((p, k) => (
          <g key={k}>
            <ellipse cx={PILE_X[k]} cy="311" rx="50" ry="58" fill="url(#ze-heap)" />
            {p.map((c, i) =>
              c.k === "gem" ? (
                <Gem key={i} x={c.x} y={c.y} rx={3.4 * c.s} ry={2.6 * c.s} fill={c.gem ?? "ze-ruby"} tilt={c.tilt} />
              ) : (
                <g key={i}>
                  <ellipse cx={f2(c.x + 0.8)} cy={f2(c.y + (c.k === "c" ? 5.6 : 2.8))} rx={f2(10 * c.s)} ry={f2(2.2 * c.s)} fill="#2a1602" opacity="0.45" />
                  <use href={`#ze-c${c.k}`} transform={`translate(${f2(c.x)} ${f2(c.y)}) rotate(${f2(c.tilt)}) scale(${f2(c.s)})`} />
                </g>
              ),
            )}
            {STRANDS[k].map(([x, y], i) => (
              <circle key={`p${i}`} cx={f2(x)} cy={f2(y)} r="1.4" fill="url(#ze-pearl)" stroke="#4a3a28" strokeWidth="0.2" />
            ))}
          </g>
        ))}

      </symbol>
    </>
  );
}

export function Tresor({ card }: P) {
  return (
    <div className="sk sk-ze">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Velours, puis la vague de lumiere qui passe sur les lys */}
      <Layer>
        <use href="#ze-field" />
      </Layer>
      <Layer className="ze-wave">
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-lys)" />
      </Layer>

      {/* Lambrequins qui ondulent, derriere l'ecu */}
      <Layer>
        <g clipPath="url(#ze-out)">
          <use className="ze-mantle" href="#ze-mantle" />
          <g transform="translate(220 0) scale(-1 1)">
            <use className="ze-mantle ze-mantle-r" href="#ze-mantle" />
          </g>
        </g>
      </Layer>

      <Layer>
        <use href="#ze-arms" />
      </Layer>

      <Layer className="ze-live">
        {/* Eclats sur les pierres, le globe et les pieces */}
        {GLINTS.map(([x, y], i) => (
          <path key={i} className="ze-glint" style={{ "--i": i } as CSSProperties} transform={`translate(${f2(x)} ${f2(y)})`} d={GLINT} fill="#fff" />
        ))}
        {/* Poussiere d'or */}
        {MOTES.map((m, i) => (
          <circle key={`m${i}`} className="ze-mote" style={{ "--t": `${f2(m.t)}s`, "--d": `${f2(m.d)}s`, "--w": `${f2(m.w)}px` } as CSSProperties} cx={f2(m.x)} cy={f2(m.y)} r={f2(m.s)} />
        ))}
      </Layer>
      <i className="fr-sheen" style={{ "--fr-mask": MASK } as CSSProperties} />

      <div className="ze-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
      <div className="ze-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ze-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
