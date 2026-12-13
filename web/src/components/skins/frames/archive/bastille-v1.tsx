import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, disc, f2, rad, taper, trace, type Pt } from "../trace";
import "./bastille-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « 14 Juillet », refaite le 2026-12-12.
// Avant (1/1) : une fumee floue au-dessus du perso, rien d'autre.
// Theme : Paris le soir du 14 juillet. Emotion : la fete, la fierte.
//   - haut : trois avions et leurs fumees bleue, blanche et rouge, dessinees ;
//     la cocarde porte le rang ;
//   - cotes : les bouquets du feu d'artifice, la tour Eiffel illuminee, le
//     Sacre-Coeur ;
//   - bas : les toits de zinc et leurs cheminees, puis le drapeau qui ondule :
//     le nom est sur la bande blanche.
// Animation : les bouquets eclatent, la tour scintille, le drapeau ondule.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#0d1238";

/** Fumee : ronds qui grossissent vers la queue, le long d'une courbe */
function smoke(dy: number, seed: number) {
  const r = rng(seed);
  const line = bez([[-14, 92 + dy * 2.1], [20, 12 + dy * 1.4], [172, 14 + dy]], 60);
  let body = "";
  let light = "";
  line.forEach(([x, y], i) => {
    const s = 2.2 + (1 - i / 60) ** 1.2 * 5.4;
    const [cx, cy] = [x + (r() - 0.5) * 2, y + (r() - 0.5) * 2.4];
    body += disc(cx, cy, s * (0.85 + r() * 0.4));
    light += disc(cx - s * 0.2, cy - s * 0.3, s * 0.5);
  });
  return { body, light };
}
const SMOKES: [ReturnType<typeof smoke>, string, string, string][] = [
  [smoke(18, 5), "#e0203c", "#ff7a86", "#7a0a24"],
  [smoke(9, 9), "#f7f8ff", "#ffffff", "#8d97c8"],
  [smoke(0, 3), "#2a4be0", "#86a2ff", "#101c70"],
];
const PLANES: Pt[] = [[181, 14], [181, 23], [181, 32]];

/** Bouquet : branches effilees et pointes */
function burst(R: number, seed: number) {
  const r = rng(seed);
  const n = 18;
  let long = "";
  let short = "";
  let dots = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360 + r() * 6;
    const at = (d: number, drop = 0): Pt => [Math.cos(rad(a)) * d, Math.sin(rad(a)) * d + drop];
    const l = R * (0.86 + r() * 0.2);
    long += taper(bez([at(R * 0.2), at(l * 0.7), at(l, R * 0.1)], 8), (u) => 0.5 + u * 2.1);
    short += taper([at(R * 0.16), at(R * 0.34), at(R * 0.5)], (u) => 0.4 + u * 1.7);
    const [x, y] = at(l + R * 0.1, R * 0.13);
    dots += disc(x, y, 1.5);
  }
  return { long, short, dots };
}
const FIRE: { x: number; y: number; b: ReturnType<typeof burst>; c: [string, string, string]; i: number }[] = [
  { x: 20, y: 128, b: burst(30, 3), c: ["#ff4a64", "#ffd23f", "#fff6c8"], i: 0 },
  { x: 203, y: 78, b: burst(32, 8), c: ["#ffd23f", "#ff8a3a", "#fffbe0"], i: 1 },
  { x: 30, y: 184, b: burst(22, 15), c: ["#5a8cff", "#d8e4ff", "#ffffff"], i: 2 },
  { x: 166, y: 52, b: burst(17, 21), c: ["#c06cff", "#ffd0f4", "#ffffff"], i: 3 },
];

/** Immeubles : facade, toit de zinc, lucarnes, cheminees */
const ROOFS = (() => {
  const r = rng(19);
  const out: { x: number; w: number; y: number; pots: string; stack: string; win: string; dorm: string; roof: string; wall: string }[] = [];
  let x = -8;
  while (x < 222) {
    const w = 30 + r() * 16;
    const y = 246 - Math.abs(x + w / 2 - 110) * 0.14 - r() * 9;
    const wall = `M${f2(x)} 312 V${f2(y + 17)} H${f2(x + w)} V312 Z`;
    const roof = `M${f2(x - 1.6)} ${f2(y + 18)} L${f2(x + 4)} ${f2(y)} H${f2(x + w - 4)} L${f2(x + w + 1.6)} ${f2(y + 18)} Z`;
    let dorm = "";
    let win = "";
    const n = Math.floor(w / 11);
    for (let i = 0; i < n; i++) {
      const cx = x + ((i + 0.5) / n) * w;
      dorm += `M${f2(cx - 3)} ${f2(y + 16)} V${f2(y + 8)} L${f2(cx)} ${f2(y + 4.4)} L${f2(cx + 3)} ${f2(y + 8)} V${f2(y + 16)} Z`;
      for (const k of [21, 31]) win += `M${f2(cx - 2)} ${f2(y + k)} h4 v7 h-4 Z`;
    }
    const sx = x + w * (0.2 + r() * 0.5);
    const stack = `M${f2(sx)} ${f2(y + 3)} V${f2(y - 9)} H${f2(sx + 11)} V${f2(y + 3)} Z`;
    const pots = [1.6, 4.6, 7.6].map((d) => `M${f2(sx + d)} ${f2(y - 9)} v-5 h2 v5 Z`).join("");
    out.push({ x, w, y, pots, stack, win, dorm, roof, wall });
    x += w;
  }
  return out;
})();

/** Tour Eiffel : deux montants courbes, treillis calcule ; pied (0,0), hauteur 150 */
const TOWER = (() => {
  const w = (h: number) => 27 * (1 - h / 150) ** 2.15 + 1.1;
  const leg = (s: number) => Array.from({ length: 31 }, (_, i) => [s * w(i * 4.8), -i * 4.8] as Pt);
  let lattice = "";
  for (let h = 30; h < 138; h += 8) lattice += `M${f2(-w(h))} ${-h} L${f2(w(h + 8))} ${-h - 8} M${f2(w(h))} ${-h} L${f2(-w(h + 8))} ${-h - 8} M${f2(-w(h))} ${-h} H${f2(w(h))} `;
  const full = trace([...leg(-1), ...leg(1).reverse()].map(([x, y]) => [x, y, 1] as Pt));
  const r = rng(4);
  const sparks = [0, 1, 2].map(() => Array.from({ length: 13 }, () => { const h = 4 + r() * 130; return disc((r() - 0.5) * 2 * w(h), -h, 0.9); }).join(""));
  return { full, lattice, sparks };
})();
const FLAG_T: Pt[] = [[-8, 264], [30, 259], [72, 264], [112, 268], [154, 263], [194, 258], [230, 262]];
const low = (d: number): Pt[] => FLAG_T.map(([x, y]) => [x, y + d]);
const band = (a: number, b: number) => `${trace(low(a), false)} L${f2(230)} ${f2(262 + b)} ${trace([...low(b)].reverse(), false).replace(/^M[^C]*/, "")} Z`;

export function BastilleDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ju-zinc" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#a9bfe6"], [0.5, "#5f79b0"], [1, "#3a4c86"]]} />
      </linearGradient>
      <linearGradient id="ju-wall" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="290">
        <Stops s={[[0, "#f6dcb0"], [1, "#b08a84"]]} />
      </linearGradient>
      <linearGradient id="ju-iron" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff3b0"], [0.5, "#ffc23a"], [1, "#d9801c"]]} />
      </linearGradient>
      <linearGradient id="ju-fold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.28" />
        <stop offset="0.16" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="0.36" stopColor="#000" stopOpacity="0.06" />
        <stop offset="0.52" stopColor="#000" stopOpacity="0.2" />
        <stop offset="0.72" stopColor="#fff" stopOpacity="0.28" />
        <stop offset="1" stopColor="#000" stopOpacity="0.28" />
      </linearGradient>
      <symbol id="ju-smokes" viewBox="0 0 220 307">
        {SMOKES.map(([s, c, l, e], i) => (
          <g key={i}>
            <path d={s.body} fill={e} stroke={e} strokeWidth="1.8" />
            <path d={s.body} fill={c} />
            <path d={s.light} fill={l} opacity="0.75" />
          </g>
        ))}
      </symbol>
      <symbol id="ju-plane" viewBox="-10 -6 24 12" overflow="visible">
        <path d="M14 0 L6 -1.8 L1 -1.8 L-5 -7 H-8 L-5 -1.6 L-8 -1.2 L-11 -3.6 H-12.6 L-11 0 L-12.6 3.6 H-11 L-8 1.2 L-5 1.6 L-8 7 H-5 L1 1.8 L6 1.8 Z" fill="#2a4be0" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M14 0 L6 -1 H-8 V1 H6 Z" fill="#fff" />
      </symbol>
      <symbol id="ju-cocarde" viewBox="-30 -30 60 76" overflow="visible">
        <path d="M-12 14 L-20 44 L-11 39 L-5 46 L-1 18 Z" fill="#2a4be0" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 14 L20 44 L11 39 L5 46 L1 18 Z" fill="#e0203c" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        {([[28, "#e0203c"], [21.6, "#f7f8ff"], [16, "#2a4be0"]] as [number, string][]).map(([R, c], k) => (
          <g key={R}>
            <path d={trace(Array.from({ length: 48 }, (_, i) => { const d = R + (i % 2 ? 1 : -1) * 0.9; return [Math.cos(rad(i * 7.5)) * d, Math.sin(rad(i * 7.5)) * d] as Pt; }))} fill={c} stroke={INK} strokeWidth="1.4" />
            <path d={Array.from({ length: 24 }, (_, i) => { const t = rad(i * 15 + 3.75); const q = [18, 17, 0][k]; return q ? `M${f2(Math.cos(t) * q)} ${f2(Math.sin(t) * q)} L${f2(Math.cos(t) * (R - 1))} ${f2(Math.sin(t) * (R - 1))}` : ""; }).join(" ")} stroke={INK} strokeWidth="0.6" opacity="0.4" />
          </g>
        ))}
      </symbol>
      <symbol id="ju-paris" viewBox="0 0 220 307">
        {/* Sacre-Coeur */}
        <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round" fill="#fff4e0">
          <path d="M2 252 V226 H58 V252 Z" />
          <path d="M18 228 V214 C18 198 27 196 30 184 C33 196 42 198 42 214 V228 Z" />
          <path d="M3 228 V220 C3 211 8 210 9.6 203 C11 210 16 211 16 220 V228 Z M44 228 V220 C44 211 49 210 50.6 203 C52 210 57 211 57 220 V228 Z" />
          <path d="M30 184 V177 M9.6 203 V198 M50.6 203 V198" fill="none" />
        </g>
        <path d="M22 224 V216 a2.4 2.4 0 0 1 4.6 0 V224 Z M33 224 V216 a2.4 2.4 0 0 1 4.6 0 V224 Z" fill="#8d97c8" />
        <path d="M34 190 C38 200 39.6 204 39.6 214 V226 H36 C37 210 36 202 34 190 Z" fill="#b9a6c8" opacity="0.7" />
        {/* Tour Eiffel */}
        <g transform="translate(184 258)">
          <path d={TOWER.full} fill={INK} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d={TOWER.full} fill="url(#ju-iron)" />
          <path d={TOWER.lattice} fill="none" stroke="#7a3a08" strokeWidth="0.8" />
          <path d="M-14 0 C-13 -18 13 -18 14 0 Z" fill={INK} />
          <path d="M-19.4 -28 H19.4 V-32.4 H-19.4 Z M-11 -61 H11 V-65 H-11 Z M-4 -126 H4 V-129 H-4 Z" fill="#ffd86a" stroke={INK} strokeWidth="1.1" />
        </g>
        {ROOFS.map((b, i) => (
          <g key={i} strokeLinejoin="round">
            <path d={b.pots} fill="#e8683c" stroke={INK} strokeWidth="0.8" />
            <path d={b.stack} fill="#d9a88a" stroke={INK} strokeWidth="1.1" />
            <path d={b.wall} fill="url(#ju-wall)" stroke={INK} strokeWidth="1.2" />
            <path d={b.roof} fill="url(#ju-zinc)" stroke={INK} strokeWidth="1.3" />
            <path d={b.dorm} fill="#ffe08a" stroke={INK} strokeWidth="1" />
            <path d={b.win} fill="#3a4c86" stroke={INK} strokeWidth="0.6" />
          </g>
        ))}
      </symbol>
      <symbol id="ju-flag" viewBox="0 0 220 307" overflow="visible">
        <path d={band(0, 52)} fill={INK} stroke={INK} strokeWidth="3" />
        <path d={band(0, 9)} fill="#2a4be0" />
        <path d={band(9, 29)} fill="#fbfbff" />
        <path d={band(29, 56)} fill="#e0203c" />
        <path d={band(0, 56)} fill="url(#ju-fold)" />
      </symbol>
    </>
  );
}

export function Bastille({ card }: P) {
  return (
    <div className="sk sk-ju">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ju-night" />
      {FIRE.map(({ x, y, b, c, i }) => (
        <Layer key={i} className="ju-fire">
          <g transform={`translate(${x} ${y})`}>
            <g className="ju-burst" style={{ "--i": i } as CSSProperties}>
              <path d={b.long} fill={c[0]} stroke={INK} strokeWidth="0.5" />
              <path d={b.short} fill={c[1]} />
              <path d={b.dots} fill={c[2]} />
            </g>
          </g>
        </Layer>
      ))}
      <Layer>
        <use href="#ju-smokes" />
      </Layer>
      <div className="ju-planes">
        {PLANES.map(([x, y], i) => (
          <svg key={i} viewBox="-10 -6 24 12" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%` }} aria-hidden>
            <use href="#ju-plane" x="-10" y="-6" width="24" height="12" />
          </svg>
        ))}
      </div>
      <Layer>
        <use href="#ju-paris" />
        {TOWER.sparks.map((d, i) => (
          <path key={i} d={d} transform="translate(184 258)" fill="#fff" className="ju-spark" style={{ "--i": i } as CSSProperties} />
        ))}
      </Layer>
      <Layer className="ju-flag">
        <use href="#ju-flag" />
      </Layer>
      <div className="ju-rank" title="Rang de favori AniList">
        <svg viewBox="-30 -30 60 76" aria-hidden>
          <use href="#ju-cocarde" x="-30" y="-30" width="60" height="76" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.2, 4.2, 0.82) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="ju-name fr-line" style={{ fontSize: fit(card.name, 2.15, 11.5, 1.2) }}>
        {card.name}
      </div>
      <div className="ju-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
