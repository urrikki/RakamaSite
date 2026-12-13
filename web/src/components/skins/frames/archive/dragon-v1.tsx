import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, dir, f2, poly, rad, taper, trace, type Pt } from "../trace";
import "./dragon-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Dragon » (id thermique), creee le 2026-12-12 a la place de la
// Camera thermique (2/2 : la couleur dependait de l'image).
// Theme : un dragon de feu s'est enroule autour du perso, il le garde. Emotion :
// la puissance, la chaleur. Un seul animal fait tout le tour :
//   - haut droite : la tete, gueule ouverte, qui regarde le perso ;
//   - cotes et haut : le corps, ecailles calculees rang par rang, ventre d'or,
//     crete de flammes ; la queue finit en haut a gauche ;
//   - bas : un brasier, et le nom dans les flammes ;
//   - le rang : la perle que le dragon tient pres de sa gueule.
// Animation : le corps ondule, l'oeil luit, les moustaches flottent, le feu danse.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const xy = (p: Pt) => `${f2(p[0])} ${f2(p[1])}`;
/** Corps : ligne de dos, largeur, rangs d'ecailles, plaques du ventre, crete */
function body(line: Pt[], w: (u: number) => number, inner: 1 | -1) {
  const n = line.length - 1;
  const sides = line.map((p, i) => {
    const { t, n: m } = dir(line, i);
    return { p, t, m, h: w(i / n) / 2, a: (Math.atan2(t[1], t[0]) * 180) / Math.PI };
  });
  const at = (i: number, k: number): Pt => {
    const s = sides[Math.max(0, Math.min(n, i))];
    return [s.p[0] + s.m[0] * s.h * k * inner, s.p[1] + s.m[1] * s.h * k * inner];
  };
  let scales = "";
  let plates = "";
  let crest = "";
  for (let i = 0; i < n; i++) {
    const s = sides[i];
    const q = s.h * 0.4;
    for (const k of i % 2 ? [-0.78, -0.3, 0.18] : [-0.54, -0.06, 0.42]) {
      const c = at(i, k);
      const tip: Pt = [c[0] + s.t[0] * q * 1.25, c[1] + s.t[1] * q * 1.25];
      const l: Pt = [c[0] + s.m[0] * q * 0.62, c[1] + s.m[1] * q * 0.62];
      const r: Pt = [c[0] - s.m[0] * q * 0.62, c[1] - s.m[1] * q * 0.62];
      scales += `M${f2(l[0])} ${f2(l[1])} Q${f2(l[0] + s.t[0] * q)} ${f2(l[1] + s.t[1] * q)} ${f2(tip[0])} ${f2(tip[1])} Q${f2(r[0] + s.t[0] * q)} ${f2(r[1] + s.t[1] * q)} ${f2(r[0])} ${f2(r[1])} `;
    }
    if (i % 2 === 0) plates += `M${xy(at(i, 0.5))} L${xy(at(i + 1, 1))} `;
    if (i % 2 === 0 && i < n - 1) {
      const a = at(i, -0.9);
      const b = at(i + 2, -0.9);
      const len = s.h * 1.15;
      const tip: Pt = [a[0] - s.m[0] * len * inner - s.t[0] * len * 0.5, a[1] - s.m[1] * len * inner - s.t[1] * len * 0.5];
      crest += `M${f2(a[0])} ${f2(a[1])} Q${f2(a[0] - s.m[0] * len * 0.5 * inner)} ${f2(a[1] - s.m[1] * len * 0.5 * inner)} ${f2(tip[0])} ${f2(tip[1])} Q${f2(b[0] - s.m[0] * len * 0.7 * inner)} ${f2(b[1] - s.m[1] * len * 0.7 * inner)} ${f2(b[0])} ${f2(b[1])} Z `;
    }
  }
  const belly = poly([...sides.map((_, i) => at(i, 0.48)), ...sides.map((_, i) => at(n - i, 1))]);
  return { skin: taper(line, w), scales, plates, crest, belly };
}
/** Du cou (haut droite) vers le bas a droite, puis de bas a gauche a la queue */
const R_SIDE = body([...bez([[196, 30], [216, 44], [214, 70], [204, 92]], 14), ...bez([[204, 92], [192, 118], [204, 142], [210, 166]], 14).slice(1), ...bez([[210, 166], [218, 200], [196, 226], [206, 290]], 20).slice(1)], (u) => 23 + Math.sin(Math.PI * u) * 4, 1);
const L_SIDE = body([...bez([[26, 290], [-2, 250], [22, 220], [14, 190]], 18), ...bez([[14, 190], [6, 162], [22, 140], [14, 112]], 15).slice(1), ...bez([[14, 112], [6, 84], [10, 52], [34, 32]], 16).slice(1), ...bez([[34, 32], [54, 16], [78, 22], [100, 12]], 16).slice(1)], (u) => 27 * (1 - u) ** 0.7 + 2.4, 1);

/** Meche de flamme */
const tongue = (x: number, y: number, a: number, l: number, w: number, c = 0.5): string => {
  const t = rad(a);
  return taper(bez([[x, y], [x + Math.cos(t - c) * l * 0.4, y + Math.sin(t - c) * l * 0.4], [x + Math.cos(t + c) * l * 0.75, y + Math.sin(t + c) * l * 0.75], [x + Math.cos(t) * l, y + Math.sin(t) * l]], 16), (u) => (u < 0.2 ? 0.6 + u * 2 : 1.25 - u * 1.25) * w);
};
const TAIL = [[-40, 26, 8], [-8, 30, 9], [20, 24, 7], [48, 16, 6], [-70, 16, 6]].map(([a, l, w]) => tongue(98, 13, a, l, w)).join("");
const MANE = [[-58, 22], [-34, 30], [-12, 34], [10, 34], [32, 30], [54, 24]].map(([a, l], i) => tongue(17 + (i % 2) * 2, -10 + i * 6.4, a, l, 11, i % 2 ? 0.5 : -0.5)).join("");
const BEARD = [[120, 18], [98, 22], [76, 20], [58, 16]].map(([a, l], i) => tongue(-27 + i * 9, 28 + (i % 2), a, l, 7, 0.5)).join("");

// Tete tournee vers la gauche, oeil en (0, 0)
const SKULL: Pt[] = [[26, -14], [14, -19], [4, -16], [-5, -10], [-15, -4.6], [-24, -4], [-31, -10], [-39, -9], [-46, -1], [-45, 7], [-37, 8.6], [-28, 12], [-18, 10], [-7, 13], [5, 19], [16, 25], [28, 22], [33, 4]];
const JAW: Pt[] = [[6, 17], [-6, 20.6], [-18, 22], [-28, 20.6], [-36, 16], [-41, 20], [-38, 28], [-24, 33], [-8, 33], [8, 33], [22, 26], [20, 18]];
const MOUTH: Pt[] = [[8, 18], [-8, 12], [-28, 10], [-40, 8], [-38, 18], [-26, 23], [-6, 23]];
const HORN: Pt[][] = [
  [[12, -15], [24, -22], [34, -26], [52, -26]],
  [[26, -22], [32, -31], [38, -36], [44, -38]],
];
const FIRE = (() => {
  const r = rng(12);
  return [0, 1, 2].map((k) =>
    Array.from({ length: 13 - k }, (_, i) => {
      const x = -6 + (i + 0.5 * (k % 2)) * (232 / (12 - k));
      const edge = Math.abs(x - 110) / 110;
      return tongue(x, 296, -90 + (r() - 0.5) * 22, (54 - k * 11) * (0.5 + 0.62 * edge ** 1.3 + r() * 0.24), 30 - k * 3, i % 2 ? 0.55 : -0.55);
    }).join(""),
  );
})();
const EMBERS = (() => {
  const r = rng(9);
  return Array.from({ length: 14 }, (_, i) => ({ x: (i % 2 ? 0 : 74) + r() * 26, s: 0.2 + r() * 0.35, t: 4 + r() * 4, d: -i * 0.6, w: (r() - 0.5) * 5 }));
})();

function Trunk({ b }: { b: ReturnType<typeof body> }) {
  return (
    <>
      <path d={b.skin} fill="#000" opacity="0.4" transform="translate(1 4)" stroke="#000" strokeWidth="3" />
      <path d={b.crest} fill="url(#dn-flame)" stroke="#3a0502" strokeWidth="1" strokeLinejoin="round" />
      <path d={b.skin} fill="url(#dn-skin)" stroke="#2a0302" strokeWidth="2" />
      <path d={b.scales} fill="none" stroke="#ffb03a" strokeWidth="0.75" opacity="0.9" />
      <path d={b.belly} fill="url(#dn-belly)" stroke="#5a1d04" strokeWidth="0.8" />
      <path d={b.plates} stroke="#7a3406" strokeWidth="1.1" />
    </>
  );
}

export function DragonDefs(): ReactElement {
  return (
    <>
      <linearGradient id="dn-skin" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="30" y2="44" spreadMethod="reflect">
        <Stops s={[[0, "#f0402a"], [0.35, "#c01a1c"], [0.7, "#7c0c16"], [1, "#4a0612"]]} />
      </linearGradient>
      <linearGradient id="dn-belly" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="18" y2="26" spreadMethod="reflect">
        <Stops s={[[0, "#fff0b0"], [0.4, "#f6bd4a"], [1, "#b06a14"]]} />
      </linearGradient>
      <linearGradient id="dn-flame" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="26" y2="20" spreadMethod="reflect">
        <Stops s={[[0, "#ffe66a"], [0.45, "#ff9a1e"], [1, "#f0441a"]]} />
      </linearGradient>
      <linearGradient id="dn-horn" x1="0" y1="1" x2="1" y2="0">
        <Stops s={[[0, "#8a5a1c"], [0.5, "#f3d48a"], [1, "#fffbe0"]]} />
      </linearGradient>
      {[["#ff5a14", "#c81a0c"], ["#ffa51e", "#f4510f"], ["#fff3a0", "#ffbe2a"]].map(([a, b], i) => (
        <linearGradient key={i} id={`dn-f${i}`} gradientUnits="userSpaceOnUse" x1="0" y1="226" x2="0" y2="300">
          <Stops s={[[0, a], [1, b]]} />
        </linearGradient>
      ))}
      <symbol id="dn-right" viewBox="0 0 220 307">
        <Trunk b={R_SIDE} />
      </symbol>
      <symbol id="dn-left" viewBox="0 0 220 307">
        <path d={TAIL} fill="url(#dn-flame)" stroke="#3a0502" strokeWidth="1.1" strokeLinejoin="round" />
        <Trunk b={L_SIDE} />
      </symbol>
      <symbol id="dn-head" viewBox="-50 -42 110 100" overflow="visible">
        <path d={MANE} fill="url(#dn-flame)" stroke="#3a0502" strokeWidth="1.2" strokeLinejoin="round" />
        {HORN.map((h, i) => (
          <path key={i} d={taper(bez(h, 18), (u) => (i ? 5 : 7.4) * (1 - u) + 1)} fill="url(#dn-horn)" stroke="#3a1a04" strokeWidth="1.2" strokeLinejoin="round" />
        ))}
        <path d={BEARD} fill="url(#dn-flame)" stroke="#3a0502" strokeWidth="1.1" strokeLinejoin="round" />
        <path d={trace(MOUTH)} fill="#3a0308" />
        <path d="M4 20 C-8 14 -18 20 -32 17 C-22 26 -8 25 4 20 Z" fill="#ff5a6a" stroke="#7a0a18" strokeWidth="0.8" />
        <path d="M-35 17 l2 -7 l3.4 7.6 Z M-26 20 l1.6 -4.6 l2.6 4.8 Z" fill="#fffbe6" stroke="#3a1a04" strokeWidth="0.6" />
        <path d={trace(JAW)} fill="url(#dn-belly)" stroke="#2a0302" strokeWidth="1.8" />
        <path d="M-34 24 Q-16 30 8 27" stroke="#7a3406" strokeWidth="1" fill="none" />
        <path d="M-42 6 l2.4 10 l3.6 -8.4 Z M-31 10 l2 6.6 l3 -5.6 Z M-19 10 l1.6 5 l3 -4 Z M-8 12.4 l1 4.4 l3 -2.8 Z" fill="#fffbe6" stroke="#3a1a04" strokeWidth="0.7" strokeLinejoin="round" />
        <path d={trace(SKULL)} fill="url(#dn-skin)" stroke="#2a0302" strokeWidth="1.8" />
        <path d="M14 -8 q4 3 0 7 M21 -6 q4 3 0 7 M10 4 q4 3 0 7 M18 5 q4 3 0 7 M25 6 q4 3 0 7 M17 14 q3 2 1 6" fill="none" stroke="#ffb03a" strokeWidth="0.9" />
        <path d="M-44 4 Q-36 5.6 -28 9 Q-18 6.6 -6 9.6" fill="none" stroke="#ff9a6a" strokeWidth="1" />
        <path d="M-35 -5.6 q-4.4 -0.6 -4.8 3 q3.6 1.4 6 -1 Z" fill="#2a0302" />
        <path d="M-30 -8 Q-25 -2 -14 -2" fill="none" stroke="#ffb08a" strokeWidth="1.2" strokeLinecap="round" />
        {/* Oeil et sourcil de flamme */}
        <path d="M-9 1 Q-2 -7 8 -3 Q4 5 -9 1 Z" fill="#ffe23a" stroke="#1a0202" strokeWidth="1.6" strokeLinejoin="round" />
        <ellipse cx="-0.6" cy="-1" rx="1.3" ry="3.3" fill="#1a0202" />
        <path d="M-14 -5 C-6 -9 2 -10 10 -7 C16 -10 20 -16 20 -24 C12 -18 4 -17 -3 -13 C-8 -11 -12 -9 -14 -5 Z" fill="url(#dn-flame)" stroke="#3a0502" strokeWidth="1.2" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

const WHISKERS: Pt[][] = [[[-36, -3], [-66, -20], [-62, 22], [-84, 14]], [[-34, 2], [-58, 2], [-56, 36], [-74, 42]]];

export function Dragon({ card }: P) {
  return (
    <div className="sk sk-dn">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="dn-heat" />
      <Layer className="dn-left">
        <use href="#dn-left" />
      </Layer>
      <Layer className="dn-right">
        <use href="#dn-right" />
      </Layer>
      <div className="dn-head">
        <svg viewBox="-50 -42 110 100" aria-hidden>
          <use href="#dn-head" x="-50" y="-42" width="110" height="100" />
        </svg>
        {WHISKERS.map((w, i) => (
          <svg key={i} className="dn-whisk" viewBox="-50 -42 110 100" aria-hidden style={{ "--i": i } as CSSProperties}>
            <path d={taper(bez(w, 24), (u) => 3 * (1 - u) + 0.6)} fill="#ffd257" stroke="#3a0502" strokeWidth="0.8" />
          </svg>
        ))}
      </div>
      <div className="dn-pearl" title="Rang de favori AniList">
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.2, 3.9, 0.78) }}>{rankTxt(card.rank)}</b>
      </div>
      {FIRE.map((d, i) => (
        <Layer key={i} className={`dn-fire dn-fire${i}`}>
          <path d={d} fill={`url(#dn-f${i})`} />
          <rect x="-10" y="284" width="240" height="30" fill={`url(#dn-f${i})`} />
        </Layer>
      ))}
      <i className="dn-ash" />
      {EMBERS.map((e, i) => (
        <i key={i} className="dn-ember" style={{ left: `${f2(e.x)}%`, width: `${f2(e.s)}em`, height: `${f2(e.s)}em`, "--t": `${f2(e.t)}s`, "--d": `${f2(e.d)}s`, "--w": `${f2(e.w)}em` } as CSSProperties} />
      ))}
      <div className="dn-name" style={{ fontSize: fit(card.name, 2.5, 12, 1.4) }}>
        {card.name}
      </div>
      <div className="dn-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
