import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { disc, f2, trace, type Pt } from "../trace";
import "./scene-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fete de la musique », refaite le 2026-12-12.
// Avant (3/2) : une foule de ronds en bas, presque rien autour du perso.
// Theme : la scene d'un festival, vue du premier rang. Emotion : l'electricite.
//   - haut : le pont de lumiere (treillis calcule) et ses projecteurs, qui
//     balaient ; le badge « acces coulisses » pendu au pont porte le rang ;
//   - cotes : deux murs d'enceintes, les membranes battent la mesure ;
//   - bas : guitare, batterie, micro ; le nom sur la facade de la scene, en
//     lettres d'ampoules, au-dessus de l'egaliseur.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#12061f";

/** Treillis : deux membrures, des diagonales */
const TRUSS = (() => {
  let rods = "";
  for (let x = -6; x < 226; x += 12) rods += `M${x} 4 L${x + 6} 18 L${x + 12} 4 `;
  return { rods, rails: "M-6 4 H226 M-6 18 H226" };
})();
/** Projecteurs : x, couleur, amplitude de depart */
const LAMPS: [number, string, number][] = [[62, "#ff3fa4", 16], [92, "#35e0ff", 6], [128, "#ffd23f", -6], [158, "#a86bff", -16]];

/** Enceinte : caisse et haut-parleurs ; centre, demi-largeur, y, hauteur, rayons */
const BOXES: [number, number, number, number[][]][] = [
  [14, 196, 40, [[0, 20, 15]]],
  [13, 162, 33, [[0, 16.5, 12.4]]],
  [12, 134, 27, [[-5, 8, 4], [5.4, 8, 4], [0, 19, 5.6]]],
];
const BARS = (() => {
  const r = rng(31);
  return Array.from({ length: 22 }, () => ({ h: 0.5 + r() * 0.5, d: 0.5 + r() * 0.6 }));
})();
const CONFETTI = (() => {
  const r = rng(8);
  return Array.from({ length: 22 }, (_, i) => ({ x: i % 2 ? r() * 24 : 76 + r() * 24, c: ["#ff3fa4", "#35e0ff", "#ffd23f", "#a86bff"][i % 4], t: 4 + r() * 4, d: -r() * 8, s: 0.5 + r() * 0.5 }));
})();

/** Guitare electrique, couchee sur la diagonale */
const BODY: Pt[] = [[0, -16], [8, -13], [17, -24, 1], [19, -12], [14, -2], [17, 8], [22, 18], [16, 29], [0, 33], [-16, 29], [-22, 18], [-17, 8], [-14, -2], [-20, -12], [-16, -23, 1], [-8, -13]];

export function SceneDefs(): ReactElement {
  return (
    <>
      <linearGradient id="sc-steel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f4f0ff"], [0.4, "#a99fc4"], [1, "#4a4066"]]} />
      </linearGradient>
      <linearGradient id="sc-box" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#4a3a66"], [0.2, "#2c2142"], [0.8, "#1c142e"], [1, "#0e0818"]]} />
      </linearGradient>
      <radialGradient id="sc-cone">
        <Stops s={[[0, "#0e0818"], [0.3, "#2c2142"], [0.34, "#5a4a7c"], [0.75, "#1c142e"], [1, "#382a54"]]} />
      </radialGradient>
      {LAMPS.map(([, c], i) => (
        <linearGradient key={i} id={`sc-beam${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity="0.95" />
          <stop offset="0.28" stopColor={c} stopOpacity="0.3" />
          <stop offset="0.72" stopColor={c} stopOpacity="0" />
        </linearGradient>
      ))}
      <linearGradient id="sc-guit" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ffd23f"], [0.35, "#ff6a2a"], [0.75, "#e01a4f"], [1, "#6e0a3c"]]} />
      </linearGradient>
      <linearGradient id="sc-brass" x1="0" y1="0" x2="1" y2="0.3">
        <Stops s={[[0, "#fff2b0"], [0.4, "#e0a830"], [0.6, "#fff6cc"], [1, "#a8701a"]]} />
      </linearGradient>
      <linearGradient id="sc-front" gradientUnits="userSpaceOnUse" x1="0" y1="256" x2="0" y2="307">
        <Stops s={[[0, "#4a1a78"], [0.4, "#2a0f4e"], [1, "#12061f"]]} />
      </linearGradient>
      <symbol id="sc-truss" viewBox="0 0 220 307">
        <g fill="none" strokeLinecap="round">
          <path d={TRUSS.rods} stroke={INK} strokeWidth="4" />
          <path d={TRUSS.rods} stroke="#8d82ac" strokeWidth="2" />
          <path d={TRUSS.rails} stroke={INK} strokeWidth="6.4" />
        </g>
        <path d="M-6 1.8 H226 V6.2 H-6 Z M-6 15.8 H226 V20.2 H-6 Z" fill="url(#sc-steel)" />
      </symbol>
      <symbol id="sc-lamp" viewBox="-12 -8 24 34" overflow="visible">
        <path d="M-8 6 V-1 H8 V6" fill="none" stroke={INK} strokeWidth="2.4" />
        <path d="M-6.4 2 H6.4 L8.4 18 H-8.4 Z" fill="url(#sc-box)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M-7 6 H7 M-7.4 9.4 H7.4" stroke="#8d82ac" strokeWidth="0.8" />
      </symbol>
      <symbol id="sc-guitar" viewBox="-26 -100 52 136" overflow="visible">
        <path d="M-3.4 -14 L-2.6 -82 H2.6 L3.4 -14 Z" fill="#8a4a24" stroke={INK} strokeWidth="1.6" />
        <path d={Array.from({ length: 12 }, (_, i) => `M-3 ${-78 + i * 5.4} H3`).join(" ")} stroke="#f4e0b0" strokeWidth="0.8" />
        <path d="M-3 -81 L-6 -96 L2 -100 L6 -94 L3 -81 Z" fill="#e01a4f" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={[[-6.6, -86], [-7.4, -91], [-8, -96]].map(([x, y]) => disc(x, y, 1.7)).join("")} fill="#f4f0ff" stroke={INK} strokeWidth="0.9" />
        <path d={trace(BODY)} fill="url(#sc-guit)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d={trace([[-6, -10], [8, -8], [10, 4], [14, 18], [6, 24], [-4, 12], [-9, 2]])} fill="#fff6e8" stroke={INK} strokeWidth="1.2" />
        <path d="M-6 -6 H6 V-2 H-6 Z M-6 5 H6 V9 H-6 Z M-7 18 H7 V22 H-7 Z" fill="#2c2142" stroke={INK} strokeWidth="1" />
        <path d={disc(12, 22, 2.2) + disc(8, 27, 2.2)} fill="#ffd23f" stroke={INK} strokeWidth="0.9" />
        <path d="M-1.8 -84 V19 M0 -84 V19 M1.8 -84 V19" stroke="#f4f0ff" strokeWidth="0.45" />
        <path d="M-17 12 Q-18 24 -8 28" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
      </symbol>
      <symbol id="sc-drums" viewBox="-46 -60 92 84" overflow="visible">
        <path d="M-32 20 V-34 M32 18 V-46 M-39 21 L-32 8 L-25 21 M25 21 L32 8 L39 21" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M-32 20 V-34 M32 18 V-46 M-39 21 L-32 8 L-25 21 M25 21 L32 8 L39 21" stroke="#b9b0d0" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M-24 -12 V-26 H-2 V-12 Z M3 -12 V-28 H23 V-12 Z" fill="#35b8e8" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-25 -26 a12 3.6 0 0 1 24 0 a12 3.6 0 0 1 -24 0 Z M2 -28 a11 3.6 0 0 1 22 0 a11 3.6 0 0 1 -22 0 Z" fill="#fffaf0" stroke={INK} strokeWidth="1.5" />
        <circle cy="4" r="20" fill="#35b8e8" stroke={INK} strokeWidth="2" />
        <circle cy="4" r="16.4" fill="#fffaf0" stroke={INK} strokeWidth="1.5" />
        <path d="M3 -8 L-7 6 H-1 L-4 16 L8 1 H2 L6 -8 Z" fill="#ff3fa4" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      </symbol>
      <symbol id="sc-cym" viewBox="-18 -6 36 12" overflow="visible">
        <path d="M-17 1 Q-6 -2 -3 -3 Q0 -6 3 -3 Q6 -2 17 1 Q0 5 -17 1 Z" fill="url(#sc-brass)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      </symbol>
      <symbol id="sc-walls" viewBox="0 0 220 307">
        {[0, 1].map((k) => (
          <g key={k} transform={k ? "translate(220 0) scale(-1 1)" : undefined}>
            {BOXES.map(([w, y, h, cones], i) => (
              <g key={i}>
                <path d={`M-4 ${y} H${w * 2 + 3} V${y + h - 1.4} H-4 Z`} fill="url(#sc-box)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                <path d={`M-4 ${y + 2} H${w * 2 + 1}`} stroke="#8d82ac" strokeWidth="1" />
                {cones.map(([x, dy, r], j) => (
                  <circle key={j} cx={w + x} cy={y + dy - 0.6} r={r + 1.6} fill="#0e0818" stroke="#8d82ac" strokeWidth="1" />
                ))}
              </g>
            ))}
          </g>
        ))}
      </symbol>
      <symbol id="sc-stage" viewBox="0 0 220 307">
        <path d="M-6 258 H226 V312 H-6 Z" fill="url(#sc-front)" stroke={INK} strokeWidth="1.8" />
        <path d="M-6 254 H226 V260 H-6 Z" fill="url(#sc-steel)" stroke={INK} strokeWidth="1.4" />
        <path d={Array.from({ length: 20 }, (_, i) => disc(5.5 + i * 11, 263.6, 1.5)).join("")} fill="#ffe98a" />
      </symbol>
      <symbol id="sc-pass" viewBox="-17 -26 34 52" overflow="visible">
        <path d="M-5 -24 L-9 -44 M5 -24 L9 -44" stroke={INK} strokeWidth="4.4" />
        <path d="M-5 -24 L-9 -44 M5 -24 L9 -44" stroke="#ff3fa4" strokeWidth="2.6" />
        <path d="M-15 -22 H15 Q17 -22 17 -20 V23 Q17 25 15 25 H-15 Q-17 25 -17 23 V-20 Q-17 -22 -15 -22 Z" fill="#fffaf0" stroke={INK} strokeWidth="1.7" />
        <path d="M-17 -10 V-20 Q-17 -22 -15 -22 H15 Q17 -22 17 -20 V-10 Z" fill="#7a2be0" stroke={INK} strokeWidth="1.2" />
        <path d="M-5 -18.4 H5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-13 17 H13 M-13 20.6 H7" stroke="#35b8e8" strokeWidth="1.8" />
        <path d="M4 -8 V0 A2.6 2.2 0 1 1 1.8 -2.2 M4 -8 Q8 -7 8.4 -3.4" fill="none" stroke="#ff3fa4" strokeWidth="1.8" strokeLinecap="round" transform="translate(-3 3)" />
      </symbol>
    </>
  );
}

export function Scene({ card }: P) {
  return (
    <div className="sk sk-sc">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sc-mood" />
      {LAMPS.map(([x, , a], i) => (
        <div key={x} className="sc-lamp" style={{ left: `${f2(x / 2.2)}%`, "--a": `${a}deg`, "--i": i } as CSSProperties}>
          <svg viewBox="-12 -8 24 34" aria-hidden>
            <path d="M-7 18 L-34 210 H34 L7 18 Z" fill={`url(#sc-beam${i})`} className="sc-beam" />
            <use href="#sc-lamp" x="-12" y="-8" width="24" height="34" />
            <ellipse cy="18" rx="7.6" ry="2.4" fill="#fff" />
          </svg>
        </div>
      ))}
      <Layer>
        <use href="#sc-truss" />
        <use href="#sc-walls" />
      </Layer>
      <Layer className="sc-cones">
        {[0, 1].map((k) => (
          <g key={k} transform={k ? "translate(220 0) scale(-1 1)" : undefined}>
            {BOXES.flatMap(([w, y, , cones]) => cones.map(([x, dy, r]) => <circle key={`${y}${x}`} cx={w + x} cy={y + dy - 0.6} r={r} fill="url(#sc-cone)" stroke={INK} strokeWidth="0.9" />))}
          </g>
        ))}
      </Layer>
      <div className="sc-it sc-drums">
        <svg viewBox="-46 -60 92 84" aria-hidden>
          <use href="#sc-drums" x="-46" y="-60" width="92" height="84" />
          {[[-32, -35, 0], [32, -47, 1]].map(([x, y, i]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <g className="sc-cym" style={{ "--i": i } as CSSProperties}>
                <use href="#sc-cym" x="-18" y="-6" width="36" height="12" />
              </g>
            </g>
          ))}
        </svg>
      </div>
      <div className="sc-it sc-guitar">
        <svg viewBox="-26 -100 52 136" aria-hidden>
          <use href="#sc-guitar" x="-26" y="-100" width="52" height="136" />
        </svg>
      </div>
      <Layer>
        <use href="#sc-stage" />
      </Layer>
      <div className="sc-eq">
        {BARS.map((b, i) => (
          <i key={i} style={{ "--h": f2(b.h), "--d": `${f2(b.d)}s` } as CSSProperties} />
        ))}
      </div>
      {CONFETTI.map((c, i) => (
        <i key={i} className="sc-conf" style={{ left: `${f2(c.x)}%`, background: c.c, width: `${f2(c.s)}em`, "--t": `${f2(c.t)}s`, "--d": `${f2(c.d)}s` } as CSSProperties} />
      ))}
      <div className="sc-pass" title="Rang de favori AniList">
        <svg viewBox="-17 -26 34 52" aria-hidden>
          <use href="#sc-pass" x="-17" y="-26" width="34" height="52" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.25, 4.4, 0.9) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="sc-name fr-line" style={{ fontSize: fit(card.name, 2.3, 11, 1.25) }}>
        {card.name}
      </div>
      <div className="sc-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
