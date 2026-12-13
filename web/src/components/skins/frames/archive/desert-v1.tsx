import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, dir, disc, f2, rad, taper, trace, type Pt } from "../trace";
import "./desert-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Mirage » (id cahier), refaite le 2026-12-12.
// Avant (1/1) : un bandeau d'eau qui coupait l'image net, sans desert.
// Theme : la traversee du desert, l'oasis enfin. Emotion : la chaleur, l'espoir.
//   - haut droite : le soleil enorme (il porte le rang), l'air qui ondule ;
//   - cotes : deux palmiers qui se penchent au-dessus du perso ;
//   - a droite, au loin : la ville aux coupoles, qui tremble (le mirage) ;
//   - bas : la caravane marche sur la crete, les dunes ridees, la mare de
//     l'oasis ou le nom se pose.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#3a1408";

/** Palme : nervure et folioles des deux cotes */
function frond(x: number, y: number, a: number, L: number, drop: number) {
  const t = rad(a);
  const spine = bez([[x, y], [x + Math.cos(t) * L * 0.55, y + Math.sin(t) * L * 0.55 - L * 0.12], [x + Math.cos(t) * L, y + Math.sin(t) * L + drop]], 22);
  let leaf = "";
  for (let i = 2; i < 22; i++) {
    const { t: g, n } = dir(spine, i);
    const u = i / 22;
    const l = L * 0.34 * Math.sin(Math.PI * (0.16 + u * 0.78));
    for (const s of [1, -1]) {
      const q: Pt = [spine[i][0] + g[0] * l * 0.75 + n[0] * s * l * 0.66, spine[i][1] + g[1] * l * 0.75 + n[1] * s * l * 0.66 + l * 0.22];
      const m: Pt = [(spine[i][0] + q[0]) / 2 + n[0] * s * l * 0.12, (spine[i][1] + q[1]) / 2 + n[1] * s * l * 0.12];
      leaf += taper(bez([spine[i], m, q], 6), (v) => Math.sin(Math.PI * Math.min(1, v * 0.85 + 0.15)) * 2.5 + 0.15);
    }
  }
  return { leaf, spine: taper(spine, (u) => 2 - u * 1.4) };
}
function palm(pts: Pt[], w: number, L: number, angles: number[]) {
  const line = bez(pts, 30);
  const top = line[line.length - 1];
  let rings = "";
  for (let i = 2; i < 30; i++) {
    const { t, n } = dir(line, i);
    const h = (w * (1 - (i / 30) * 0.45)) / 2;
    const [x, y] = line[i];
    rings += `M${f2(x - n[0] * h)} ${f2(y - n[1] * h)} Q${f2(x - t[0] * 2)} ${f2(y - t[1] * 2)} ${f2(x + n[0] * h)} ${f2(y + n[1] * h)} `;
  }
  return { trunk: taper(line, (u) => w * (1 - u * 0.45)), rings, top, fronds: angles.map((a, i) => frond(top[0], top[1], a, L * (i % 2 ? 0.86 : 1), L * 0.34)) };
}
const PALMS = [
  palm([[4, 290], [20, 200], [2, 120], [10, 52]], 11, 56, [-168, -128, -92, -50, -14, 24, 62, 150]),
  palm([[222, 292], [204, 240], [222, 190], [209, 158]], 9, 40, [-176, -140, -100, -60, -20, 160, 124]),
];

/** Dune : crete, corps et rides */
function dune(y: number, pts: Pt[], seed: number, n: number) {
  const r = rng(seed);
  const top = trace(pts, false);
  let ripple = "";
  for (let i = 0; i < n; i++) {
    const x = r() * 220;
    const Y = y + 10 + (i / n) * 40;
    const l = 14 + r() * 26;
    ripple += `M${f2(x - l)} ${f2(Y + 1)} Q${f2(x - l / 2)} ${f2(Y - 2.4)} ${f2(x)} ${f2(Y)} T${f2(x + l)} ${f2(Y - 0.6)} `;
  }
  return { top, body: `${top} L230 312 L-10 312 Z`, ripple };
}
const D1 = dune(236, [[-10, 238], [30, 231], [74, 240], [120, 236], [168, 229], [204, 234], [230, 226]], 3, 10);
const D2 = dune(254, [[-10, 246], [26, 250], [70, 260], [110, 263], [152, 259], [192, 247], [230, 242]], 8, 12);

const CAMEL: Pt[] = [[1, 12], [5, 8], [10, 6], [14, 8], [15, 14], [17, 20], [22, 21], [27, 15], [32, 8], [36, 6], [40, 10], [44, 17], [50, 19], [54, 24], [53, 33], [55, 47, 1], [51.6, 47, 1], [49, 35], [46, 31], [46, 47, 1], [42.6, 47, 1], [42, 32], [34, 31], [27, 32], [28, 47, 1], [24.6, 47, 1], [23, 35], [20, 47, 1], [17, 47, 1], [18, 32], [14, 27], [10, 19], [8, 14], [3, 15]];
const TROOP: [number, number, number][] = [[58, 211, 0.54], [88, 213, 0.56], [118, 213, 0.58]];
const GRASS: [number, number, number][] = [[22, 287, 1], [30, 282, 0.8], [198, 286, 1], [190, 281, 0.8], [12, 297, 1.1], [209, 298, 1.1]];

export function DesertDefs(): ReactElement {
  return (
    <>
      <radialGradient id="mq-sunf" cx="0.4" cy="0.36" r="0.7">
        <Stops s={[[0, "#fffbe0"], [0.45, "#ffd95a"], [0.8, "#ff9a24"], [1, "#f0600e"]]} />
      </radialGradient>
      <linearGradient id="mq-d1" gradientUnits="userSpaceOnUse" x1="0" y1="226" x2="0" y2="290">
        <Stops s={[[0, "#ffc467"], [1, "#d9662a"]]} />
      </linearGradient>
      <linearGradient id="mq-d2" gradientUnits="userSpaceOnUse" x1="0" y1="244" x2="0" y2="307">
        <Stops s={[[0, "#ffdc8c"], [1, "#c9541e"]]} />
      </linearGradient>
      <linearGradient id="mq-bark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="12" y2="3" spreadMethod="reflect">
        <Stops s={[[0, "#e0a25c"], [0.5, "#a4602c"], [1, "#6a3212"]]} />
      </linearGradient>
      <linearGradient id="mq-water" gradientUnits="userSpaceOnUse" x1="0" y1="270" x2="0" y2="307">
        <Stops s={[[0, "#8ff0e0"], [0.35, "#1fb4b8"], [1, "#0a5a7c"]]} />
      </linearGradient>
      {PALMS.map((p, i) => (
        <symbol key={i} id={`mq-fr${i}`} viewBox="0 0 220 307" overflow="visible">
          {p.fronds.map((f, j) => (
            <g key={j} strokeLinejoin="round">
              <path d={f.leaf} fill={["#1e7a4a", "#2f9c50", "#57bb4e"][j % 3]} stroke="#0c3a28" strokeWidth="0.9" />
              <path d={f.spine} fill="#d8e070" stroke="#0c3a28" strokeWidth="0.5" />
            </g>
          ))}
          <path d={[[-4, 3], [3, 4], [-1, 7]].map(([x, y]) => disc(p.top[0] + x, p.top[1] + y, 3.4)).join("")} fill="#c9541e" stroke={INK} strokeWidth="1" />
        </symbol>
      ))}
      <symbol id="mq-trunks" viewBox="0 0 220 307">
        {PALMS.map((p, i) => (
          <g key={i}>
            <path d={p.trunk} fill="url(#mq-bark)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
            <path d={p.rings} fill="none" stroke={INK} strokeWidth="1" opacity="0.7" />
          </g>
        ))}
      </symbol>
      <symbol id="mq-camel" viewBox="0 0 58 50" overflow="visible">
        <path d={trace(CAMEL)} fill="#a8521e" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M26 17 Q34 3 43 17 L44 28 H25 Z" fill="#d8243c" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M25.4 24 H43.8" stroke="#ffd95a" strokeWidth="2" />
        <path d="M30 9 Q29 -4 35 -7 Q41 -4 40 9 Z" fill="#fff3d4" stroke={INK} strokeWidth="1.4" />
        <path d={disc(35, -9, 3.8)} fill="#2a7fc0" stroke={INK} strokeWidth="1.3" />
        <path d="M14 11 Q24 18 33 4" fill="none" stroke={INK} strokeWidth="0.9" />
      </symbol>
      <symbol id="mq-city" viewBox="0 0 92 60" overflow="visible">
        <path d="M0 56 V36 H6 V22 H8 V12 L10.5 5 L13 12 V22 H15 V36 H22 V30 C22 20 34 20 36 9 C38 20 50 20 50 30 V36 H56 V26 C56 20 63 20 64 13 C65 20 72 20 72 26 V36 H76 V18 H78 V9 L80.5 2 L83 9 V18 H85 V36 H92 V56 Z" fill="#fff0c8" stroke="#b0562a" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M22 30 C22 20 34 20 36 9 C38 20 50 20 50 30 Z M56 26 C56 20 63 20 64 13 C65 20 72 20 72 26 Z M8 12 L10.5 5 L13 12 Z M78 9 L80.5 2 L83 9 Z" fill="#37a6b8" stroke="#b0562a" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M33 56 V45 a4 5 0 0 1 8 0 V56 Z M9 46 v-5 a1.6 1.6 0 0 1 3.2 0 v5 Z M61 48 v-6 a2.4 2.4 0 0 1 4.8 0 v6 Z M79 46 v-5 a1.6 1.6 0 0 1 3.2 0 v5 Z M25 44 v-4 a1.6 1.6 0 0 1 3.2 0 v4 Z M45 44 v-4 a1.6 1.6 0 0 1 3.2 0 v4 Z" fill="#b0562a" />
      </symbol>
      <symbol id="mq-far" viewBox="0 0 220 307">
        <path d={D1.body} fill="url(#mq-d1)" stroke={INK} strokeWidth="1.5" />
        <path d={D1.ripple} fill="none" stroke="#c25a20" strokeWidth="0.9" opacity="0.6" />
      </symbol>
      <symbol id="mq-near" viewBox="0 0 220 307">
        <path d={D2.body} fill="url(#mq-d2)" stroke={INK} strokeWidth="1.5" />
        <path d={D2.ripple} fill="none" stroke="#b8501c" strokeWidth="1" opacity="0.6" />
        <path d={D2.top} fill="none" stroke="#fff2c0" strokeWidth="1.6" transform="translate(0 1.6)" />
        {/* La mare de l'oasis */}
        <path d={trace([[14, 290], [38, 276], [78, 271], [118, 270], [160, 271], [194, 278], [210, 291], [196, 305], [150, 312], [70, 312], [26, 305]])} fill="#a8481a" stroke={INK} strokeWidth="1.4" />
        <path d={trace([[19, 291], [42, 278.4], [80, 273.6], [118, 272.6], [158, 273.6], [190, 280], [205, 291], [191, 303.6], [148, 310], [72, 310], [31, 303.6]])} fill="url(#mq-water)" stroke="#e8fff4" strokeWidth="1.2" />
        {GRASS.map(([x, y, s]) => (
          <path key={x} d={[-34, -16, 0, 16, 34].map((a) => taper(bez([[x, y + 4], [x + Math.sin(rad(a)) * 6 * s, y - 5 * s], [x + Math.sin(rad(a)) * 13 * s, y - 12 * s]], 8), (u) => 2.2 * (1 - u) + 0.2)).join("")} fill="#3fa04c" stroke="#0c3a28" strokeWidth="0.8" />
        ))}
      </symbol>
    </>
  );
}

export function Desert({ card }: P) {
  return (
    <div className="sk sk-mq">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="mq-heat" />
      <div className="mq-sun" title="Rang de favori AniList">
        <i />
        <svg viewBox="-30 -30 60 60" aria-hidden>
          <circle r="28" fill="url(#mq-sunf)" stroke={INK} strokeWidth="1.8" />
          <circle r="23.6" fill="none" stroke="#fff6c8" strokeWidth="1.2" strokeDasharray="5 3" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.7, 4.6, 1.2) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="mq-city">
        <svg viewBox="0 0 92 60" aria-hidden>
          <use href="#mq-city" width="92" height="60" />
        </svg>
      </div>
      <div className="mq-troop">
        {TROOP.map(([x, y, s], i) => (
          <div key={x} className="mq-camel" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, width: `${f2(5.8 * s)}em`, height: `${f2(5 * s)}em`, "--i": i } as CSSProperties}>
            <svg viewBox="0 0 58 50" aria-hidden>
              <use href="#mq-camel" width="58" height="50" />
            </svg>
          </div>
        ))}
      </div>
      <Layer>
        <use href="#mq-far" />
        <use href="#mq-trunks" />
      </Layer>
      {PALMS.map((p, i) => (
        <Layer key={i} className="mq-palm">
          <g style={{ transformOrigin: `${f2(p.top[0])}px ${f2(p.top[1])}px`, animationDelay: `${-i * 2.1}s` }}>
            <use href={`#mq-fr${i}`} width="220" height="307" />
          </g>
        </Layer>
      ))}
      <Layer>
        <use href="#mq-near" />
      </Layer>
      <Layer className="mq-glint">
        <path d="M44 284 H66 M150 281 H178 M36 299 H52 M170 300 H188 M96 278 H124" stroke="#e8fff4" strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <i className="mq-sand" />
      <div className="mq-name fr-line" style={{ fontSize: fit(card.name, 2.4, 11, 1.3) }}>
        {card.name}
      </div>
      <div className="mq-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
