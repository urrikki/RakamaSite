import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, curl, dir, disc, f2, rad, taper, trace, type Pt } from "../trace";
import "./clairiere-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Lucioles » (id riso), refaite le 2026-12-12.
// Avant (1/1) : image ternie, un peu d'herbe en bas.
// Theme : une clairiere enchantee, la nuit. Emotion : le conte, le secret.
//   - cotes : deux vieux arbres noueux ; leurs branches se rejoignent en haut ;
//   - haut gauche : le bocal de lucioles pendu a une branche (il porte le rang) ;
//   - bas : champignons lumineux, crosses de fougeres, mousse ; le nom brille
//     dans l'herbe.
// Animation : les lucioles volent et s'allument, les champignons respirent, le
// bocal se balance.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#071c22";

/** Tronc : deux bords ondules, rides d'ecorce */
const TRUNK = (() => {
  const line: Pt[] = [[4, 312], [7, 262], [2, 214], [8, 164], [4, 112], [12, 62], [8, 22], [14, -12]];
  const spine = bez([line[0], line[2], line[4], line[7]], 40).map(([x, y], i) => [x + Math.sin(i * 0.5) * 2.4, y] as Pt);
  const w = (u: number) => 34 + Math.sin(u * 13) * 4 + (u < 0.2 ? (0.2 - u) * 130 : 0);
  let bark = "";
  for (let k = 0; k < 7; k++) {
    const o = -0.36 + k * 0.125;
    const ridge = spine.slice(2 + (k % 3) * 2, 38 - (k % 2) * 5).map((p, i) => [p[0] + w(i / 40) * o + Math.sin(i * 0.7 + k) * 1.5, p[1]] as Pt);
    bark += taper(ridge, (u) => 1.6 * Math.sin(Math.PI * u) + 0.2);
  }
  return { body: taper(spine, w), bark };
})();
/** Branches : arc du haut, fourches */
const BRANCHES = ([[[12, 30], [58, -14], [112, 14], 13], [[60, 4], [76, 22], [94, 24], 5], [[14, 74], [40, 70], [44, 50], 8], [[36, 64], [50, 66], [58, 58], 4.4]] as [Pt, Pt, Pt, number][]).map(([a, b, c, w]) => taper(bez([a, b, c], 22), (u) => w * (1 - u * 0.86)));
/** Feuilles en bouquets sur les branches */
const LEAFS = (() => {
  const r = rng(26);
  const out = ["", "", ""];
  const spots: [number, number, number, number][] = [[18, 8, 26, 24], [52, 2, 26, 22], [86, 6, 24, 16], [110, 2, 14, 10], [44, 48, 14, 9], [62, 56, 9, 6]];
  spots.forEach(([x, y, R, n], s) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28;
      const d = R * Math.sqrt(r());
      const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.62];
      const t = rad(60 + r() * 60);
      const l = 8 + r() * 5;
      out[(i + s) % 3] += taper(bez([[px, py], [px + Math.cos(t) * l * 0.5 + 1.4, py + Math.sin(t) * l * 0.5], [px + Math.cos(t) * l, py + Math.sin(t) * l]], 8), (u) => Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.12)) * l * 0.5);
    }
  });
  return out;
})();

/** Crosse de fougere : tige enroulee et folioles */
function fiddle(x: number, y: number, a: number, L: number, s: number) {
  const line = curl(x, y, a, L, (u) => (u < 0.45 ? s * 0.4 : s * (2 + (u - 0.45) * 36)), 54);
  let leaf = "";
  for (let i = 4; i < 34; i += 2) {
    const { t, n } = dir(line, i);
    const l = L * 0.2 * (1 - i / 60);
    for (const k of [1, -1]) leaf += taper(bez([line[i], [line[i][0] + n[0] * k * l * 0.6 + t[0] * l * 0.2, line[i][1] + n[1] * k * l * 0.6 + t[1] * l * 0.2], [line[i][0] + n[0] * k * l + t[0] * l * 0.7, line[i][1] + n[1] * k * l + t[1] * l * 0.7]], 7), (u) => 3.2 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12)));
  }
  return { stem: taper(line, (u) => 3.4 - u * 1.8), leaf, o: `${x}px ${y}px` };
}
const FERNS = [fiddle(46, 286, -80, 70, 1), fiddle(64, 290, -62, 48, 1), fiddle(174, 286, -100, 74, -1), fiddle(156, 290, -118, 48, -1), fiddle(24, 290, -70, 60, -1), fiddle(196, 290, -110, 60, 1)];

/** Champignons : x, pied, taille, teinte */
const SHROOMS: [number, number, number, number][] = [[188, 272, 1.15, 0], [207, 279, 0.8, 1], [171, 280, 0.62, 2], [34, 276, 0.95, 1], [50, 282, 0.6, 0], [18, 282, 0.66, 2]];
const CAPS: [string, string, string][] = [["#22d6c8", "#c8fff2", "#0c6a7a"], ["#ff6fb4", "#ffe0f0", "#8a1e66"], ["#b48cff", "#efe4ff", "#4a2a94"]];
const GRASS = (() => {
  const r = rng(71);
  const out = ["", ""];
  for (let i = 0; i < 66; i++) {
    const x = -4 + (i / 65) * 228 + (r() - 0.5) * 3;
    const h = 12 + r() * 12 + (Math.abs(x - 110) / 110) * 9;
    const b = (r() - 0.5) * 12;
    out[i % 2] += taper(bez([[x, 292], [x + b * 0.2, 292 - h * 0.6], [x + b, 292 - h]], 8), (u) => 3.6 * (1 - u) + 0.2);
  }
  return out;
})();
const FLIES = (() => {
  const r = rng(13);
  return Array.from({ length: 20 }, (_, i) => ({ x: i % 2 ? r() * 24 : 76 + r() * 24, y: 12 + r() * 74, s: 0.9 + r() * 0.9, t: 3.4 + r() * 4, d: -r() * 8, w: (r() - 0.5) * 2, h: -1 - r() * 2.4 }));
})();

export function ClairiereDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ll-bark" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#2c3a3c"], [0.55, "#4a5c4c"], [0.82, "#7a9468"], [1, "#37504a"]]} />
      </linearGradient>
      <linearGradient id="ll-moss" gradientUnits="userSpaceOnUse" x1="0" y1="266" x2="0" y2="307">
        <Stops s={[[0, "#3f9a5a"], [0.4, "#1c6450"], [1, "#0a2c34"]]} />
      </linearGradient>
      <linearGradient id="ll-glass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e8fff4" stopOpacity="0.7" />
        <stop offset="0.2" stopColor="#8affc0" stopOpacity="0.28" />
        <stop offset="0.8" stopColor="#8affc0" stopOpacity="0.2" />
        <stop offset="1" stopColor="#e8fff4" stopOpacity="0.55" />
      </linearGradient>
      {CAPS.map(([c, l, d], i) => (
        <symbol key={i} id={`ll-sh${i}`} viewBox="-18 -34 36 40" overflow="visible">
          <path d="M-4 -14 C-3 -6 -5 0 -6 4 Q0 7 6 4 C5 0 3 -6 4 -14 Z" fill="#f4ffe8" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M-13 -13 Q0 -8 13 -13 L10 -10 Q0 -5 -10 -10 Z" fill={d} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M-17 -13 C-17 -28 -7 -33 0 -33 C7 -33 17 -28 17 -13 Q0 -8 -17 -13 Z" fill={c} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d={disc(-8, -18, 2.6) + disc(0, -26, 3.2) + disc(8.4, -19, 2.4) + disc(1, -15.6, 1.8) + disc(-9, -25, 1.4) + disc(8.6, -26, 1.3)} fill={l} />
          <path d="M-13 -17 C-12 -25 -8 -29 -4 -30.4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        </symbol>
      ))}
      <symbol id="ll-tree" viewBox="0 0 220 307" overflow="visible">
        <path d={BRANCHES.join("")} fill="#4a5c4c" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
        <path d={TRUNK.body} fill="url(#ll-bark)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d={BRANCHES.join("")} fill="#566a54" />
        <path d={TRUNK.bark} fill="#1c2c2e" opacity="0.8" />
        {LEAFS.map((d, i) => (
          <path key={i} d={d} fill={["#1c7a5a", "#37a864", "#7ad06a"][i]} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
        ))}
      </symbol>
      <symbol id="ll-ground" viewBox="0 0 220 307">
        <path d={GRASS[0]} fill="#237a56" stroke={INK} strokeWidth="0.9" />
        {FERNS.map((f, i) => (
          <g key={i}>
            <path d={f.leaf} fill={i % 2 ? "#4fc06a" : "#2f9a5c"} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
            <path d={f.stem} fill="#a8e070" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
          </g>
        ))}
        <path d={GRASS[1]} fill="#4fb464" stroke={INK} strokeWidth="0.9" />
        <path d={trace([[-8, 286, 1], [40, 279], [110, 284], [180, 279], [228, 286, 1], [228, 312, 1], [-8, 312, 1]])} fill="url(#ll-moss)" />
      </symbol>
      <symbol id="ll-jar" viewBox="-20 -30 40 60" overflow="visible">
        <path d="M-9 -22 Q0 -50 9 -22" fill="none" stroke={INK} strokeWidth="3.4" />
        <path d="M-9 -22 Q0 -50 9 -22" fill="none" stroke="#d8b070" strokeWidth="1.6" />
        <path d="M-10 -18 C-10 -13 -17 -12 -17 -4 V20 Q-17 27 -10 27 H10 Q17 27 17 20 V-4 C17 -12 10 -13 10 -18 Z" fill="#0f4a44" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-10 -18 C-10 -13 -17 -12 -17 -4 V20 Q-17 27 -10 27 H10 Q17 27 17 20 V-4 C17 -12 10 -13 10 -18 Z" fill="url(#ll-glass)" />
        <path d="M-12 -24 H12 V-17 H-12 Z" fill="#d8b070" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M-9 -22 V-19 M-3 -22 V-19 M3 -22 V-19 M9 -22 V-19" stroke="#7a5420" strokeWidth="1.2" />
        <path d="M-13.4 -2 V17" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      </symbol>
    </>
  );
}

export function Clairiere({ card }: P) {
  return (
    <div className="sk sk-ll">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ll-night" />
      <Layer>
        <use href="#ll-tree" />
        <g transform="translate(220 0) scale(-1 1)">
          <use href="#ll-tree" width="220" height="307" />
        </g>
      </Layer>
      <div className="ll-jar" title="Rang de favori AniList">
        <i />
        <svg viewBox="-20 -30 40 60" aria-hidden>
          <use href="#ll-jar" x="-20" y="-30" width="40" height="60" />
          {[[-8, -6], [7, -8], [-4, 20], [9, 19], [0, -11]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.1" fill="#f4ff8a" className="ll-spark" style={{ "--i": i } as CSSProperties} />
          ))}
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.35, 4, 0.82) }}>{rankTxt(card.rank)}</b>
      </div>
      <Layer>
        <use href="#ll-ground" />
      </Layer>
      {SHROOMS.map(([x, y, s, c], i) => (
        <div key={i} className="ll-shroom" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": s, "--i": i, "--c": CAPS[c][0] } as CSSProperties}>
          <i />
          <svg viewBox="-18 -34 36 40" aria-hidden>
            <use href={`#ll-sh${c}`} x="-18" y="-34" width="36" height="40" />
          </svg>
        </div>
      ))}
      {FLIES.map((b, i) => (
        <i key={i} className="ll-fly" style={{ left: `${f2(b.x)}%`, top: `${f2(b.y)}%`, width: `${f2(b.s)}em`, height: `${f2(b.s)}em`, "--t": `${f2(b.t)}s`, "--d": `${f2(b.d)}s`, "--w": `${f2(b.w)}em`, "--h": `${f2(b.h)}em` } as CSSProperties} />
      ))}
      <div className="ll-name fr-line" style={{ fontSize: fit(card.name, 2.6, 11, 1.4) }}>
        {card.name}
      </div>
      <div className="ll-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
