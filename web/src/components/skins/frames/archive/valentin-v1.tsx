import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { MIRROR, bez, f2, poly, trace, type Pt } from "../trace";
import "./valentin-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de la Saint-Valentin, refaite le 2026-12-12.
// Urrikki avait mis 5 au coeur tatoue du 7 decembre, Sigeir 1 : le coeur
// decoupait le perso. Ici l'image couvre la carte et le coeur l'entoure.
// Theme : le tatouage « old school », celui qu'on se fait par amour. Emotion :
// la passion, un peu voyou.
//   - tout le tour : un grand coeur rouge au trait noir epais ;
//   - haut : deux hirondelles (la fidelite des marins), et le rang dans un
//     petit coeur d'or pendu au creux du grand ;
//   - bas et cotes : des roses et leurs feuilles, ombrees au point ;
//   - bas : le ruban du nom, d'un bord a l'autre.
// Animation : le coeur bat, les hirondelles planent, des petales tombent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const INK = "#140409";
/** Moitie droite du coeur, puis symetrie */
const HALF: Pt[] = [...bez([[110, 46], [120, 8], [166, -2], [192, 22]], 14), ...bez([[192, 22], [226, 54], [216, 116], [188, 164]], 16).slice(1), ...bez([[188, 164], [168, 198], [132, 232], [110, 264]], 14).slice(1)];
const HEART = poly([...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [220 - x, y] as Pt)]);

/** Rose tatouee : petales en couches autour d'une spirale, rayon 20 */
function Rose() {
  const petal = (a: number, dist: number, w: number, h: number) => {
    const pts: Pt[] = [[-w * 0.5, h * 0.5], [-w * 1.05, -h * 0.1], [-w * 0.8, -h * 0.82], [-w * 0.2, -h * 1.02], [w * 0.34, -h * 0.9], [w * 0.95, -h * 0.66], [w * 1, h * 0.06], [w * 0.5, h * 0.5]];
    const lip: Pt[] = [[-w * 0.94, -h * 0.28], [-w * 0.8, -h * 0.82], [-w * 0.2, -h * 1.02], [w * 0.34, -h * 0.9], [w * 0.95, -h * 0.66], [w * 0.97, -h * 0.2], [w * 0.5, -h * 0.5], [-w * 0.1, -h * 0.62], [-w * 0.6, -h * 0.42]];
    return { pts: trace(pts), lip: trace(lip), tr: `rotate(${f2(a)}) translate(0 ${f2(-dist)})` };
  };
  const rings = [
    { n: 5, d: 10.6, w: 9.6, h: 9.6, o: 8 },
    { n: 5, d: 7, w: 7.6, h: 7.4, o: 44 },
    { n: 4, d: 3.8, w: 5.6, h: 5.4, o: 12 },
  ];
  return (
    <symbol id="vt-rose" viewBox="-22 -22 44 44" overflow="visible">
      {rings.flatMap((r, j) =>
        Array.from({ length: r.n }, (_, i) => {
          const p = petal(r.o + (i * 360) / r.n, r.d, r.w, r.h);
          return (
            <g key={`${j}${i}`} transform={p.tr}>
              <path d={p.pts} fill="url(#vt-petal)" stroke={INK} strokeWidth="1.3" />
              <path d={p.lip} fill="#ff6a70" opacity="0.9" />
            </g>
          );
        }),
      )}
      <circle r="4.6" fill="#9c0b22" stroke={INK} strokeWidth="1.2" />
      <path d="M-2.8 0.6 C-3 -3 2.6 -3.4 2.8 0 C2.8 2.6 -1 2.6 -1 0.4 C-1 -0.8 0.8 -0.8 0.9 0.2" fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" />
    </symbol>
  );
}
const LEAF: Pt[] = [[0, 0, 1], [4, -5], [10, -7], [17, -5.4], [26, 0, 1], [17, 5.4], [9, 6], [3.6, 4]];

/** Hirondelle, bec a droite */
const BIRD = {
  far: [[6, -4], [3, -16], [-5, -29], [-19, -42, 1], [-14, -29], [-9, -14], [-4, -4]] as Pt[],
  near: [[7, 3], [7, 15], [1, 28], [-12, 41, 1], [-9, 28], [-7, 15], [-5, 4]] as Pt[],
  body: [[23, -1.4, 1], [17.6, -5], [10, -6.4], [0, -5.4], [-10, -3], [-19, -2], [-38, -12, 1], [-26, 0], [-40, 8, 1], [-19, 2.4], [-9, 4], [2, 6.6], [12, 5.4], [18, 2]] as Pt[],
  belly: [[17, 1], [8, 2.6], [-3, 2.6], [-11, 2], [-9, 3.6], [2, 6], [12, 4.8]] as Pt[],
};

/** Roses et feuilles : x, y, taille, angle */
const LEAVES: [number, number, number, number][] = [[34, 238, 1.25, -62], [52, 250, 1.1, -24], [14, 212, 1.15, -78], [30, 216, 0.9, -30], [6, 178, 0.9, -60], [64, 262, 0.9, 6]];
const ROSES: [number, number, number, number][] = [[7, 196, 0.72, 20], [50, 256, 0.78, 60], [21, 232, 1.24, 0]];

const PETALS = (() => {
  const r = rng(214);
  return Array.from({ length: 10 }, (_, i) => ({ x: r() < 0.5 ? 2 + r() * 20 : 78 + r() * 20, s: 0.8 + r() * 0.6, t: 7 + r() * 5, d: -i * 1.3, w: (r() - 0.5) * 5 }));
})();

export function ValentinDefs(): ReactElement {
  return (
    <>
      <radialGradient id="vt-petal" gradientUnits="userSpaceOnUse" cx="0" cy="5" r="17">
        <Stops s={[[0, "#5c0414"], [0.4, "#a80f26"], [0.75, "#e02238"], [1, "#f4414c"]]} />
      </radialGradient>
      <linearGradient id="vt-leaf" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#7fae4c"], [0.5, "#2f6b3c"], [1, "#0d3324"]]} />
      </linearGradient>
      <linearGradient id="vt-tube" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ff6a6e"], [0.35, "#e01a35"], [0.7, "#a80a26"], [1, "#e3263c"]]} />
      </linearGradient>
      <linearGradient id="vt-blue" x1="0" y1="0" x2="1" y2="0.6">
        <Stops s={[[0, "#0f1c3e"], [0.5, "#2a4f8f"], [1, "#78a9d8"]]} />
      </linearGradient>
      <linearGradient id="vt-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff2b8"], [0.4, "#f5c044"], [0.8, "#b97512"], [1, "#f3cf72"]]} />
      </linearGradient>
      <linearGradient id="vt-paper" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff8e4"], [0.6, "#f7e6c2"], [1, "#dcbb86"]]} />
      </linearGradient>
      <Rose />
      <symbol id="vt-leaf-s" viewBox="0 -10 28 20" overflow="visible">
        <path d={trace(LEAF)} fill="url(#vt-leaf)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M1 0 H23 M7 0 L11 -4.6 M12 0 L16 -4 M8 0 L12 4.4 M13 0 L17 3.8" stroke={INK} strokeWidth="0.7" />
      </symbol>
      <symbol id="vt-bird" viewBox="-42 -44 68 88" overflow="visible">
        {[BIRD.far, BIRD.near].map((w, i) => (
          <g key={i}>
            <path d={trace(w)} fill="url(#vt-blue)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
            <path d={i ? "M3 5 Q4 18 -6 33 M-1 5 Q0 16 -8 28 M6 8 Q6 18 0 27" : "M2 -6 Q-1 -20 -14 -35 M-1 -5 Q-4 -16 -12 -28 M4 -10 Q1 -20 -4 -28"} fill="none" stroke={INK} strokeWidth="0.8" />
          </g>
        ))}
        <path d={trace(BIRD.body)} fill="#16264f" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={trace(BIRD.belly)} fill="#f6dfae" />
        <path d="M17.6 1.6 C14 5.6 9 4 8.6 1.4 C11 0.6 14 0.4 17.6 1.6 Z" fill="#d8202f" />
        <circle cx="15.4" cy="-1.9" r="1.2" fill="#fff" />
        <circle cx="15.7" cy="-1.9" r="0.6" fill={INK} />
      </symbol>
      <symbol id="vt-heart" viewBox="0 0 220 307" overflow="visible">
        <g fill="none" strokeLinejoin="round">
          <path d={HEART} stroke={INK} strokeWidth="13.4" />
          <path d={HEART} stroke="url(#vt-tube)" strokeWidth="9.6" />
          <path d={HEART} stroke="#5a0216" strokeWidth="2.4" strokeDasharray="0.9 2.2" transform="translate(110 150) scale(0.984) translate(-110 -150)" opacity="0.8" />
          <path d="M22 104 C10 74 18 38 46 21 M128 33 C136 20 150 12 166 13" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M26 118 l1.6 5" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      </symbol>
      <symbol id="vt-garden" viewBox="0 0 220 307">
        {[0, 1].map((m) => (
          <g key={m} transform={m ? MIRROR : undefined}>
            {LEAVES.map(([x, y, s, a], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
                <use href="#vt-leaf-s" x="0" y="-10" width="28" height="20" />
              </g>
            ))}
            {ROSES.map(([x, y, s, a], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
                <use href="#vt-rose" x="-22" y="-22" width="44" height="44" />
              </g>
            ))}
          </g>
        ))}
      </symbol>
      <symbol id="vt-ribbon" viewBox="0 0 220 307">
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-6 272 H26 V300 L-6 303 L4 287 Z M226 272 H194 V300 L226 303 L216 287 Z" fill="#d5ae74" />
          <path d="M14 291 L26 300 V291 Z M206 291 L194 300 V291 Z" fill="#6b3f16" />
          <path d="M13 264 Q110 253 207 264 V292 Q110 281 13 292 Z" fill="url(#vt-paper)" />
        </g>
        <path d="M18 268.6 Q110 258 202 268.6 M18 287.6 Q110 277 202 287.6" fill="none" stroke="#c81b32" strokeWidth="0.9" />
        {[0, 1].map((m) => (
          <path key={m} d="M15 268 v21 M17.4 271 v15 M19.6 274 v9" stroke={INK} strokeWidth="0.7" opacity="0.6" transform={m ? MIRROR : undefined} />
        ))}
      </symbol>
      <symbol id="vt-locket" viewBox="0 0 220 307">
        <path d="M110 42 V46" stroke={INK} strokeWidth="4" />
        <path d="M110 22 C104 10 84 12 85.6 26 C87 37 102 42 110 49 C118 42 133 37 134.4 26 C136 12 116 10 110 22 Z" fill="url(#vt-gold)" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M110 25.6 C105 15.6 89.6 17 89.4 26 C90 33.6 103 38 110 44 C117 38 130 33.6 130.6 26 C130.4 17 115 15.6 110 25.6 Z" fill="none" stroke="#8a4d08" strokeWidth="0.7" strokeDasharray="0.5 1.5" strokeLinecap="round" />
        <path d="M91 21 q2.6 -5 8 -4.6" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      </symbol>
    </>
  );
}

export function Valentin({ card }: P) {
  return (
    <div className="sk sk-vt">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <path d={`M0 0 H220 V307 H0 Z ${HEART}`} fillRule="evenodd" fill="#7a0620" opacity="0.72" />
      </Layer>
      <i className="vt-low" />
      <Layer className="vt-beat">
        <use href="#vt-heart" />
      </Layer>
      {PETALS.map((p, i) => (
        <i key={i} className="vt-fall" style={{ left: `${f2(p.x)}%`, "--s": f2(p.s), "--t": `${f2(p.t)}s`, "--d": `${f2(p.d)}s`, "--w": `${f2(p.w)}em` } as CSSProperties} />
      ))}
      {[0, 1].map((m) => (
        <div key={m} className={`vt-bird ${m ? "is-r" : ""}`}>
          <svg viewBox="-42 -44 68 88" aria-hidden>
            <use href="#vt-bird" x="-42" y="-44" width="68" height="88" />
          </svg>
        </div>
      ))}
      <Layer>
        <use href="#vt-garden" />
        <use href="#vt-ribbon" />
        <use href="#vt-locket" />
      </Layer>
      <b className="vt-rank" title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.35, 4.4, 0.9) }}>
        {rankTxt(card.rank)}
      </b>
      <div className="vt-name" style={{ fontSize: fit(card.name, 2.3, 12.5, 1.3) }}>
        {card.name}
      </div>
      <div className="vt-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
