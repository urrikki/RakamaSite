import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "./kit";
import { bez, f2, taper, trace, type Pt } from "./trace";
import "./topo.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Releve topographique » (id timbre), refaite le 2026-12-12.
// Urrikki : « l'idee est bonne mais l'execution mauvaise », on voyait la carte
// et plus le perso. Theme : le perso est un territoire qu'on explore. Emotion :
// l'appel de l'aventure.
//   - au centre, le perso intact, en couleurs ; plus on s'eloigne du visage,
//     plus l'image devient une carte (courbes de niveau calculees) ;
//   - coins : trois vrais massifs, courbes cotees et teintes d'altitude, forets,
//     riviere et lac ;
//   - haut droite : la rose des vents ;
//   - gauche : le sentier balise qui monte au fanion ;
//   - bas : le cartouche de la feuille, d'un bord a l'autre, et l'echelle.
// Animation : le sentier se trace, un marcheur le suit, la rose cherche le nord.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Massif : courbes emboitees autour d'un sommet ; rayon irregulier */
function massif(cx: number, cy: number, R: number, n: number, seed: number) {
  const r = rng(seed);
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  return Array.from({ length: n }, (_, i) => {
    const k = 1 - i / n;
    const pts = Array.from({ length: 40 }, (_, j) => {
      const a = (j / 40) * Math.PI * 2;
      const w = 1 + 0.16 * Math.sin(a * 2 + ph[0] + i * 0.12) + 0.1 * Math.sin(a * 3 + ph[1] - i * 0.2) + 0.06 * Math.sin(a * 5 + ph[2]) * k + 0.03 * Math.sin(a * 9 + ph[3] + i);
      return [cx + i * 0.5 + Math.cos(a) * R * k * w, cy - i * 0.35 + Math.sin(a) * R * k * w] as Pt;
    });
    return trace(pts);
  });
}
/** Teintes d'altitude, de la vallee au sommet */
const ALT = ["#b9cf94", "#c9d79a", "#d8dc9f", "#e6dc9c", "#ecd08a", "#e5b974", "#d9a064", "#cf8d58", "#dba67c", "#ecd0b4", "#fbf3e8", "#ffffff"];
const MASSIFS = [massif(14, 22, 62, 12, 11), massif(6, 226, 56, 11, 5), massif(214, 214, 58, 11, 23)];
const RIVER = taper(bez([[226, 92], [190, 112], [226, 138], [196, 160]], 40).concat(bez([[196, 160], [176, 178], [172, 206], [160, 250]], 30).slice(1)), (u) => 2 + u * 4.4);
const LAKE = trace([[206, 104], [214, 98], [224, 100], [226, 114], [216, 120], [207, 114]]);
const ROAD = trace([[64, -6], [84, 10], [112, 12], [140, 5], [158, 14], [160, 30], [172, 52], [200, 70], [226, 72]], false);
const TRAIL = trace([[38, 250], [44, 232], [28, 218], [36, 200], [22, 186], [30, 168], [18, 150], [26, 130], [17, 112]], false);
const FLAG: Pt = [17, 112];

const TREES = (() => {
  const r = rng(40);
  const spots: [number, number, number, number, number][] = [[10, 94, 12, 12, 9], [206, 148, 12, 14, 10], [56, 240, 14, 8, 9], [204, 84, 12, 8, 6]];
  return spots.flatMap(([x, y, w, h, n]) => Array.from({ length: n }, () => [x + (r() - 0.5) * 2 * w, y + (r() - 0.5) * 2 * h] as Pt)).sort((a, b) => a[1] - b[1]);
})();
const HOUSES: Pt[] = [[150, 16], [156, 9], [165, 22], [171, 40], [88, 5], [96, 17]];

export function TopoDefs(): ReactElement {
  return (
    <>
      {/* Courbes de niveau : luminance lissee, paliers, bords des paliers */}
      <filter id="tp-topo" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
        <feGaussianBlur in="lum" stdDeviation="2.6" result="soft" />
        <feComponentTransfer in="soft" result="steps">
          <feFuncR type="discrete" tableValues="0 0.143 0.286 0.429 0.571 0.714 0.857 1" />
          <feFuncG type="discrete" tableValues="0 0.143 0.286 0.429 0.571 0.714 0.857 1" />
          <feFuncB type="discrete" tableValues="0 0.143 0.286 0.429 0.571 0.714 0.857 1" />
        </feComponentTransfer>
        <feConvolveMatrix in="steps" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e1" />
        <feConvolveMatrix in="steps" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="e2" />
        <feComposite in="e1" in2="e2" operator="arithmetic" k2="1" k3="1" result="edges" />
        <feColorMatrix in="edges" type="matrix" values="0 0 0 0 0.52  0 0 0 0 0.32  0 0 0 0 0.17  1.5 0 0 0 0" result="lines" />
        {/* Teinte d'altitude : vert dans les creux, ocre sur les hauteurs */}
        <feComponentTransfer in="steps" result="hyps">
          <feFuncR type="table" tableValues="0.55 0.66 0.8 0.88 0.92 0.95" />
          <feFuncG type="table" tableValues="0.62 0.74 0.82 0.82 0.85 0.93" />
          <feFuncB type="table" tableValues="0.5 0.56 0.6 0.58 0.66 0.86" />
        </feComponentTransfer>
        {/* L'image, ternie en encres de carte */}
        <feColorMatrix in="SourceGraphic" type="saturate" values="0.62" result="desat" />
        <feComponentTransfer in="desat" result="ink">
          <feFuncR type="linear" slope="0.66" intercept="0.31" />
          <feFuncG type="linear" slope="0.64" intercept="0.29" />
          <feFuncB type="linear" slope="0.56" intercept="0.24" />
        </feComponentTransfer>
        <feBlend in="ink" in2="hyps" mode="multiply" result="map0" />
        <feComposite in="map0" in2="ink" operator="arithmetic" k2="0.45" k3="0.55" result="map" />
        <feMerge>
          <feMergeNode in="map" />
          <feMergeNode in="lines" />
        </feMerge>
      </filter>
      <linearGradient id="tp-paper" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fbf5e2"], [1, "#ecdfba"]]} />
      </linearGradient>
      <radialGradient id="tp-light" cx="0.3" cy="0.26" r="0.8">
        <Stops s={[[0, "rgba(255,255,255,0.6)"], [0.45, "rgba(255,255,255,0)"], [1, "rgba(70,40,10,0.38)"]]} />
      </radialGradient>
      <symbol id="tp-land" viewBox="0 0 220 307">
        <path d={RIVER} fill="#3f86b8" stroke="#22577e" strokeWidth="0.7" />
        <path d={LAKE} fill="#5aa3cf" stroke="#22577e" strokeWidth="0.8" />
        <path d="M210 108 h6 M213 112 h7 M216 104 h6" stroke="#d8efff" strokeWidth="0.7" strokeLinecap="round" />
        {MASSIFS.map((m, i) => (
          <g key={i}>
            <path d={m[0]} fill="#3a2410" opacity="0.28" transform="translate(2 2.6)" />
            {m.map((d, j) => (
              <path key={j} d={d} fill={ALT[Math.min(ALT.length - 1, Math.round((j * 11) / (m.length - 1)))]} stroke="#7d4a20" strokeWidth={j % 4 === 0 ? 1.2 : 0.55} />
            ))}
            <path d={m[0]} fill="url(#tp-light)" />
          </g>
        ))}
        <path d={ROAD} fill="none" stroke="#2a2420" strokeWidth="4" />
        <path d={ROAD} fill="none" stroke="#ffd257" strokeWidth="2.6" />
        {HOUSES.map(([x, y], i) => (
          <rect key={i} x={x - 1.9} y={y - 1.5} width={i % 2 ? 3 : 4.4} height="3" fill="#2a2420" transform={`rotate(${i * 23} ${x} ${y})`} />
        ))}
        {TREES.map(([x, y], i) => (
          <g key={i}>
            <ellipse cx={f2(x + 1)} cy={f2(y + 0.8)} rx="2.6" ry="1" fill="#2a2420" opacity="0.3" />
            <path d={`M${f2(x)} ${f2(y - 7)} l3 6.6 h-6 Z`} fill={i % 3 ? "#3f7a45" : "#5c9850"} stroke="#173a20" strokeWidth="0.5" strokeLinejoin="round" />
          </g>
        ))}
        {([[21, 20, "3 776"], [21, 238, "2 408"], [198, 212, "2 915"]] as [number, number, string][]).map(([x, y, h]) => (
          <g key={h}>
            <path d={`M${x} ${y - 3.4} l3 5 h-6 Z`} fill="#2a2420" />
            <text x={x} y={y + 8} textAnchor="middle" fill="#2a2420" style={{ font: '700 6px "Space Grotesk", sans-serif' }}>
              {h}
            </text>
          </g>
        ))}
      </symbol>
      <symbol id="tp-rose" viewBox="-30 -30 60 60" overflow="visible">
        <circle r="25" fill="#000" opacity="0.28" cx="1.4" cy="2" />
        <circle r="25" fill="url(#tp-paper)" stroke="#2a2420" strokeWidth="1.4" />
        <circle r="21.6" fill="none" stroke="#2a2420" strokeWidth="2.6" strokeDasharray="3.39 3.4" />
        <circle r="18.4" fill="none" stroke="#2a2420" strokeWidth="0.5" />
      </symbol>
      <symbol id="tp-needle" viewBox="-30 -30 60 60" overflow="visible">
        <polygon points={starPts(0, 0, 4, 12, 3.2, -Math.PI / 4)} fill="#c9a24a" stroke="#2a2420" strokeWidth="0.7" />
        <path d="M0 -19 L4 -4 L19 0 L4 4 L0 19 L-4 4 L-19 0 L-4 -4 Z" fill="#fbf5e2" stroke="#2a2420" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M0 -19 L4 -4 L0 0 Z M19 0 L4 4 L0 0 Z M0 19 L-4 4 L0 0 Z M-19 0 L-4 -4 L0 0 Z" fill="#2a2420" />
        <path d="M0 -19 L4 -4 L0 0 L-4 -4 Z" fill="#c8202a" stroke="#6a0e12" strokeWidth="0.6" />
        <circle r="2.2" fill="#c9a24a" stroke="#2a2420" strokeWidth="0.6" />
      </symbol>
      <symbol id="tp-legend" viewBox="0 0 220 307">
        <path d="M-2 250 H222 V309 H-2 Z" fill="url(#tp-paper)" />
        <path d="M0 250 H220" stroke="#2a2420" strokeWidth="1.8" />
        <path d="M0 253.4 H220" stroke="#2a2420" strokeWidth="0.6" />
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={10 + i * 10} y="297.4" width="10" height="3.4" fill={i % 2 ? "#fbf5e2" : "#2a2420"} stroke="#2a2420" strokeWidth="0.5" />
        ))}
        {/* Cadre gradue de la feuille */}
        <rect x="1.6" y="1.6" width="216.8" height="303.8" rx="8" fill="none" stroke="#fbf5e2" strokeWidth="3.4" />
        <rect x="1.6" y="1.6" width="216.8" height="303.8" rx="8" fill="none" stroke="#2a2420" strokeWidth="2" strokeDasharray="9 9" />
        <rect x="3.4" y="3.4" width="213.2" height="300.2" rx="7" fill="none" stroke="#2a2420" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Topo({ card }: P) {
  return (
    <div className="sk sk-tp">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Win x={0} y={0} w={220} h={307} className="tp-map">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#tp-land" />
      </Layer>
      <Layer>
        <path className="tp-trail tp-trail-w" d={TRAIL} pathLength={1} />
        <path className="tp-trail tp-trail-r" d={TRAIL} pathLength={1} />
        <g className="tp-flag" style={{ transformOrigin: `${FLAG[0]}px ${FLAG[1]}px` } as CSSProperties}>
          <path d={`M${FLAG[0]} ${FLAG[1]} v-20`} stroke="#2a2420" strokeWidth="1.4" />
          <path d={`M${FLAG[0]} ${FLAG[1] - 20} l15 4.6 l-15 4.6 Z`} fill="#d8232c" stroke="#6a0e12" strokeWidth="0.7" strokeLinejoin="round" />
          <circle cx={FLAG[0]} cy={FLAG[1]} r="2.2" fill="#d8232c" stroke="#fbf5e2" strokeWidth="0.8" />
        </g>
      </Layer>
      <i className="tp-fold" />
      <div className="tp-rose">
        <svg viewBox="-30 -30 60 60" aria-hidden>
          <use href="#tp-rose" x="-30" y="-30" width="60" height="60" />
        </svg>
        <svg className="tp-needle" viewBox="-30 -30 60 60" aria-hidden>
          <use href="#tp-needle" x="-30" y="-30" width="60" height="60" />
        </svg>
      </div>
      <Layer>
        <use href="#tp-legend" />
      </Layer>
      <div className="tp-name fr-line" style={{ fontSize: fit(card.name, 2.1, 12.5, 1.2) }}>
        {card.name}
      </div>
      <div className="tp-anime fr-line">{card.anime || "—"}</div>
      <div className="tp-sheet-no" title="Rang de favori AniList">
        Feuille n° {rankTxt(card.rank).replace("#", "")}
      </div>
    </div>
  );
}
