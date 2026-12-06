import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, chamfer, fit, frameMask, rankTxt, rng, starPts } from "./kit";
import "./glace.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Palais de glace » (id givre) : un miroir de cristal.
// Fenetre octogonale sertie d'argent, couronne d'eclats de glace
// facettes autour, fleche de cristal au sommet, flocons en filigrane.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WX = 22;
const WY = 40;
const WW = 176;
const WH = 186;
const WC = 24;
const WIN = chamfer(WX, WY, WW, WH, WC);

/** Eclats de glace poses le long du contour de la fenetre, pointes vers l'exterieur */
const SHARDS = (() => {
  const r = rng(11);
  const poly = [
    [WX + WC, WY], [WX + WW - WC, WY], [WX + WW, WY + WC], [WX + WW, WY + WH - WC],
    [WX + WW - WC, WY + WH], [WX + WC, WY + WH], [WX, WY + WH - WC], [WX, WY + WC],
  ];
  const out: { a: number[]; b: number[]; tip: number[]; mid: number[] }[] = [];
  for (let e = 0; e < 8; e++) {
    const [x0, y0] = poly[e];
    const [x1, y1] = poly[(e + 1) % 8];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    const nx = uy;
    const ny = -ux;
    // pas de grands eclats sur le bas (cache par la plaque du nom)
    if (e === 4) continue;
    const n = Math.max(1, Math.floor(len / 13));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const px = x0 + ux * len * t;
      const py = y0 + uy * len * t;
      const half = 3.4 + r() * 2.2;
      const L = (e === 0 ? 8 : 5) + r() * 9;
      const lean = (r() - 0.5) * 4;
      out.push({
        a: [px - ux * half, py - uy * half],
        b: [px + ux * half, py + uy * half],
        tip: [px + nx * L + ux * lean, py + ny * L + uy * lean],
        mid: [px + nx * L * 0.35, py + ny * L * 0.35],
      });
    }
  }
  return out;
})();

/** Fleche de cristal au sommet : eclats en eventail */
const SPIRE = [
  { x: 110, h: 34, w: 9 },
  { x: 96, h: 22, w: 7 },
  { x: 124, h: 22, w: 7 },
  { x: 84, h: 13, w: 5.5 },
  { x: 136, h: 13, w: 5.5 },
];

const pt = (p: number[]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Flocon en filigrane d'argent (6 bras ramifies) */
function Flake({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="url(#gl-silver)" strokeWidth="1.2" strokeLinecap="round" fill="none">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="0" y1="0" x2="0" y2={-r} />
          <path d={`M0 ${-r * 0.45} l${-r * 0.28} ${-r * 0.22} M0 ${-r * 0.45} l${r * 0.28} ${-r * 0.22} M0 ${-r * 0.75} l${-r * 0.18} ${-r * 0.14} M0 ${-r * 0.75} l${r * 0.18} ${-r * 0.14}`} />
        </g>
      ))}
      <circle r={r * 0.16} fill="url(#gl-silver)" stroke="none" />
    </g>
  );
}

/** Plaque hexagonale de cristal (rang, jour) */
const hexa = (cx: number, cy: number, w: number, h: number) =>
  `M${cx - w / 2} ${cy} L${cx - w / 2 + h / 2} ${cy - h / 2} H${cx + w / 2 - h / 2} L${cx + w / 2} ${cy} L${cx + w / 2 - h / 2} ${cy + h / 2} H${cx - w / 2 + h / 2} Z`;

export function GlaceDefs(): ReactElement {
  return (
    <>
      <Mat id="gl-night" s={[[0, "#0a1a33"], [0.22, "#163a66"], [0.4, "#0c2240"], [0.6, "#1d4475"], [0.8, "#0a1c36"], [1, "#132e55"]]} />
      <linearGradient id="gl-silver" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#6c7c94"], [0.2, "#f2f8ff"], [0.38, "#9fb2cc"], [0.52, "#ffffff"], [0.7, "#7d8fa8"], [0.86, "#e4eefb"], [1, "#5a6880"]]} />
      </linearGradient>
      <linearGradient id="gl-ice-l" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ffffff"], [0.35, "#d6f1ff"], [0.7, "#8fd0f5"], [1, "#4f9fd6"]]} />
      </linearGradient>
      <linearGradient id="gl-ice-d" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#a9dcf7"], [0.4, "#4f97cf"], [0.8, "#245a94"], [1, "#163a66"]]} />
      </linearGradient>
      <linearGradient id="gl-frost" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(230,246,255,0.42)"], [0.5, "rgba(170,215,245,0.28)"], [1, "rgba(120,180,230,0.36)"]]} />
      </linearGradient>
      <clipPath id="gl-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="gl-palace" viewBox="0 0 220 307">
        {/* Nuit de givre percee de la fenetre, grain */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gl-night)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.16" />
        <rect x="3" y="3" width="214" height="301" rx="9" fill="none" stroke="url(#gl-silver)" strokeWidth="2.4" />
        <rect x="6.6" y="6.6" width="206.8" height="293.8" rx="6.6" fill="none" stroke="#bfe8ff" strokeWidth="0.5" opacity="0.5" />
        {/* Eclats de glace facettes */}
        {SHARDS.map((s, i) => (
          <g key={i}>
            <polygon points={`${pt(s.a)} ${pt(s.tip)} ${pt(s.mid)}`} fill="url(#gl-ice-l)" />
            <polygon points={`${pt(s.mid)} ${pt(s.tip)} ${pt(s.b)}`} fill="url(#gl-ice-d)" />
            <polyline points={`${pt(s.a)} ${pt(s.tip)} ${pt(s.b)}`} fill="none" stroke="#e8f8ff" strokeWidth="0.5" opacity="0.8" />
          </g>
        ))}
        {/* Fleche de cristal */}
        {SPIRE.map((s, i) => (
          <g key={`s${i}`}>
            <polygon points={`${s.x - s.w},${WY + 1} ${s.x},${WY - s.h} ${s.x},${WY + 1}`} fill="url(#gl-ice-l)" />
            <polygon points={`${s.x},${WY + 1} ${s.x},${WY - s.h} ${s.x + s.w},${WY + 1}`} fill="url(#gl-ice-d)" />
            <polyline points={`${s.x - s.w},${WY + 1} ${s.x},${WY - s.h} ${s.x + s.w},${WY + 1}`} fill="none" stroke="#f2fbff" strokeWidth="0.55" />
          </g>
        ))}
        {/* Sertissage d'argent de la fenetre, ombre interieure */}
        <InnerShadow d={WIN} clip="gl-clip" />
        <path d={WIN} fill="none" stroke="url(#gl-silver)" strokeWidth="3" />
        <path d={chamfer(WX + 2.2, WY + 2.2, WW - 4.4, WH - 4.4, WC - 1)} fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.55" />
        {/* Plaques de cristal du rang et du jour */}
        {[
          [36, 24],
          [184, 24],
        ].map(([cx, cy], i) => (
          <g key={`h${i}`}>
            <path d={hexa(cx, cy, 52, 22)} fill="url(#gl-frost)" stroke="url(#gl-silver)" strokeWidth="1.6" />
            <path d={hexa(cx, cy - 0.8, 46, 16)} fill="none" stroke="#fff" strokeWidth="0.45" opacity="0.6" />
          </g>
        ))}
        {/* Plaque de verre givre du nom */}
        <path d={chamfer(18, 234, 184, 30, 8)} fill="#0a1a33" opacity="0.6" />
        <path d={chamfer(18, 234, 184, 30, 8)} fill="url(#gl-frost)" stroke="url(#gl-silver)" strokeWidth="1.8" />
        <path d="M27 236.6 H193" stroke="#fff" strokeWidth="0.6" opacity="0.55" />
        {/* Flocons de filigrane aux coins du bas, filets */}
        <Flake x={22} y={284} r={10} />
        <Flake x={198} y={284} r={10} />
        <path d="M40 290 H180" stroke="url(#gl-silver)" strokeWidth="0.8" opacity="0.7" />
        <path d="M60 294 H160" stroke="url(#gl-silver)" strokeWidth="0.5" opacity="0.5" />
      </symbol>
    </>
  );
}

/** Points ou scintillent les etoiles (pointes d'eclats et fleche) */
const GLINTS = [
  [110, 8],
  [80, 34],
  [142, 30],
  [14, 120],
  [206, 150],
  [30, 206],
  [192, 70],
];

export function Glace({ card, day }: P) {
  return (
    <div className="sk sk-glace" style={{ "--fr-mask": GL_MASK } as CSSProperties}>
      <Win x={WX} y={WY} w={WW} h={WH} className="gl-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="gl-frame">
        <use href="#gl-palace" />
      </Layer>
      <i className="gl-iris" />
      <Layer className="gl-glints">
        {GLINTS.map(([x, y], i) => (
          <polygon key={i} className="gl-glint" style={{ "--i": i } as CSSProperties} points={starPts(x, y, 4, 4.6, 0.9)} fill="#fff" />
        ))}
      </Layer>
      <div className="gl-rank fr-line">{rankTxt(card.rank)}</div>
      <div className="gl-day fr-line">Jour {day}</div>
      <div className="gl-name fr-line" style={{ fontSize: fit(card.name, 1.4, 15) }}>
        {card.name}
      </div>
      <div className="gl-anime fr-line">{card.anime}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const GL_MASK = frameMask(WIN);
