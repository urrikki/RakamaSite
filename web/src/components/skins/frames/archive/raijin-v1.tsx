import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { cumulus, curl, disc, f2, poly, rad, taper, type Pt } from "../trace";
import "./raijin-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Orage » (id synthwave), refaite le 2026-12-12.
// Avant (2/1) : une image bleuie sous la pluie, sans decor.
// Theme : Raijin, le dieu du tonnerre, et son cercle de tambours. Emotion : la
// puissance qui gronde. Le perso est au milieu de l'orage :
//   - haut : l'arc des cinq tambours ; celui du milieu porte le rang ;
//   - cotes : les nuages a volutes et deux eclairs calcules ;
//   - bas : la pagode et le torii, fenetres allumees, dans la mer de nuages.
// Animation : les tambours sont frappes l'un apres l'autre, les eclairs
// tombent, les nuages glissent, la pluie file sur les bords.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#0b0728";

/** Eclair : deplacement du point milieu, puis ruban effile et branches */
function bolt(a: Pt, b: Pt, w: number, seed: number) {
  const r = rng(seed);
  let pts: Pt[] = [a, b];
  for (let k = 0, amp = 34; k < 4; k++, amp *= 0.5) {
    pts = pts.flatMap((p, i) => {
      const q = pts[i + 1];
      return q ? [p, [(p[0] + q[0]) / 2 + (r() - 0.5) * amp, (p[1] + q[1]) / 2 + (r() - 0.5) * amp * 0.4] as Pt] : [p];
    });
  }
  let d = taper(pts, (u) => w * (1 - u * 0.85));
  for (const u of [0.28, 0.46, 0.63]) {
    const i = Math.floor(u * pts.length);
    const s = i % 2 ? 1 : -1;
    const l = 26 * (1 - u) + 10;
    const line = Array.from({ length: 7 }, (_, j) => [pts[i][0] + s * j * l * 0.11 + (r() - 0.5) * 4, pts[i][1] + j * l * 0.2] as Pt);
    d += taper(line, (v) => w * 0.5 * (1 - v));
  }
  return d;
}
const BOLTS = [bolt([20, 92], [42, 250], 9.5, 7), bolt([200, 92], [184, 244], 9.5, 12)];

/** Tambours, sur un arc autour du perso : x, y, rayon */
const DRUMS: [number, number, number][] = [[17, 84, 15], [52, 35, 16], [110, 24, 23], [168, 35, 16], [203, 84, 15]];
/** Les trois virgules du tonnerre, dans un disque de rayon 1 */
const TOMOE = [0, 120, 240].map((a) => {
  const line = Array.from({ length: 16 }, (_, i) => {
    const u = i / 15;
    const t = rad(a + u * 128);
    const d = 4.5 + u * 3.4;
    return [Math.cos(t) * d, Math.sin(t) * d] as Pt;
  });
  return taper(line, (u) => 5.4 * (1 - u) ** 0.8) + disc(line[0][0], line[0][1], 2.75);
}).join("");

const cloud = (x: number, y: number, w: number, h: number, s: number, n = 12) => cumulus(x, y, w, h, rng(s), n);
const SIDE = [cloud(2, 178, 62, 36, 5, 8), cloud(218, 170, 62, 36, 14, 8), cloud(-2, 120, 40, 20, 22, 7), cloud(222, 118, 40, 20, 24, 7)];
const BASE = [cloud(20, 306, 130, 44, 31), cloud(200, 306, 130, 44, 37), cloud(110, 314, 160, 40, 43)];
/** Volutes d'or : spirales posees sur les nuages */
const VOLUTES = ([[14, 168, -40, 1], [206, 160, 220, -1], [26, 286, -60, 1], [194, 286, 240, -1], [62, 300, -70, 1], [158, 300, 250, -1]] as number[][]).map(([x, y, a, s]) => taper(curl(x, y, a, 46, (u) => s * (4 + u * 15)), (u) => 1.7 * (1 - u * 0.7))).join("");

/** Toit de pagode : large avant-toit releve ; x, y du faite, demi-largeur */
const roof = (x: number, y: number, w: number) =>
  `M${f2(x)} ${y} C${f2(x + w * 0.3)} ${y + 7} ${f2(x + w * 0.7)} ${y + 10} ${f2(x + w + 3)} ${y + 8} L${f2(x + w)} ${y + 14} C${f2(x + w * 0.5)} ${y + 13} ${f2(x - w * 0.5)} ${y + 13} ${f2(x - w)} ${y + 14} L${f2(x - w - 3)} ${y + 8} C${f2(x - w * 0.7)} ${y + 10} ${f2(x - w * 0.3)} ${y + 7} ${f2(x)} ${y} Z`;
const TIERS: [number, number][] = [[200, 13], [217, 17], [235, 21], [254, 25]];

export function RaijinDefs(): ReactElement {
  return (
    <>
      <linearGradient id="gr-bolt" gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="250">
        <Stops s={[[0, "#fff8c0"], [0.5, "#ffe23a"], [1, "#ffb81f"]]} />
      </linearGradient>
      <linearGradient id="gr-lacq" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ff6a5a"], [0.35, "#c4182c"], [1, "#5a0620"]]} />
      </linearGradient>
      <radialGradient id="gr-skin" cx="0.4" cy="0.35" r="0.75">
        <Stops s={[[0, "#fffdf2"], [0.6, "#f4e2b8"], [1, "#c9a066"]]} />
      </radialGradient>
      <linearGradient id="gr-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff6c8"], [0.35, "#f0be4a"], [0.6, "#a8701c"], [1, "#ffe08a"]]} />
      </linearGradient>
      <linearGradient id="gr-title" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffffff"], [0.45, "#fff3a0"], [1, "#ffc21f"]]} />
      </linearGradient>
      {[6, 20].map((R) => (
        <symbol key={R} id={R === 6 ? "gr-drum" : "gr-drumr"} viewBox="-20 -20 40 40" overflow="visible">
          <circle r="19" fill="url(#gr-lacq)" stroke={INK} strokeWidth="1.6" />
          <path d={Array.from({ length: 16 }, (_, i) => disc(Math.cos(rad(i * 22.5)) * 16.4, Math.sin(rad(i * 22.5)) * 16.4, 1.3)).join("")} fill="url(#gr-gold)" stroke={INK} strokeWidth="0.5" />
          <circle r="13.6" fill={R === 6 ? "url(#gr-skin)" : "#1a1254"} stroke="#f0be4a" strokeWidth="1.5" />
          {R === 6 && <path d={TOMOE} fill="#2a1f7a" transform="scale(1.28)" />}
        </symbol>
      ))}
      <symbol id="gr-town" viewBox="0 0 220 307">
        {/* Pagode */}
        {[...TIERS].reverse().map(([y, w]) => (
          <g key={y} stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
            <path d={`M${28 - w * 0.62} ${y + 12} H${28 + w * 0.62} V${y + 28} H${28 - w * 0.62} Z`} fill="#7a1a30" />
            <path d={`M${28 - w * 0.4} ${y + 15} h${w * 0.24} v7 h${-w * 0.24} Z M${28 + w * 0.16} ${y + 15} h${w * 0.24} v7 h${-w * 0.24} Z`} fill="#ffc24a" strokeWidth="0.8" />
            <path d={roof(28, y, w)} fill="#3d378f" />
            <path d={`M${28 - w * 0.8} ${y + 11} Q28 ${y + 7} ${28 + w * 0.8} ${y + 11}`} fill="none" stroke="#9aa0ff" strokeWidth="1" />
          </g>
        ))}
        <path d="M28 201 V180 M25 196 H31 M25.6 191.6 H30.4 M26 187.4 H30" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M28 201 V180 M25 196 H31 M25.6 191.6 H30.4 M26 187.4 H30" stroke="#f0be4a" strokeWidth="1.6" strokeLinecap="round" />
        {/* Torii */}
        <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M176 226 L173 286 H180 L182 226 Z M206 226 L209 286 H202 L200 226 Z" fill="#e0402e" />
          <path d="M170 238 H212 V243.6 H170 Z" fill="#e0402e" />
          <path d="M163 217 Q191 226 219 217 L217 228 Q191 233 165 228 Z" fill="#e0402e" />
          <path d="M160 211 Q191 221 222 211 L220 219 Q191 227 162 219 Z" fill="#2a2468" />
          <path d="M187 227 H195 V240 H187 Z" fill="url(#gr-gold)" />
        </g>
        <path d="M177.6 246 L176 284 M203.4 246 L205 284" stroke="#ff9a80" strokeWidth="1.2" opacity="0.7" />
      </symbol>
    </>
  );
}

function Cloud({ c, k }: { c: ReturnType<typeof cumulus>; k: number }) {
  return (
    <g>
      <path d={c.body} fill={INK} stroke={INK} strokeWidth="4.4" />
      <path d={c.body} fill="none" stroke="#8fd6ff" strokeWidth="1.8" />
      <path d={c.body} fill={k ? "#2f2a86" : "#3b34a0"} />
      <path d={c.shade} fill="#171050" opacity="0.6" />
      <path d={c.light} fill="#6f6ae0" opacity="0.55" />
    </g>
  );
}

export function Raijin({ card }: P) {
  return (
    <div className="sk sk-gr">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gr-dark" />
      <i className="gr-rain" />
      <i className="gr-flash" />
      {BOLTS.map((d, i) => (
        <Layer key={i} className={`gr-bolt gr-bolt${i}`}>
          <path d={d} fill="none" stroke="#7a6cff" strokeWidth="9" strokeLinejoin="round" opacity="0.35" />
          <path d={d} fill="none" stroke="#8fd6ff" strokeWidth="4.4" strokeLinejoin="round" opacity="0.8" />
          <path d={d} fill="url(#gr-bolt)" stroke={INK} strokeWidth="0.7" />
        </Layer>
      ))}
      <Layer className="gr-drift">
        {SIDE.map((c, i) => (
          <Cloud key={i} c={c} k={1} />
        ))}
      </Layer>
      <Layer>
        <path d={poly(DRUMS.map(([x, y]) => [x, y] as Pt), false)} fill="none" stroke="none" />
        <path d="M17 84 Q26 16 110 22 Q194 16 203 84" fill="none" stroke={INK} strokeWidth="7.4" />
        <path d="M17 84 Q26 16 110 22 Q194 16 203 84" fill="none" stroke="#c4182c" strokeWidth="4.6" />
        <path d="M17 84 Q26 16 110 22 Q194 16 203 84" fill="none" stroke="#f0be4a" strokeWidth="1.3" strokeDasharray="5 3" />
      </Layer>
      {DRUMS.map(([x, y, r], i) => (
        <div key={x} className="gr-drum" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, width: `${f2(r / 5)}em`, height: `${f2(r / 5)}em`, "--i": i } as CSSProperties} title={i === 2 ? "Rang de favori AniList" : undefined}>
          <svg viewBox="-20 -20 40 40" aria-hidden>
            <use href={i === 2 ? "#gr-drumr" : "#gr-drum"} x="-20" y="-20" width="40" height="40" />
          </svg>
          {i === 2 && <b style={{ fontSize: fit(rankTxt(card.rank), 1.15, 4.2, 0.8) }}>{rankTxt(card.rank)}</b>}
        </div>
      ))}
      <Layer>
        <use href="#gr-town" />
      </Layer>
      <Layer className="gr-drift gr-near">
        {BASE.map((c, i) => (
          <Cloud key={i} c={c} k={i % 2} />
        ))}
        <path d={VOLUTES} fill="#f0be4a" />
      </Layer>
      <div className="gr-name" style={{ fontSize: fit(card.name, 2.6, 12, 1.4) }}>
        <svg role="img" aria-label={card.name}>
          <text y="0.34em" className="gr-under">
            {card.name}
          </text>
          <text y="0.34em" fill="url(#gr-title)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="gr-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
