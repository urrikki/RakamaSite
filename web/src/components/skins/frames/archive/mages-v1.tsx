import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "../kit";
import { f2, grain, trace, type Pt } from "../trace";
import "./mages-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Les Rois mages » (id epiphanie), creee le 2026-12-12 a la place du
// Tresor des rois (1/1 deux fois : le blason enfermait le perso).
// Theme : l'Epiphanie, la nuit ou trois rois suivent une etoile. Emotion : le
// silence d'un long voyage.
//   - haut : l'etoile du berger (elle porte le rang), sa trainee d'or balaie le
//     ciel jusqu'au coin gauche ;
//   - cotes : le ciel etoile, puis de hautes dunes qui encadrent le perso ;
//   - bas : la crete ou passe la caravane, trois rois couronnes sur leurs
//     dromadaires ; le nom est grave dans le sable.
// Animation : la caravane avance sans fin sur la crete, l'etoile respire, la
// poussiere d'or coule de sa trainee.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Dromadaire au pas, tourne vers la droite (sol a y 88) */
const CAMEL: Pt[] = [
  [13, 41], [20, 35], [30, 32], [38, 21], [45, 16], [52, 21], [59, 31], [67, 35], [75, 36], [80, 29], [82, 16], [85, 7], [90, 4], [96, 6], [102, 10], [101, 13], [95, 14], [90, 15], [90, 26],
  [87, 39], [80, 48], [75, 52], [75, 62], [76, 74], [79, 86], [82, 88, 1], [73, 88, 1], [71, 74], [67, 56], [64, 62], [60, 74], [56, 86], [58, 88, 1], [50, 88, 1], [53, 74], [56, 60], [55, 52],
  [46, 52], [36, 50], [34, 58], [30, 67], [32, 78], [35, 88, 1], [27, 88, 1], [26, 76], [23, 66], [23, 57], [18, 63], [13, 72], [11, 81], [10, 88, 1], [3, 88, 1], [6, 78], [8, 67], [12, 56], [12, 48],
];
const ROBE: Pt[] = [[33, 37], [35, 20], [38, 4], [43, -5], [50, -6], [55, 1], [58, 12], [64, 18], [67, 22], [60, 25], [60, 37, 1], [46, 41]];
const CLOAK: Pt[] = [[41, -3], [35, 6], [28, 22], [21, 42], [30, 40], [37, 24], [43, 8]];

/** Cretes des dunes, du fond vers l'avant */
const crest = (pts: Pt[]) => {
  const line = trace(pts, false);
  return { line, fill: `${line} L230 320 L-10 320 Z` };
};
const FAR = crest([[-10, 146], [8, 154], [26, 176], [44, 202], [70, 226], [108, 236], [146, 230], [176, 208], [196, 182], [212, 164], [230, 156]]);
const MID = crest([[-10, 219], [14, 223], [40, 237], [76, 248], [118, 250], [160, 244], [192, 231], [230, 217]]);
const NEAR = crest([[-10, 257], [30, 254], [72, 259], [116, 267], [158, 263], [196, 253], [230, 251]]);
/** Le chemin de la caravane : la crete MID, echantillonnee pour les images cles (voir mages.css) */
const RIPPLES = (() => {
  const r = rng(61);
  return Array.from({ length: 13 }, (_, i) => {
    const y = 262 + i * 3.7;
    const a = 1 + i * 0.12;
    return trace(Array.from({ length: 12 }, (_, k) => [-6 + k * 21, y + Math.sin(k * 1.25 + i * 0.9) * a + (r() - 0.5) * 1.4] as Pt), false);
  }).join(" ");
})();

const SKY = (() => {
  const r = rng(601);
  const out: { x: number; y: number; s: number }[] = [];
  while (out.length < 90) {
    const x = r() * 220;
    const y = r() ** 1.3 * 190;
    if (Math.hypot((x - 110) / 78, (y - 138) / 84) < 1) continue;
    out.push({ x, y, s: 0.3 + r() ** 3 * 0.9 });
  }
  return out;
})();

/** Etoile du berger et sa trainee */
const SX = 184;
const SY = 33;
const TAIL = [
  "M184 33 C150 12 96 2 -8 30 L-8 54 C86 12 140 18 184 33 Z",
  "M184 33 C150 16 100 10 -8 44 L-8 66 C80 20 140 24 184 33 Z",
];
const DUST = (() => {
  const r = rng(24);
  return Array.from({ length: 54 }, () => {
    const u = r() ** 0.8;
    const x = SX - 12 - u * 186;
    const y = SY - 14 * Math.sin(Math.PI * u * 0.8) + u * 18 + (r() - 0.5) * (6 + u * 26);
    return { x, y, s: 0.4 + r() * 1.1 * (1 - u * 0.4) };
  });
})();

export function MagesDefs(): ReactElement {
  return (
    <>
      <linearGradient id="mj-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="18" y2="22" spreadMethod="reflect">
        <Stops s={[[0, "#fff6cf"], [0.25, "#f3c75e"], [0.5, "#a96f1a"], [0.75, "#ffe192"], [1, "#c98f2c"]]} />
      </linearGradient>
      <linearGradient id="mj-tail" gradientUnits="userSpaceOnUse" x1={SX} y1="0" x2="-6" y2="0">
        <Stops s={[[0, "rgba(255,246,208,0.95)"], [0.25, "rgba(255,214,120,0.6)"], [0.7, "rgba(255,186,84,0.24)"], [1, "rgba(255,170,70,0)"]]} />
      </linearGradient>
      <radialGradient id="mj-halo">
        <Stops s={[[0, "rgba(255,244,200,0.95)"], [0.22, "rgba(255,212,120,0.55)"], [0.6, "rgba(255,180,80,0.15)"], [1, "rgba(255,170,70,0)"]]} />
      </radialGradient>
      {/* Dunes : le flanc eclaire par l'etoile a droite, l'ombre bleue a gauche */}
      <linearGradient id="mj-far" gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="40" y2="290">
        <Stops s={[[0, "#8c6a6e"], [0.22, "#4c3f72"], [1, "#1c1e4e"]]} />
      </linearGradient>
      <linearGradient id="mj-mid" gradientUnits="userSpaceOnUse" x1="0" y1="212" x2="0" y2="280">
        <Stops s={[[0, "#c08a50"], [0.3, "#6d4c66"], [1, "#241f52"]]} />
      </linearGradient>
      <linearGradient id="mj-near" gradientUnits="userSpaceOnUse" x1="0" y1="246" x2="0" y2="307">
        <Stops s={[[0, "#e6b066"], [0.16, "#9a6a58"], [0.5, "#3f2f58"], [1, "#120f32"]]} />
      </linearGradient>
      <pattern id="mj-grain" width="96" height="96" patternUnits="userSpaceOnUse">
        <image href={grain("0.8", "0 0 0 0 1  0 0 0 0 0.82  0 0 0 0 0.5  0 0 0 2.4 -1.35")} width="96" height="96" />
      </pattern>
      <symbol id="mj-dunes" viewBox="0 0 220 307">
        <path d={FAR.fill} fill="url(#mj-far)" />
        <path d={FAR.fill} fill="url(#mj-grain)" opacity="0.3" />
        <path d={FAR.line} fill="none" stroke="#ffdf9c" strokeWidth="1.1" opacity="0.9" />
        <path d={MID.fill} fill="url(#mj-mid)" />
        <path d={MID.fill} fill="url(#mj-grain)" opacity="0.35" />
        <path d={MID.line} fill="none" stroke="#ffe7ae" strokeWidth="1.2" />
      </symbol>
      <symbol id="mj-near-s" viewBox="0 0 220 307">
        <path d={NEAR.fill} fill="url(#mj-near)" />
        <path d={RIPPLES} fill="none" stroke="#f2c47c" strokeWidth="0.6" opacity="0.32" />
        <path d={NEAR.fill} fill="url(#mj-grain)" opacity="0.4" />
        <path d={NEAR.line} fill="none" stroke="#fff0c4" strokeWidth="1.3" />
      </symbol>
      {/* Un roi : liseré d'or du cote de l'etoile, couronne, tapis de selle */}
      <symbol id="mj-king" viewBox="0 -24 104 114" overflow="visible">
        {[CLOAK, CAMEL, ROBE].map((s, i) => (
          <path key={i} d={trace(s)} fill="#ffd98a" stroke="#ffd98a" strokeWidth="1.6" transform="translate(1.2 -1.2)" />
        ))}
        <circle cx="49.2" cy="-12.2" r="6.4" fill="#ffd98a" />
        <path d={trace(CLOAK)} fill="#5a1430" />
        <path d={trace(CAMEL)} fill="#1a1238" />
        <path d={trace(ROBE)} fill="#2b1a4c" />
        <circle cx="48" cy="-11" r="6" fill="#1a1238" />
        <path d="M29 39 Q46 45 64 38 L66 50 Q47 57 28 50 Z" fill="#7a1c3a" stroke="url(#mj-gold)" strokeWidth="1.6" />
        <path d="M29 51 V56 M34 53 V58 M40 54 V59 M46 54.5 V59.5 M52 54 V59 M58 53 V58 M64 51 V56" stroke="#f3c75e" strokeWidth="1.2" />
        <path d="M40.6 -14 L39.4 -23 L43.6 -18.6 L47.6 -25.4 L51.6 -18.8 L56 -23.4 L55 -14 Q48 -11.6 40.6 -14 Z" fill="url(#mj-gold)" stroke="#4a2804" strokeWidth="0.6" />
        <path d="M86 9 Q76 26 62 22" fill="none" stroke="#f3c75e" strokeWidth="0.9" />
      </symbol>
      <symbol id="mj-star" viewBox="-60 -60 120 120" overflow="visible">
        <polygon points={starPts(0, 0, 4, 58, 5)} fill="#ffe9ae" opacity="0.85" />
        <polygon points={starPts(0, 0, 4, 34, 5.4, -Math.PI / 4)} fill="#ffd98a" opacity="0.85" />
        <polygon points={starPts(0, 0, 16, 23, 16.6)} fill="url(#mj-gold)" stroke="#5a3206" strokeWidth="0.8" strokeLinejoin="round" />
        <circle r="16" fill="#1a1440" stroke="url(#mj-gold)" strokeWidth="1.8" />
        <circle r="13.6" fill="none" stroke="#f3c75e" strokeWidth="0.4" strokeDasharray="0.6 1.6" />
      </symbol>
    </>
  );
}

export function Mages({ card }: P) {
  return (
    <div className="sk sk-mj">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="mj-night" />
      <Layer>
        {SKY.map((s, i) => (
          <circle key={i} cx={f2(s.x)} cy={f2(s.y)} r={f2(s.s)} fill={i % 5 ? "#ffffff" : "#ffe3a0"} />
        ))}
      </Layer>
      <Layer className="mj-tail">
        {TAIL.map((d, i) => (
          <path key={i} d={d} fill="url(#mj-tail)" opacity={i ? 0.6 : 0.85} />
        ))}
      </Layer>
      {[0, 1, 2].map((k) => (
        <Layer key={k} className="mj-dust">
          {DUST.map((s, i) => i % 3 === k && <polygon key={i} points={starPts(s.x, s.y, 4, s.s * 2, s.s * 0.5)} fill="#fff2c4" />)}
        </Layer>
      ))}

      <div className="mj-starbox">
        <i className="mj-halo" />
        <svg viewBox="-60 -60 120 120" aria-hidden>
          <use href="#mj-star" x="-60" y="-60" width="120" height="120" />
        </svg>
      </div>
      <b className="mj-rank" title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.15, 3.9, 0.74) }}>
        {rankTxt(card.rank)}
      </b>

      <Layer>
        <use href="#mj-dunes" />
      </Layer>
      {[0, 1, 2].map((i) => (
        <div key={i} className="mj-walk" style={{ "--i": i } as CSSProperties}>
          <svg viewBox="0 -24 104 114" aria-hidden>
            <use href="#mj-king" x="0" y="-24" width="104" height="114" />
          </svg>
        </div>
      ))}
      <Layer>
        <use href="#mj-near-s" />
      </Layer>

      <div className="mj-name" style={{ fontSize: fit(card.name, 1.75, 13, 1) }}>
        {card.name}
      </div>
      <div className="mj-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
