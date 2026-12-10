import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./cieldepapier.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ciel de papier » (id pellicule), version 1 du 2026-12-10.
// Remplace le Cirque (chapiteau et ampoules), jamais aime.
// Theme : une boite lumineuse de papier decoupe, la nuit. Le perso flotte
// dans un ciel fait de couches de papier bleu, eclairees par derriere comme
// les boites a lumiere des papetiers. Emotion : la douceur, l'emerveillement.
// Elements qui vont ensemble :
//   - trois couches de nuages qui pendent des coins du haut et trois qui
//     montent du bas, du bleu pale (au fond, pres de la lumiere) au bleu
//     nuit (devant) ; grain du papier, lumiere qui filtre au bord de chaque
//     couche, petites etoiles percees qui laissent passer la lumiere ;
//   - des etoiles de papier plie (deux tons, comme en origami) et une lune
//     de papier dore, suspendues a des fils, qui jettent leur ombre ;
//   - le nom decoupe dans du papier clair sur le nuage de devant, l'anime
//     dessous ; le rang ecrit sur la lune.
// Animation : les couches se decalent avec la souris a des vitesses
// differentes (relief de la boite), les nuages ondulent doucement, les
// etoiles et la lune se balancent au bout de leurs fils, les etoiles
// percees scintillent, des eclats brillent sur le papier dore.
// L'image couvre toute la carte ; les nuages en cachent le haut et le bas.
// Ancienne version de la semaine : frames/archive/cirque-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f2 = (n: number) => n.toFixed(2);

/** Cercle en trace SVG (deux arcs, sens horaire comme les bandes : l'union se remplit) */
const circ = (cx: number, cy: number, r: number) =>
  `M${f2(cx - r)} ${f2(cy)} a${f2(r)} ${f2(r)} 0 1 1 ${f2(2 * r)} 0 a${f2(r)} ${f2(r)} 0 1 1 ${f2(-2 * r)} 0 Z`;

/** Nuages qui pendent du haut, en deux grappes (coins) : profonds au bord de
 *  la carte, ils remontent vers le centre, qui reste ouvert sur l'image.
 *  Corps colle au bord du haut, bord du bas en bouffees de tailles variees. */
function topCloud(depth: number, reach: number, seed: number, rmin: number, rmax: number): string {
  const r = rng(seed);
  let d = "";
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -34 : 254;
    const x1 = side < 0 ? reach : 220 - reach;
    const span = Math.abs(x1 - x0);
    const pts: Pt[] = [];
    let s = 0;
    while (s < span) {
      const u = s / span;
      const rr = rmin + (rmax - rmin) * (1 - u) * (0.75 + r() * 0.5);
      const cx = x0 - side * s;
      const cy = depth * (1 - u * u) - rr * 0.4 + (r() - 0.5) * 3;
      d += `${circ(cx, cy, rr)} `;
      pts.push([cx, cy]);
      s += rr * (0.9 + r() * 0.45);
    }
    const ordered = side < 0 ? pts : [...pts].reverse();
    const xa = side < 0 ? x0 : x1;
    const xb = side < 0 ? x1 : x0;
    // corps en sens horaire (haut, puis bas de droite a gauche), comme les cercles
    d += `M${f2(xa)} -40 L${f2(xb)} -40 ${[...ordered].reverse().map(([x, y]) => `L${f2(x)} ${f2(y)}`).join(" ")} Z `;
  }
  return d.trim();
}

/** Nuages qui montent du bas : bouffees rondes sur une ligne plus haute aux cotes */
function bottomCloud(yc: number, a: number, seed: number, rmin: number, rmax: number): string {
  const r = rng(seed);
  const y = (x: number) => yc - a * ((x - 110) / 120) ** 2;
  let d = `M-40 347 L-40 ${f2(y(-40) + 2)}`;
  for (let px = -30; px <= 260; px += 10) d += ` L${px} ${f2(y(px) + 2)}`;
  d += " L260 347 Z ";
  let x = -34;
  while (x < 254) {
    const rad = rmin + r() * (rmax - rmin);
    const cx = x + rad * 0.7;
    const cy = y(cx) + rad * 0.42 + (r() - 0.5) * 3;
    d += `${circ(cx, cy, rad)} `;
    x += rad * (0.95 + r() * 0.55);
  }
  return d.trim();
}

/** Couches, de l'arriere vers l'avant : forme, couleur claire, couleur sombre, profondeur */
const TOPS: [string, string, string, number][] = [
  [topCloud(86, 88, 11, 12, 30), "#a9cdf4", "#8db8ea", 1],
  [topCloud(64, 70, 23, 10, 25), "#5687d4", "#4471c0", 2],
  [topCloud(44, 52, 37, 9, 19), "#21387a", "#182b62", 3],
];
const BOTTOMS: [string, string, string, number][] = [
  [bottomCloud(246, 44, 41, 16, 30), "#9cc3f0", "#7eaae2", 1],
  [bottomCloud(260, 36, 53, 14, 26), "#4a7acb", "#3a64b2", 2],
  [bottomCloud(276, 28, 67, 12, 21), "#1a2f6a", "#121f4e", 3],
];

/** Etoile de papier plie : chaque branche en deux faces, claire et sombre */
function origami(cx: number, cy: number, R: number): { light: string; dark: string; outline: string } {
  const n = 5;
  const rIn = R * 0.45;
  const pt = (i: number, rad: number): Pt => {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  };
  let light = "";
  let dark = "";
  let outline = "";
  for (let k = 0; k < n; k++) {
    const o = pt(2 * k, R);
    const il = pt(2 * k - 1, rIn);
    const ir = pt(2 * k + 1, rIn);
    light += `M${f2(cx)} ${f2(cy)} L${f2(il[0])} ${f2(il[1])} L${f2(o[0])} ${f2(o[1])} Z `;
    dark += `M${f2(cx)} ${f2(cy)} L${f2(o[0])} ${f2(o[1])} L${f2(ir[0])} ${f2(ir[1])} Z `;
    outline += `${k ? "L" : "M"}${f2(o[0])} ${f2(o[1])} L${f2(ir[0])} ${f2(ir[1])} `;
  }
  return { light: light.trim(), dark: dark.trim(), outline: `${outline}Z` };
}

/** Etoiles suspendues : x, longueur du fil, rayon, duree du balancement */
const STARS = [
  { x: 22, len: 78, R: 10, dur: 4.6, delay: -1.2 },
  { x: 54, len: 52, R: 7.6, dur: 3.9, delay: -2.6 },
  { x: 160, len: 66, R: 8.6, dur: 4.3, delay: -0.4 },
].map((s) => ({ ...s, shape: origami(s.x, s.len, s.R) }));

/** Etoiles percees dans les couches de devant : la lumiere de la boite passe */
const HOLES: [number, number, number][] = [
  [16, 282, 1.5], [29, 298, 1.1], [47, 303, 1.3], [204, 281, 1.5], [192, 298, 1.1], [175, 304, 1.2],
  [8, 10, 1.3], [22, 22, 1], [212, 9, 1.3], [200, 22, 1],
];
/** Petite etoile a quatre branches */
const spark = (x: number, y: number, s: number) =>
  `M${f2(x)} ${f2(y - 2.6 * s)} Q${f2(x + 0.5 * s)} ${f2(y - 0.5 * s)} ${f2(x + 2.6 * s)} ${f2(y)} Q${f2(x + 0.5 * s)} ${f2(y + 0.5 * s)} ${f2(x)} ${f2(y + 2.6 * s)} Q${f2(x - 0.5 * s)} ${f2(y + 0.5 * s)} ${f2(x - 2.6 * s)} ${f2(y)} Q${f2(x - 0.5 * s)} ${f2(y - 0.5 * s)} ${f2(x)} ${f2(y - 2.6 * s)} Z`;

/** Lune de papier dore, qui porte le rang */
const MOON = { x: 193, y: 50, r: 17.5 };

/** Grain du papier, rendu une fois en image */
const GRAIN = `data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.3  0 0 0 1.3 -0.45'/></filter><rect width='80' height='80' filter='url(#n)'/></svg>",
)}`;

export function CielDePapierDefs(): ReactElement {
  return (
    <>
      <pattern id="pc-grain" width="36" height="36" patternUnits="userSpaceOnUse">
        <image href={GRAIN} width="36" height="36" />
      </pattern>
      <linearGradient id="pc-dusk" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#6f8fd0"], [0.5, "#8fa6dc"], [1, "#3c4fa0"]]} />
      </linearGradient>
      {TOPS.map(([, light, dark], i) => (
        <linearGradient key={`t${i}`} id={`pc-t${i}`} x1="0" y1="0" x2="0.3" y2="1">
          <Stops s={[[0, dark], [0.75, dark], [1, light]]} />
        </linearGradient>
      ))}
      {BOTTOMS.map(([, light, dark], i) => (
        <linearGradient key={`b${i}`} id={`pc-b${i}`} x1="0" y1="0" x2="0.2" y2="1">
          <Stops s={[[0, light], [0.12, dark], [1, dark]]} />
        </linearGradient>
      ))}
      <radialGradient id="pc-moon" cx="0.36" cy="0.32" r="0.8">
        <Stops s={[[0, "#fff3c4"], [0.3, "#ffd977"], [0.65, "#eab24a"], [1, "#c4862a"]]} />
      </radialGradient>
      <radialGradient id="pc-glint">
        <Stops s={[[0, "rgba(255,255,240,1)"], [0.3, "rgba(255,240,190,0.7)"], [1, "rgba(255,230,160,0)"]]} />
      </radialGradient>
    </>
  );
}

/** Une couche de nuages : ombre portee, papier, grain, liseré du bord coupe */
function Cloud({ d, i, top }: { d: string; i: number; top: boolean }) {
  return (
    <>
      <path d={d} fill="none" stroke="#d8ecff" strokeWidth="9" strokeLinejoin="round" opacity={0.1 + i * 0.03} />
      <path d={d} fill="none" stroke="#e6f3ff" strokeWidth="3.6" strokeLinejoin="round" opacity={0.22 + i * 0.06} />
      <path d={d} fill="#050a20" opacity="0.3" transform={top ? "translate(0 1.6)" : "translate(0 -1.4)"} />
      <path d={d} fill={`url(#pc-${top ? "t" : "b"}${i})`} />
      <path d={d} fill="url(#pc-grain)" opacity="0.4" />
    </>
  );
}

export function CielDePapier({ card }: P) {
  const rank = rankTxt(card.rank);
  const rankSize = rank.length <= 4 ? 9.5 : rank.length === 5 ? 8.6 : 8;
  return (
    <div className="sk sk-pc">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Lumiere bleue de la nuit sur l'image */}
      <Layer className="pc-dusk">
        <rect width="220" height="307" fill="url(#pc-dusk)" />
      </Layer>

      {/* Couches de nuages, de l'arriere vers l'avant ; chaque profondeur a sa parallaxe */}
      {[1, 2, 3].map((depth) => (
        <Layer key={depth} className={`pc-depth pc-d${depth}`}>
          {TOPS.filter(([, , , dp]) => dp === depth).map(([d], k) => (
            <g key={`t${k}`} className="pc-bob" style={{ animationDelay: `${-depth * 2.3}s` } as CSSProperties}>
              <Cloud d={d} i={depth - 1} top />
            </g>
          ))}
          {BOTTOMS.filter(([, , , dp]) => dp === depth).map(([d], k) => (
            <g key={`b${k}`} className="pc-bob pc-bob-b" style={{ animationDelay: `${-depth * 1.7}s` } as CSSProperties}>
              <Cloud d={d} i={depth - 1} top={false} />
            </g>
          ))}
          {depth === 3 &&
            HOLES.map(([x, y, s], i) => (
              <g key={`h${i}`} className="pc-hole" style={{ animationDelay: `${-i * 0.73}s` } as CSSProperties}>
                <circle cx={x} cy={y} r={s * 3.2} fill="url(#pc-glint)" opacity="0.55" />
                <path d={spark(x, y, s)} fill="#eef6ff" />
              </g>
            ))}
        </Layer>
      ))}

      {/* Etoiles et lune suspendues, au premier plan */}
      <Layer className="pc-depth pc-d4">
        {STARS.map((s, i) => (
          <g
            key={i}
            className="pc-swing"
            style={{ transformOrigin: `${s.x}px -4px`, animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` } as CSSProperties}
          >
            <path d={`M${s.x} -4 V${f2(s.len - s.R * 0.9)}`} stroke="#3a2440" strokeWidth="0.5" opacity="0.85" />
            <g transform="translate(2.6 3.6)" opacity="0.22" fill="#2a1430">
              <path d={s.shape.light} />
              <path d={s.shape.dark} />
            </g>
            <path d={s.shape.light} fill="#ffe48e" />
            <path d={s.shape.dark} fill="#dba343" />
            <path d={s.shape.outline} fill="none" stroke="#a8721e" strokeWidth="0.35" strokeLinejoin="round" />
            <circle className="pc-glint" cx={f2(s.x - s.R * 0.32)} cy={f2(s.len - s.R * 0.36)} r="2.6" fill="url(#pc-glint)" style={{ animationDelay: `${-i * 1.3}s` } as CSSProperties} />
          </g>
        ))}
        <g className="pc-swing pc-moon" style={{ transformOrigin: `${MOON.x}px -4px` } as CSSProperties}>
          <path d={`M${MOON.x} -4 V${MOON.y - MOON.r}`} stroke="#3a2440" strokeWidth="0.5" opacity="0.85" />
          <circle cx={MOON.x + 2.8} cy={MOON.y + 3.8} r={MOON.r} fill="#2a1430" opacity="0.22" />
          <circle cx={MOON.x} cy={MOON.y} r={MOON.r} fill="url(#pc-moon)" />
          <circle cx={MOON.x} cy={MOON.y} r={MOON.r} fill="url(#pc-grain)" opacity="0.35" />
          <circle cx={MOON.x - 8} cy={MOON.y + 8} r="2.6" fill="#c98b2e" opacity="0.35" />
          <circle cx={MOON.x + 9} cy={MOON.y - 7} r="1.8" fill="#c98b2e" opacity="0.3" />
          <circle cx={MOON.x + 8.6} cy={MOON.y + 9} r="1.3" fill="#c98b2e" opacity="0.3" />
          <circle cx={MOON.x} cy={MOON.y} r={MOON.r - 0.5} fill="none" stroke="#fff4cc" strokeWidth="0.7" opacity="0.6" />
          <circle cx={MOON.x} cy={MOON.y} r={MOON.r} fill="none" stroke="#a8721e" strokeWidth="0.45" />
          <circle className="pc-glint" cx={MOON.x - 9} cy={MOON.y - 9} r="3.2" fill="url(#pc-glint)" style={{ animationDelay: "-2.2s" } as CSSProperties} />
          <text className="pc-rk" x={MOON.x} y={MOON.y + rankSize * 0.34} fontSize={rankSize} textAnchor="middle">
            {rank}
          </text>
        </g>
      </Layer>

      {/* Nom decoupe dans le papier, sur le nuage de devant */}
      <div className="pc-front">
        <div className="pc-name fr-line" style={{ fontSize: fit(card.name, 1.6, 12, 0.85) }}>
          {card.name}
        </div>
        <div className="pc-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
