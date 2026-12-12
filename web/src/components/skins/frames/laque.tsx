import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import { bez, dir, f2, grain, taper, type Pt } from "./trace";
import "./laque.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Laque japonaise » (id estampe), refaite le 2026-12-12.
// Avis : Urrikki 4/5 (« j'aurais aime les branches aussi en haut a droite »),
// Sigeir 2/5 (« trop de noir autour »). Le rouleau devient la carte entiere : le
// perso est peint sur toute la soie, le mur noir a disparu.
// Theme : un kakemono sous un cerisier en fleur. Emotion : la douceur du printemps.
//   - haut : baguette de laque noire et bande de brocart, branche de cerisier
//     qui entre par la droite et retombe le long du bord ;
//   - bas gauche : une seconde branche qui remonte le long du bord gauche ;
//   - bas : le montage du rouleau, d'un bord a l'autre : brocart, soie ivoire
//     ou le nom est calligraphie, sceau vermillon (le jour), baguette.
// Branches en maki-e : laque noire, arete d'or.
// Animation : les fleurs s'ouvrent une a une, les branches bougent au vent, les
// petales se detachent. Sous la souris, une bourrasque.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const KANJI = ["一", "二", "三", "四", "五", "六", "七"];
const PETAL = "M0 0 C-5.2 -2.4 -5.4 -8.2 -1.6 -10.6 L0 -8.9 L1.6 -10.6 C5.4 -8.2 5.2 -2.4 0 0 Z";

type Twig = { pts: Pt[]; w: number };
/** Branche haute (droite) et branche basse (gauche) */
const TWIGS: Record<"hi" | "lo", Twig[]> = {
  hi: [
    { pts: [[232, 40], [196, 8], [160, 40], [100, 20]], w: 7 },
    { pts: [[150, 31], [128, 40], [112, 34], [92, 46]], w: 2.4 },
    { pts: [[118, 26], [96, 14], [84, 24], [58, 18]], w: 2.2 },
    { pts: [[222, 30], [194, 62], [220, 96], [204, 146]], w: 4.6 },
    { pts: [[208, 80], [196, 92], [192, 100], [180, 104]], w: 1.9 },
    { pts: [[210, 118], [216, 140], [214, 154], [218, 172]], w: 1.8 },
    { pts: [[186, 26], [176, 40], [178, 50], [168, 62]], w: 2 },
  ],
  lo: [
    { pts: [[-10, 262], [34, 226], [-8, 176], [16, 118]], w: 7 },
    { pts: [[14, 226], [34, 222], [44, 236], [70, 232]], w: 2.8 },
    { pts: [[9, 178], [24, 168], [26, 156], [36, 148]], w: 2 },
    { pts: [[8, 150], [-2, 130], [6, 108], [2, 84]], w: 2.4 },
    { pts: [[40, 230], [52, 218], [58, 220], [66, 212]], w: 1.6 },
  ],
};
type Flower = { x: number; y: number; s: number; a: number; c: number; bud: boolean };
const BOUGHS = (Object.keys(TWIGS) as (keyof typeof TWIGS)[]).map((k, kk) => {
  const r = rng(405 + kk * 7);
  const wood = TWIGS[k].map((t) => {
    const s = bez(t.pts, 30);
    // Ecorce noueuse : l'epaisseur respire
    return { d: taper(s, (u) => t.w * (1 - 0.72 * u) * (1 + 0.16 * Math.sin(u * 23 + t.w))), s, w: t.w };
  });
  const flowers: Flower[] = [];
  wood.forEach(({ s, w }, j) => {
    const step = j === 0 || w > 4 ? 4 : 3;
    for (let i = j === 0 ? 7 : 8; i <= 30; i += step) {
      const { n } = dir(s, i);
      const m = 1 + Math.floor(r() * 2.2);
      for (let q = 0; q < m; q++) {
        const o = (r() - 0.5) * 13;
        flowers.push({ x: s[i][0] + n[0] * o + (r() - 0.5) * 5, y: s[i][1] + n[1] * o + (r() - 0.5) * 5, s: 0.5 + r() * 0.48, a: r() * 360, c: Math.floor(r() * 3), bud: r() < 0.16 });
      }
    }
  });
  flowers.sort((a, b) => a.s - b.s);
  return { k, wood, flowers };
});

const FALL = (() => {
  const r = rng(77);
  return Array.from({ length: 14 }, (_, i) => ({ x: i % 3 ? 10 + r() * 60 : r() * 220, y: -4 + r() * 30, s: 0.45 + r() * 0.4, t: 7 + r() * 6, d: -r() * 13, a: r() * 360 }));
})();

export function LaqueDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kk-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="16" y2="20" spreadMethod="reflect">
        <Stops s={[[0, "#fff4c8"], [0.28, "#e6b850"], [0.55, "#94611a"], [0.8, "#f6d88a"], [1, "#c08c30"]]} />
      </linearGradient>
      <linearGradient id="kk-rod" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#0c0606"], [0.22, "#7a4a40"], [0.34, "#2a1412"], [0.75, "#0a0404"], [1, "#2c1410"]]} />
      </linearGradient>
      <linearGradient id="kk-cap" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#8a5a14"], [0.25, "#fff0b8"], [0.55, "#d8a840"], [1, "#6a4208"]]} />
      </linearGradient>
      <linearGradient id="kk-silk" x1="0" y1="0" x2="0.2" y2="1">
        <Stops s={[[0, "#fbf3de"], [0.6, "#f2e5c6"], [1, "#e2cfa2"]]} />
      </linearGradient>
      {["#ffffff,#ffd3e2,#f58fb4", "#fff4f8,#ffbfd5,#e86f9c", "#fffafc,#ffe2ec,#f7a6c2"].map((c, i) => {
        const [a, b, d] = c.split(",");
        return (
          <radialGradient key={i} id={`kk-p${i}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="10.6">
            <Stops s={[[0, d], [0.35, b], [1, a]]} />
          </radialGradient>
        );
      })}
      {/* Brocart : losanges et fleurs d'or sur soie pourpre */}
      <linearGradient id="kk-drop" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(40,10,8,0.6)"], [0.4, "rgba(40,10,8,0.22)"], [1, "rgba(40,10,8,0)"]]} />
      </linearGradient>
      <pattern id="kk-brocade" y="3" width="11" height="11" patternUnits="userSpaceOnUse">
        <rect width="11" height="11" fill="#7c1526" />
        <path d="M5.5 0 L11 5.5 L5.5 11 L0 5.5 Z" fill="#5c0c1c" stroke="#e0b050" strokeWidth="0.55" />
        {[0, 90, 180, 270].map((a) => (
          <ellipse key={a} cx="5.5" cy="3.7" rx="1" ry="1.7" fill="#f2cf7c" transform={`rotate(${a} 5.5 5.5)`} />
        ))}
        <circle cx="5.5" cy="5.5" r="0.8" fill="#7c1526" />
      </pattern>
      {/* Seigaiha : vagues tissees dans la soie */}
      <pattern id="kk-waves" width="16" height="8" patternUnits="userSpaceOnUse">
        {[[0, 8], [16, 8], [8, 4], [0, 0], [16, 0], [8, 12]].map(([x, y]) =>
          [7.6, 5.2, 2.8].map((r) => <circle key={`${x}${y}${r}`} cx={x} cy={y} r={r} fill="none" stroke="#c79a4c" strokeWidth="0.35" />),
        )}
      </pattern>
      <pattern id="kk-dust" width="80" height="80" patternUnits="userSpaceOnUse">
        <image href={grain("0.9", "0 0 0 0 1  0 0 0 0 0.8  0 0 0 0 0.35  0 0 0 5 -3.4", 80)} width="80" height="80" />
      </pattern>
      {[0, 1, 2].map((c) => (
        <symbol key={c} id={`kk-f${c}`} viewBox="-12 -12 24 24" overflow="visible">
          <g fill={`url(#kk-p${c})`} stroke="#c94a78" strokeWidth="0.42" strokeLinejoin="round">
            {[0, 72, 144, 216, 288].map((a) => (
              <path key={a} d={PETAL} transform={`rotate(${a})`} />
            ))}
          </g>
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i * 40 * Math.PI) / 180;
            const l = i % 2 ? 4.6 : 3.6;
            return (
              <g key={i}>
                <path d={`M0 0 L${f2(l * Math.cos(a))} ${f2(l * Math.sin(a))}`} stroke="#b03062" strokeWidth="0.4" />
                <circle cx={f2(l * Math.cos(a))} cy={f2(l * Math.sin(a))} r="0.65" fill="#ffd257" />
              </g>
            );
          })}
        </symbol>
      ))}
      <symbol id="kk-bud" viewBox="-12 -12 24 24" overflow="visible">
        <path d="M0 7 V2" stroke="#7a3a2a" strokeWidth="1" />
        <path d="M0 3 C-5 1 -4.4 -6 0 -8 C4.4 -6 5 1 0 3 Z" fill="#f07aa4" stroke="#b03062" strokeWidth="0.45" />
        <path d="M-2.6 2.6 Q0 -1.6 2.6 2.6 Z" fill="#8a2a3a" />
      </symbol>
      {BOUGHS.map((b) => (
        <symbol key={b.k} id={`kk-${b.k}`} viewBox="0 0 220 307" overflow="visible">
          {b.wood.map((w, i) => (
            <path key={i} d={w.d} fill="url(#kk-gold)" stroke="url(#kk-gold)" strokeWidth="1.5" strokeLinejoin="round" />
          ))}
          {b.wood.map((w, i) => (
            <path key={i} d={w.d} fill="#1c0d0c" transform="translate(0.3 0.5)" />
          ))}
        </symbol>
      ))}
      <symbol id="kk-mount" viewBox="0 0 220 307">
        {/* Ombre du montage sur la peinture */}
        <rect x="0" y="20" width="220" height="12" fill="url(#kk-drop)" />
        <rect x="0" y="20" width="220" height="12" fill="url(#kk-drop)" transform="translate(0 265) scale(1 -1)" />
        <rect x="0" y="3" width="220" height="11" fill="url(#kk-brocade)" transform="translate(0 6.4)" />
        <path d="M0 20.4 H220" stroke="#f2cf7c" strokeWidth="1.1" />
        <rect x="0" y="0" width="220" height="9.4" fill="url(#kk-rod)" />
        <rect x="0" y="0" width="220" height="9.4" fill="url(#kk-dust)" opacity="0.9" />
        {/* Bas du rouleau, d'un bord a l'autre */}
        <rect x="0" y="245" width="220" height="11" fill="url(#kk-brocade)" />
        <path d="M0 245 H220 M0 256 H220" stroke="#f2cf7c" strokeWidth="1.1" />
        <rect x="0" y="256.5" width="220" height="40" fill="url(#kk-silk)" />
        <rect x="0" y="256.5" width="220" height="40" fill="url(#kk-waves)" opacity="0.5" />
        <rect x="0" y="256.5" width="220" height="2" fill="#5a3a10" opacity="0.25" />
        <rect x="0" y="296" width="220" height="11" fill="url(#kk-rod)" />
        <rect x="0" y="296" width="220" height="11" fill="url(#kk-dust)" opacity="0.9" />
        {[[0, 0, 9.4], [209, 0, 9.4], [0, 296, 11], [209, 296, 11]].map(([x, y, h]) => (
          <g key={`${x}${y}`}>
            <rect x={x} y={y} width="11" height={h} fill="url(#kk-cap)" />
            <path d={`M${x ? x : 11} ${y} v${h}`} stroke="#3c2204" strokeWidth="0.9" />
            <path d={`M${x ? x + 3 : 8} ${y} v${h}`} stroke="#3c2204" strokeWidth="0.5" />
          </g>
        ))}
        {/* Sceau vermillon, encre irreguliere */}
        <path d="M180 263.4 Q192 262.4 204.4 263.2 Q205.6 276 204.6 289.6 Q192 290.6 179.8 289.8 Q178.8 276 180 263.4 Z" fill="#c01822" />
        <path d="M182.4 266 H202.2 V287.2 H182.4 Z" fill="none" stroke="#fbe6d6" strokeWidth="0.9" />
      </symbol>
    </>
  );
}

export function Laque({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kk">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="kk-light" />
      {BOUGHS.map((b) => (
        <div key={b.k} className={`kk-bough kk-${b.k}`}>
          <Layer>
            <use href={`#kk-${b.k}`} />
            {b.flowers.map((f, i) => {
              const w = 22 * f.s;
              return (
                <g key={i} transform={`translate(${f2(f.x)} ${f2(f.y)}) rotate(${f.a.toFixed(0)})`}>
                  <use className="kk-bloom" style={{ "--i": i } as CSSProperties} href={f.bud ? "#kk-bud" : `#kk-f${f.c}`} x={f2(-w / 2)} y={f2(-w / 2)} width={f2(w)} height={f2(w)} />
                </g>
              );
            })}
          </Layer>
        </div>
      ))}
      <Layer>
        <use href="#kk-mount" />
      </Layer>
      <div className="kk-fall">
        {FALL.map((p, i) => (
          <i key={i} style={{ left: `${f2(p.x / 2.2)}%`, top: `${f2(p.y / 3.07)}%`, "--t": `${f2(p.t)}s`, "--d": `${f2(p.d)}s`, "--a": `${p.a.toFixed(0)}deg`, "--s": f2(p.s) } as CSSProperties}>
            <svg viewBox="-6 -11 12 12" aria-hidden>
              <path d={PETAL} fill={`url(#kk-p${i % 3})`} stroke="#d8608c" strokeWidth="0.3" />
            </svg>
          </i>
        ))}
      </div>
      <div className="kk-name" style={{ fontSize: fit(card.name, 1.75, 13, 1.02) }}>
        {card.name}
      </div>
      <div className="kk-sub fr-line">
        <b title="Rang de favori AniList">{rankTxt(card.rank)}</b> {card.anime || "—"}
      </div>
      <div className="kk-day" title={`Jour ${d} sur 7`}>
        {KANJI[d - 1]}
      </div>
    </div>
  );
}
