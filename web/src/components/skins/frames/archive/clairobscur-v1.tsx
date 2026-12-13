import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, poly, trace, type Pt } from "../trace";
import "./clairobscur-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Clair-obscur » (id chandeleur), version 1 du 2026-12-10.
// Remplace le Phare (theme d'objet sans interet, cf. skill, contresens 7).
// Theme : la Chandeleur, fete des chandelles. Le perso devient un portrait
// de maitre ancien peint a la lueur d'une seule bougie, facon Georges de
// La Tour. Emotion : l'intimite, le silence d'une piece dans le noir.
// Elements qui vont ensemble :
//   - la peinture : l'image en plein cadre, rechauffee, plongee dans
//     l'ombre loin de la flamme, vernis jauni et craquelures ;
//   - le parapet de pierre au premier plan, convention des portraits de
//     la Renaissance : dessus eclaire pres de la bougie, face avant
//     creusee d'un panneau, lumiere qui tombe vers la droite ;
//   - la chandelle de cire dans son bougeoir de laiton, posee sur le
//     parapet, coulures de cire ; c'est la seule source de lumiere ;
//   - le cartellino : billet de papier colle sur la pierre, coin replie,
//     ou le peintre ecrit le nom (le perso) et l'anime ;
//   - le rang, grave et dore dans la pierre, a droite.
// Animation : la flamme vacille et la lumiere vacille avec elle sur toute
// la scene ; toutes les 9 s un courant d'air couche la flamme et la piece
// s'assombrit. Un filet de fumee monte, des poussieres flottent dans la
// lumiere. Le vernis reagit a la souris sur le parapet.
// L'image couvre toute la carte ; le parapet en cache le bas.
// Ancienne version de la semaine : frames/archive/phare-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f2 = (n: number) => n.toFixed(2);

/** Flamme : centre de la meche et pied de la flamme */
const FX = 38.4;
const FY = 204;

/** Parapet : arriere du dessus, arete avant, bas */
const TOP = 244;
const EDGE = 254;

/** Bruit rendu une fois en image (pas de filtre par carte) */
const noise = (size: number, turb: string, matrix: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n' x='0' y='0' width='100%' height='100%'>${turb}<feColorMatrix values='${matrix}'/></filter><rect width='${size}' height='${size}' filter='url(#n)'/></svg>`,
  )}`;
/** Grain fin (papier, pierre, toile) */
const GRAIN = noise(80, "<feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/>", "0 0 0 0 0.22  0 0 0 0 0.16  0 0 0 0 0.1  0 0 0 0.6 0");
/** Craquelures du vernis : les plis du bruit « turbulence » font un reseau de fentes */
const CRACK = noise(160, "<feTurbulence type='turbulence' baseFrequency='0.05' numOctaves='2' seed='7' stitchTiles='stitch'/>", "0 0 0 0 0.12  0 0 0 0 0.07  0 0 0 0 0.03  -30 0 0 0 1.6");
/** Taches de la pierre */
const MOTTLE = noise(140, "<feTurbulence type='fractalNoise' baseFrequency='0.07' numOctaves='3' seed='3' stitchTiles='stitch'/>", "0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0 0.02  1.6 0 0 0 -0.62");

/** Cartellino : papier tourne autour de son centre, coin haut droit replie */
const PAPER_ROT = "translate(-41 1.5) rotate(-2.5 115 280)";
const FOLD_A: [number, number] = [164, 258.7];
const FOLD_B: [number, number] = [175.4, 269];
const PAPER = `M54.5 262 Q100 259.6 ${FOLD_A[0]} 258.7 L${FOLD_B[0]} ${FOLD_B[1]} Q176.4 284 176 299 Q116 300.8 56.2 302.2 Q55.2 282 54.5 262 Z`;
/** Rabat : le coin (176, 258.3) replie par symetrie sur la pliure A-B */
const FLAP = (() => {
  const [ax, ay] = FOLD_A;
  const [bx, by] = FOLD_B;
  const len = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / len;
  const uy = (by - ay) / len;
  const cx = 176;
  const cy = 258.3;
  const t = (cx - ax) * ux + (cy - ay) * uy;
  const fx = ax + ux * t;
  const fy = ay + uy * t;
  const px = 2 * fx - cx;
  const py = 2 * fy - cy;
  return `M${ax} ${ay} Q${f2(px - 1.2)} ${f2((ay + py) / 2)} ${f2(px)} ${f2(py)} Q${f2((px + bx) / 2)} ${f2(py + 0.6)} ${bx} ${by} Z`;
})();
/** Taches de rousseur du vieux papier */
const FOXING: [number, number, number][] = [[64, 296, 3.4], [158, 293, 2.6], [70, 265, 2], [149, 266, 1.7]];

/** Joint entre deux blocs de pierre, sous la bougie */
const JOINT = 47;

// ── Ajouts du 2026-12-12 (Urrikki 1/5 : « ça fait mega vide » ; Sigeir 4/5) :
// une tenture de velours rouge drapee en haut et le long du bord droit, avec
// ses franges et son gland d'or, et une nature morte sur le parapet.

/** Plis du drape du haut : du plus bas au plus haut, chacun recouvre le precedent */
const SWAG = Array.from({ length: 8 }, (_, i) => {
  const k = 1 - i / 8;
  const low = bez([[-12, -6 - i * 2], [30 - i * 2, 20 + 62 * k], [130 + i * 4, 18 + 58 * k], [206, -2 - i * 2]], 40);
  return { d: `${poly(low, false)} L206 -60 L-12 -60 Z`, low };
});
const hem = (y: number, i: number, x: number) => x + Math.sin(y / 26 + i * 1.7) * (1 + y / 90) + (y > 150 ? ((y - 150) / 95) ** 2 * (i - 3) * 1.6 : 0);
const fall = (x0: number, x1: number, n: number, y0: number, y1: number) =>
  Array.from({ length: n }, (_, i) => {
    const at = (k: number, y: number) => hem(y, k, x0 + ((x1 - x0) * k) / n);
    const ys = Array.from({ length: 20 }, (_, j) => y0 + ((y1 - y0) * j) / 19);
    const drop = (i % 2) * 4;
    return poly([...ys.map((y) => [at(i, y), y] as Pt), [(at(i, y1) + at(i + 1, y1)) / 2, y1 + 5 + drop], ...ys.reverse().map((y) => [at(i + 1, y) + 0.4, y] as Pt)]);
  });
const RIGHT = fall(182, 226, 6, -4, 226);
const LEFT = fall(-6, 24, 4, -4, 108);
/** Franges d'or le long de l'ourlet */
const FRINGE = (() => {
  const low = SWAG[0].low;
  let d = "";
  for (let i = 2; i < low.length - 3; i++)
    for (const t of [0, 0.33, 0.66]) {
      const x = low[i][0] + (low[i + 1][0] - low[i][0]) * t;
      const y = low[i][1] + (low[i + 1][1] - low[i][1]) * t;
      d += `M${f2(x)} ${f2(y - 0.5)} v5.4 `;
    }
  return d;
})();

/** Raisin : grains du fond vers l'avant */
const GRAPES = (() => {
  const r = rng(77);
  const out: { x: number; y: number; s: number }[] = [];
  [5, 6, 5, 4, 3, 2, 1].forEach((n, j) => {
    for (let i = 0; i < n; i++) out.push({ x: 156 + j * 1.6 + (i - (n - 1) / 2) * 6.2 + (r() - 0.5) * 1.6, y: 236 + j * 4.5 + (r() - 0.5) * 1.6, s: 3.9 + r() * 0.9 });
  });
  return out;
})();
const LEAF: Pt[] = [[0, 0], [5, -6], [4, -12], [10, -9], [14, -16, 1], [17, -8], [25, -9, 1], [20, -3], [26, 4, 1], [17, 3], [15, 9, 1], [8, 5], [2, 4]];

/** Poussieres dans la lumiere de la bougie */
const MOTES = (() => {
  const r = rng(202);
  return Array.from({ length: 11 }, (_, i) => ({
    x: 18 + r() * 96,
    y: 130 + r() * 105,
    s: 0.35 + r() * 0.5,
    dx: (r() - 0.3) * 18,
    dur: 7 + r() * 6,
    delay: -(i * 1.13 + r() * 2),
  }));
})();

/** Fumee : deux filets qui ondulent au-dessus de la flamme */
const SMOKE = [
  `M${FX} 182 C${FX - 3} 174 ${FX + 3} 167 ${FX - 0.5} 159 C${FX - 4} 151 ${FX + 2} 144 ${FX - 2} 134`,
  `M${FX + 0.3} 182 C${FX + 2.6} 175 ${FX - 2.4} 169 ${FX + 1.2} 161 C${FX + 4} 154 ${FX - 1} 147 ${FX + 2.4} 139`,
];

/** Masque du vernis : seulement le parapet (jamais le visage) */
const SHEEN_MASK = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'><path d='M0 ${TOP} H220 V307 H0 Z'/></svg>`,
)}")`;

export function ClairObscurDefs(): ReactElement {
  return (
    <>
      {/* Matieres */}
      <pattern id="co-grain" width="40" height="40" patternUnits="userSpaceOnUse">
        <image href={GRAIN} width="40" height="40" />
      </pattern>
      <pattern id="co-crack" width="54" height="54" patternUnits="userSpaceOnUse">
        <image href={CRACK} width="54" height="54" />
      </pattern>
      <pattern id="co-mottle" width="90" height="90" patternUnits="userSpaceOnUse">
        <image href={MOTTLE} width="90" height="90" />
      </pattern>

      {/* Lumiere de la scene */}
      <radialGradient id="co-dark" gradientUnits="userSpaceOnUse" cx="100" cy="146" r="200">
        <Stops s={[[0, "rgba(9,5,2,0)"], [0.28, "rgba(9,5,2,0.08)"], [0.5, "rgba(9,5,2,0.45)"], [0.7, "rgba(9,5,2,0.8)"], [0.88, "rgba(9,5,2,0.93)"], [1, "rgba(9,5,2,0.97)"]]} />
      </radialGradient>
      <radialGradient id="co-light" gradientUnits="userSpaceOnUse" cx={FX} cy="192" r="160">
        <Stops s={[[0, "rgba(255,190,100,1)"], [0.16, "rgba(255,165,70,0.8)"], [0.38, "rgba(255,140,55,0.45)"], [0.66, "rgba(255,120,40,0.15)"], [1, "rgba(255,110,30,0)"]]} />
      </radialGradient>
      <radialGradient id="co-halo">
        <Stops s={[[0, "rgba(255,236,180,0.95)"], [0.25, "rgba(255,200,110,0.55)"], [0.6, "rgba(255,160,70,0.14)"], [1, "rgba(255,140,50,0)"]]} />
      </radialGradient>
      <radialGradient id="co-flame" cx="0.5" cy="0.78" r="0.62">
        <Stops s={[[0, "#fffdf0"], [0.3, "#fff0b0"], [0.55, "#ffc451"], [0.8, "#ff8a1f"], [1, "rgba(255,90,10,0)"]]} />
      </radialGradient>
      <linearGradient id="co-smoke" gradientUnits="userSpaceOnUse" x1="0" y1="182" x2="0" y2="134">
        <Stops s={[[0, "rgba(230,214,196,0)"], [0.15, "rgba(230,214,196,0.5)"], [1, "rgba(230,214,196,0)"]]} />
      </linearGradient>

      {/* Pierre : eclairee a gauche par la bougie, sombre a droite */}
      <radialGradient id="co-stonetop" gradientUnits="userSpaceOnUse" cx={FX} cy="246" r="200">
        <Stops s={[[0, "#f0c88e"], [0.1, "#d8aa70"], [0.25, "#b0844f"], [0.45, "#7e5c38"], [0.7, "#4c3722"], [1, "#2a1d12"]]} />
      </radialGradient>
      <radialGradient id="co-stonefront" gradientUnits="userSpaceOnUse" cx={FX} cy="250" r="210">
        <Stops s={[[0, "#b08254"], [0.14, "#946a40"], [0.32, "#6e4e2e"], [0.55, "#4a341f"], [0.8, "#2c1f13"], [1, "#1a120a"]]} />
      </radialGradient>
      <linearGradient id="co-arris" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="0">
        <Stops s={[[0, "rgba(255,214,150,0.55)"], [0.18, "rgba(255,226,170,0.95)"], [0.4, "rgba(240,190,120,0.5)"], [0.7, "rgba(200,150,90,0.2)"], [1, "rgba(160,120,70,0.08)"]]} />
      </linearGradient>
      <linearGradient id="co-torus" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(0,0,0,0.5)"], [0.25, "rgba(255,220,160,0.28)"], [0.45, "rgba(255,230,180,0.4)"], [0.75, "rgba(0,0,0,0.15)"], [1, "rgba(0,0,0,0.55)"]]} />
      </linearGradient>
      <linearGradient id="co-shade" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(0,0,0,0)"], [0.5, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0.45)"]]} />
      </linearGradient>

      {/* Laiton du bougeoir */}
      <linearGradient id="co-brass" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3a2408"], [0.18, "#8a5c1c"], [0.36, "#f6d58a"], [0.46, "#fff1c4"], [0.58, "#c8933f"], [0.8, "#6a4414"], [1, "#2a1806"]]} />
      </linearGradient>
      <linearGradient id="co-brassdish" x1="0" y1="0" x2="1" y2="0.3">
        <Stops s={[[0, "#4a2e0c"], [0.2, "#b07c32"], [0.38, "#ffe7a8"], [0.5, "#d9a656"], [0.75, "#7a5018"], [1, "#2e1b07"]]} />
      </linearGradient>
      <radialGradient id="co-well" cx="0.35" cy="0.3" r="0.9">
        <Stops s={[[0, "#fff3c8"], [0.2, "#d9a24e"], [0.55, "#7a4c16"], [1, "#2c1906"]]} />
      </radialGradient>

      {/* Cire : cylindre eclaire, haut translucide pres de la flamme */}
      <linearGradient id="co-wax" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#8c7052"], [0.2, "#d8c09a"], [0.42, "#fbf0d8"], [0.6, "#e8d6b4"], [0.85, "#a88a66"], [1, "#6a5238"]]} />
      </linearGradient>
      <linearGradient id="co-waxglow" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(255,206,120,0.75)"], [0.22, "rgba(255,190,100,0.35)"], [0.55, "rgba(255,170,90,0)"]]} />
      </linearGradient>

      {/* Papier du cartellino */}
      <linearGradient id="co-paper" gradientUnits="userSpaceOnUse" x1="54" y1="0" x2="178" y2="0">
        <Stops s={[[0, "#f8ecd2"], [0.3, "#efdfbc"], [0.6, "#d9c39a"], [0.85, "#b99f75"], [1, "#a08660"]]} />
      </linearGradient>
      <linearGradient id="co-flap" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#c9b28a"], [0.5, "#b29871"], [1, "#8c7452"]]} />
      </linearGradient>
      <radialGradient id="co-fox">
        <Stops s={[[0, "rgba(140,90,40,0.32)"], [0.6, "rgba(140,90,40,0.14)"], [1, "rgba(140,90,40,0)"]]} />
      </radialGradient>

      {/* Parapet, bougeoir et cartellino (la flamme est animee a part) */}
      <linearGradient id="co-velvet" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#2a0306"], [0.62, "#6a0c14"], [0.84, "#c22a2c"], [0.92, "#e8584a"], [0.96, "#9a161c"], [1, "#3a0508"]]} />
      </linearGradient>
      <linearGradient id="co-velvet2" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#e2503f"], [0.16, "#c0282a"], [0.45, "#7c0f18"], [0.8, "#3c0509"], [1, "#1c0204"]]} />
      </linearGradient>
      <radialGradient id="co-far" gradientUnits="userSpaceOnUse" cx={FX} cy="196" r="270">
        <Stops s={[[0, "rgba(255,170,70,0.25)"], [0.4, "rgba(20,6,2,0.08)"], [0.75, "rgba(10,3,1,0.42)"], [1, "rgba(6,2,1,0.66)"]]} />
      </radialGradient>
      <linearGradient id="co-gild" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="10" y2="6" spreadMethod="reflect">
        <Stops s={[[0, "#fff0bd"], [0.3, "#dba548"], [0.6, "#8a5717"], [1, "#f2ca74"]]} />
      </linearGradient>
      <radialGradient id="co-grape" cx="0.3" cy="0.35" r="0.8">
        <Stops s={[[0, "#f3d2e4"], [0.12, "#a5578c"], [0.4, "#5a1f52"], [0.78, "#240a28"], [0.94, "#4a1c3c"], [1, "#1a0618"]]} />
      </radialGradient>
      <radialGradient id="co-pome" cx="0.28" cy="0.36" r="0.82">
        <Stops s={[[0, "#ffe0a4"], [0.16, "#f08a44"], [0.42, "#c83022"], [0.75, "#701014"], [0.95, "#8a2a18"], [1, "#2c0606"]]} />
      </radialGradient>
      <radialGradient id="co-quince" cx="0.28" cy="0.36" r="0.82">
        <Stops s={[[0, "#fff6c4"], [0.2, "#f2c650"], [0.55, "#b47a1c"], [0.88, "#54300a"], [1, "#2a1604"]]} />
      </radialGradient>
      <symbol id="co-drape" viewBox="0 0 220 307">
        <path d={LEFT.map((d) => d).join(" ")} fill="#000" opacity="0.45" transform="translate(3 3)" />
        <path d={RIGHT.join(" ")} fill="#000" opacity="0.5" transform="translate(-4 3)" />
        {[...RIGHT, ...LEFT].map((d, i) => (
          <path key={i} d={d} fill="url(#co-velvet2)" stroke="#1c0204" strokeWidth="0.5" />
        ))}
        <path d={SWAG[0].d} fill="#000" opacity="0.5" transform="translate(1 7)" />
        <path d={FRINGE} stroke="url(#co-gild)" strokeWidth="0.9" strokeLinecap="round" />
        {SWAG.map((s, i) => (
          <path key={i} d={s.d} fill="url(#co-velvet)" stroke="#220306" strokeWidth="0.6" />
        ))}
        <path d={poly(SWAG[0].low, false)} fill="none" stroke="#4a2808" strokeWidth="3.2" />
        <path d={poly(SWAG[0].low, false)} fill="none" stroke="url(#co-gild)" strokeWidth="2.2" />
        {/* Cordon et gland : ils retiennent le drape a droite */}
        <path d="M204 -4 C186 10 182 26 192 40" fill="none" stroke="#3a1e06" strokeWidth="3.8" />
        <path d="M204 -4 C186 10 182 26 192 40" fill="none" stroke="url(#co-gild)" strokeWidth="2.6" strokeDasharray="2.2 0.7" />
        <rect width="220" height="250" fill="url(#co-far)" clipPath="url(#co-drapeclip)" />
      </symbol>
      <clipPath id="co-drapeclip">
        <path d={[...RIGHT, ...LEFT, SWAG[0].d].join(" ")} />
      </clipPath>
      <symbol id="co-tassel" viewBox="0 0 220 307">
        <circle cx="192" cy="43" r="4.4" fill="url(#co-gild)" stroke="#3a1e06" strokeWidth="0.6" />
        <path d="M188 47 H196 L200 74 Q192 78 184 74 Z" fill="url(#co-gild)" stroke="#3a1e06" strokeWidth="0.6" />
        <path d="M189 49 L186.4 75 M190.6 49 L189.4 76 M192 49 V76.4 M193.4 49 L194.6 76 M195 49 L197.6 75" stroke="#5c360c" strokeWidth="0.6" />
        <path d="M187.6 51 H196.4" stroke="#fff3c8" strokeWidth="1.4" />
      </symbol>
      <symbol id="co-fruit" viewBox="0 0 220 307">
        <ellipse cx="182" cy="252" rx="40" ry="4.4" fill="#000" opacity="0.5" />
        <circle cx="181" cy="236.6" r="12.6" fill="url(#co-quince)" />
        <path d="M181 225 q1.6 -4 5 -5.4" fill="none" stroke="#3a2208" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="203" cy="236.4" r="14.4" fill="url(#co-pome)" />
        <path d="M197.6 223.6 L195 215.4 L199.6 218.8 L202 213.6 L204.8 218.6 L209.2 215.2 L207.6 223.6 Q202.6 226 197.6 223.6 Z" fill="#b8402a" stroke="#4a0c08" strokeWidth="0.7" strokeLinejoin="round" />
        {[[150, 232, -32], [166, 230, 18]].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${i ? 0.9 : -0.95} 0.95)`}>
            <path d={trace(LEAF)} fill="#5b7a2c" stroke="#1c2a08" strokeWidth="0.7" />
            <path d="M1 0 Q10 -3 24 0 M8 -2 L13 -14 M9 -1 L14 7" fill="none" stroke="#c8d27a" strokeWidth="0.6" />
          </g>
        ))}
        {GRAPES.map((g, i) => (
          <circle key={i} cx={f2(g.x)} cy={f2(g.y)} r={f2(g.s)} fill="url(#co-grape)" />
        ))}
        <path d="M158 233 q4 -7 12 -8" fill="none" stroke="#5a3a14" strokeWidth="1.6" strokeLinecap="round" />
      </symbol>
      <symbol id="co-stage" viewBox="0 0 220 307">
        {/* Ombre du parapet sur la scene */}
        <rect x="0" y={TOP - 7} width="220" height="7" fill="url(#co-shade)" />

        {/* Dessus du parapet */}
        <path d={`M0 ${TOP} H220 V${EDGE} H0 Z`} fill="url(#co-stonetop)" />
        <path d={`M0 ${TOP} H220 V${EDGE} H0 Z`} fill="url(#co-mottle)" opacity="0.45" />
        <path d={`M0 ${TOP} H220 V${EDGE} H0 Z`} fill="url(#co-grain)" opacity="0.6" />
        <path d={`M0 ${TOP + 0.4} H220`} stroke="#120c07" strokeWidth="0.8" opacity="0.7" />

        {/* Face avant : panneau creuse, chanfreins */}
        <path d={`M0 ${EDGE} H220 V307 H0 Z`} fill="url(#co-stonefront)" />
        <path d={`M0 ${EDGE} H220 V307 H0 Z`} fill="url(#co-mottle)" opacity="0.55" />
        <path d={`M0 ${EDGE} H220 V307 H0 Z`} fill="url(#co-grain)" opacity="0.8" />
        <path d={`M0 ${EDGE + 3.4} H220`} stroke="#0e0905" strokeWidth="0.9" opacity="0.75" />
        <path d={`M0 ${EDGE + 3.6} H220 V${EDGE + 8.6} H0 Z`} fill="url(#co-torus)" />
        <path d={`M0 ${EDGE + 9.2} H220`} stroke="#0e0905" strokeWidth="0.8" opacity="0.6" />
        <path d="M0 303.2 H220" stroke="#0e0905" strokeWidth="0.9" opacity="0.7" />
        <path d="M0 304 H220" stroke="url(#co-arris)" strokeWidth="0.5" opacity="0.5" />

        {/* Joint des blocs, puis arete avant du dessus */}
        <path d={`M${JOINT} ${TOP} V307`} stroke="#0e0905" strokeWidth="0.8" opacity="0.6" />
        <path d={`M${JOINT + 0.8} ${TOP} V307`} stroke="#f0c890" strokeWidth="0.4" opacity="0.3" />
        <path d={`M0 ${EDGE} H220`} stroke="url(#co-arris)" strokeWidth="1.3" />

        {/* Ombre du cartellino sur la pierre */}
        <g transform={PAPER_ROT}>
          <path d={PAPER} fill="#000" opacity="0.28" transform="translate(1.4 2.2)" />
          <path d={PAPER} fill="#000" opacity="0.16" transform="translate(2.6 3.8)" />
        </g>

        {/* Cartellino */}
        <g transform={PAPER_ROT}>
          <path d={PAPER} fill="url(#co-paper)" />
          <path d={PAPER} fill="url(#co-grain)" opacity="0.7" />
          {FOXING.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="url(#co-fox)" />
          ))}
          <path d={PAPER} fill="none" stroke="#7a6040" strokeWidth="0.45" />
          <path d={FLAP} fill="#000" opacity="0.22" transform="translate(-0.8 1.6)" />
          <path d={FLAP} fill="url(#co-flap)" stroke="#7a6040" strokeWidth="0.4" />
          <path d={`M${FOLD_A[0]} ${FOLD_A[1]} L${FOLD_B[0]} ${FOLD_B[1]}`} stroke="#fff6e0" strokeWidth="0.5" opacity="0.6" />
          <path d="M62 284 H168" stroke="#8a6a44" strokeWidth="0.35" opacity="0.5" />
        </g>

        {/* Bougeoir de laiton (chambre a anse) */}
        <ellipse cx={FX} cy={EDGE - 1} rx="24" ry="4.6" fill="#000" opacity="0.4" />
        <ellipse cx="62.4" cy="250.2" rx="4.6" ry="3.4" fill="none" stroke="url(#co-brass)" strokeWidth="1.7" />
        <ellipse cx={FX} cy="252.5" rx="21" ry="4.4" fill="#3a2309" />
        <ellipse cx={FX} cy="251" rx="21" ry="4.4" fill="url(#co-brassdish)" />
        <ellipse cx={FX} cy="250.6" rx="17.4" ry="3.3" fill="url(#co-well)" />
        <path d={`M${FX - 13} 250.4 Q${FX - 6} 252.6 ${FX + 2} 251.6`} fill="none" stroke="#fff3cc" strokeWidth="0.5" opacity="0.7" />
        {/* Flaque de cire figee dans la coupelle */}
        <path d={`M${FX - 9} 250.4 Q${FX - 10} 248.6 ${FX - 6} 248.6 L${FX + 6} 248.6 Q${FX + 11} 249 ${FX + 8.6} 251 Q${FX} 252.4 ${FX - 9} 250.4 Z`} fill="#e6d2ae" />
        <path d={`M${FX - 7.4} 249.4 Q${FX} 248.8 ${FX + 6} 249.2`} fill="none" stroke="#fff6e2" strokeWidth="0.45" opacity="0.8" />
        {/* Douille */}
        <path d={`M${FX - 7} 241.4 V249.4 Q${FX} 251.6 ${FX + 7} 249.4 V241.4 Z`} fill="url(#co-brass)" />
        <ellipse cx={FX} cy="241.4" rx="7" ry="1.7" fill="#5a3a10" stroke="url(#co-brass)" strokeWidth="0.7" />

        {/* Chandelle : cylindre de cire, haut fondu, coulures */}
        <path d={`M${FX - 5.6} 206.4 V241.6 Q${FX} 243.2 ${FX + 5.6} 241.6 V206.4 Z`} fill="url(#co-wax)" />
        <path d={`M${FX - 5.6} 206.4 V241.6 Q${FX} 243.2 ${FX + 5.6} 241.6 V206.4 Z`} fill="url(#co-waxglow)" />
        <path d={`M${FX - 5.8} 206.2 C${FX - 6.1} 212 ${FX - 4.8} 216 ${FX - 4.6} 222.4 a1.7 1.7 0 0 0 3.4 0 C${FX - 1.3} 216 ${FX - 2.2} 211 ${FX - 1.6} 207 Z`} fill="url(#co-wax)" />
        <path d={`M${FX + 2.2} 207 C${FX + 2.8} 210 ${FX + 3.4} 212.6 ${FX + 3.6} 215.6 a1.3 1.3 0 0 0 2.6 0 C${FX + 6.2} 211.6 ${FX + 5.9} 209 ${FX + 5.9} 206.4 Z`} fill="url(#co-wax)" />
        <path d={`M${FX - 5.6} 238 C${FX - 6.4} 242 ${FX - 6.6} 246 ${FX - 7.6} 248.8 a1.4 1.2 0 0 0 2.6 0.4 C${FX - 4.4} 245 ${FX - 4.4} 241.4 ${FX - 4.2} 238.6 Z`} fill="#dcc6a0" />
        <ellipse cx={FX} cy="206.4" rx="5.7" ry="1.6" fill="#fff0cf" />
        <ellipse cx={FX + 0.2} cy="206.7" rx="4.1" ry="1" fill="#f3c98a" opacity="0.8" />
        {/* Meche */}
        <path d={`M${FX - 0.2} 206.6 Q${FX - 0.4} 204.6 ${FX + 0.6} 202.4`} fill="none" stroke="#1a0f08" strokeWidth="0.9" strokeLinecap="round" />
      </symbol>
    </>
  );
}

export function ClairObscur({ card }: P) {
  return (
    <div className="sk sk-co" style={{ "--fr-mask": SHEEN_MASK } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* La peinture : teinte chaude, vernis craquele, ombre loin de la flamme */}
      <Layer className="co-tint">
        <rect width="220" height="307" fill="#d08e52" />
      </Layer>
      <Layer className="co-crack">
        <rect width="220" height="307" fill="url(#co-crack)" />
        <rect width="220" height="307" fill="url(#co-grain)" opacity="0.45" />
      </Layer>
      <Layer className="co-dark">
        <rect width="220" height="307" fill="url(#co-dark)" />
      </Layer>

      <Layer>
        <use href="#co-drape" />
      </Layer>
      <Layer className="co-tassel">
        <use href="#co-tassel" />
      </Layer>

      {/* Lumiere de la bougie sur la scene : vacille avec la flamme */}
      <Layer className="co-light">
        <g className="co-gustlight">
          <rect className="co-flick" width="220" height="307" fill="url(#co-light)" />
        </g>
      </Layer>

      <Layer>
        <use href="#co-stage" />
        <use href="#co-fruit" />
      </Layer>

      {/* Flamme, halo, fumee et poussieres */}
      <Layer className="co-fire">
        <g className="co-gustlight">
          <circle className="co-flick" cx={FX} cy="194" r="34" fill="url(#co-halo)" opacity="0.55" />
          <circle className="co-flick" cx={FX} cy="196" r="12" fill="url(#co-halo)" />
        </g>
        <g className="co-gust">
          <g className="co-flame">
            <path d={`M${FX} 180.6 C${FX + 2.2} 187.6 ${FX + 5} 193.6 ${FX + 4.6} 199.2 C${FX + 4.3} 202.8 ${FX + 2.4} 205 ${FX} 205 C${FX - 2.4} 205 ${FX - 4.3} 202.8 ${FX - 4.6} 199.2 C${FX - 5} 193.6 ${FX - 2.2} 187.6 ${FX} 180.6 Z`} fill="url(#co-flame)" />
            <path d={`M${FX} 190 C${FX + 1.2} 193.4 ${FX + 2.3} 196.6 ${FX + 2.1} 199.4 C${FX + 1.9} 201.6 ${FX + 1} 202.6 ${FX} 202.6 C${FX - 1} 202.6 ${FX - 1.9} 201.6 ${FX - 2.1} 199.4 C${FX - 2.3} 196.6 ${FX - 1.2} 193.4 ${FX} 190 Z`} fill="#fffef6" opacity="0.9" />
            <ellipse cx={FX} cy={FY - 0.6} rx="1.9" ry="1.5" fill="#5f8cff" opacity="0.55" />
            <circle cx={FX + 0.6} cy="202.6" r="0.55" fill="#ff6a1a" />
          </g>
        </g>
        {SMOKE.map((d, i) => (
          <path key={i} className="co-smoke" d={d} fill="none" stroke="url(#co-smoke)" strokeWidth={0.7 - i * 0.15} strokeLinecap="round" style={{ animationDelay: `${-i * 2.6}s` } as CSSProperties} />
        ))}
        {MOTES.map((m, i) => (
          <circle
            key={i}
            className="co-mote"
            cx={f2(m.x)}
            cy={f2(m.y)}
            r={f2(m.s)}
            fill="#ffe2a8"
            style={{ "--dx": `${f2(m.dx)}px`, animationDuration: `${f2(m.dur)}s`, animationDelay: `${f2(m.delay)}s` } as CSSProperties}
          />
        ))}
      </Layer>

      <div className="fr-sheen" />

      <div className="co-name fr-line" style={{ fontSize: fit(card.name, 1.8, 12.5, 1.12) }}>
        {card.name}
      </div>
      <div className="co-anime fr-line">{card.anime || "—"}</div>
      <div className="co-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
    </div>
  );
}
