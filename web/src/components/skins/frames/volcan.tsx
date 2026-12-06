import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng } from "./kit";
import "./volcan.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Volcan » (id thermique) : un cadre d'obsidienne en fusion.
// Eclats de verre volcanique a facettes, fissures de lave qui pulsent,
// fenetre a bord dechiquete, braises qui montent, dalle de basalte.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Fenetre a bord dechiquete (fixe) */
const WIN = (() => {
  const r = rng(41);
  const pts: number[][] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const j = (r() - 0.5) * 7;
      pts.push([x0 + (x1 - x0) * t + (x1 === x0 ? j : 0), y0 + (y1 - y0) * t + (y1 === y0 ? j : 0)]);
    }
  };
  edge(26, 40, 194, 40, 9);
  edge(194, 40, 194, 228, 10);
  edge(194, 228, 26, 228, 9);
  edge(26, 228, 26, 40, 10);
  return "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") + " Z";
})();

/** Facettes d'obsidienne (triangles fixes autour de la fenetre) */
const FACETS = (() => {
  const r = rng(43);
  const out: { d: string; l: number }[] = [];
  for (let i = 0; i < 46; i++) {
    const side = i % 4;
    const x = side === 0 ? r() * 220 : side === 1 ? 196 + r() * 24 : side === 2 ? r() * 220 : r() * 24;
    const y = side === 0 ? r() * 38 : side === 2 ? 230 + r() * 77 : 40 + r() * 190;
    const s = 10 + r() * 16;
    out.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)} l${(s * (r() - 0.2)).toFixed(1)} ${(s * 0.8).toFixed(1)} l${(-s * r()).toFixed(1)} ${(s * 0.3).toFixed(1)} Z`, l: r() });
  }
  return out;
})();

/** Fissures de lave (polylignes depuis la fenetre vers les bords) */
const CRACKS = [
  "M26 70 L14 64 L6 78 L0 74",
  "M26 160 L16 170 L10 166 L2 184",
  "M194 90 L206 84 L212 96 L220 92",
  "M194 190 L204 200 L214 196 L220 210",
  "M80 40 L76 28 L84 18 L80 0",
  "M150 40 L156 26 L150 14 L158 0",
  "M60 228 L54 244 L62 258",
  "M170 228 L178 242 L170 252",
];

export function VolcanDefs(): ReactElement {
  return (
    <>
      <Mat id="vo-obsidian" s={[[0, "#050405"], [0.2, "#1a161c"], [0.32, "#3a3440"], [0.48, "#0a080c"], [0.66, "#26222c"], [0.84, "#060507"], [1, "#1c1820"]]} />
      <linearGradient id="vo-lava" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff6a0"], [0.3, "#ffb020"], [0.7, "#ff4a10"], [1, "#a01004"]]} />
      </linearGradient>
      <linearGradient id="vo-magma" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ff8a1a"], [0.4, "#c82a08"], [1, "#3a0602"]]} />
      </linearGradient>
      <clipPath id="vo-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="vo-rock" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#vo-obsidian)" />
        {FACETS.map((f, i) => (
          <path key={i} d={f.d} fill={f.l > 0.5 ? "#6a6474" : "#000"} opacity={f.l > 0.5 ? 0.35 : 0.5} />
        ))}
        {/* Bord de la fenetre : lave qui affleure */}
        <path d={WIN} fill="none" stroke="#3a0602" strokeWidth="7" />
        <path d={WIN} fill="none" stroke="url(#vo-lava)" strokeWidth="2.2" />
        {/* Dalle de basalte du nom, fissuree */}
        <path d="M18 238 L202 236 L206 270 L16 272 Z" fill="#141216" stroke="#3a0602" strokeWidth="1.2" />
        <path d="M18 238 L202 236 L206 270 L16 272 Z" fill="url(#gth-grain)" opacity="0.25" />
        {/* Mare de magma en bas */}
        <path d="M0 286 Q40 278 80 286 T160 284 T220 286 V307 H0 Z" fill="url(#vo-magma)" />
      </symbol>
    </>
  );
}

const EMBERS = [8, 20, 40, 180, 200, 212, 120, 96];

export function Volcan({ card, day }: P) {
  return (
    <div className="sk sk-volcan" style={{ "--fr-mask": VO_MASK } as CSSProperties}>
      <Win x={26} y={36} w={168} h={196} className="vo-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="vo-frame">
        <use href="#vo-rock" />
      </Layer>
      <Layer className="vo-live">
        {CRACKS.map((d, i) => (
          <g key={i} className="vo-crack" style={{ "--i": i } as CSSProperties}>
            <path d={d} fill="none" stroke="#ff4a10" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
            <path d={d} pathLength={1} fill="none" stroke="url(#vo-lava)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </Layer>
      {EMBERS.map((x, i) => (
        <i key={i} className="vo-ember" style={{ left: `${(x / 220) * 100}%`, animationDelay: `${i * -0.7}s` } as CSSProperties} />
      ))}
      <div className="vo-name fr-line" style={{ fontSize: fit(card.name, 1.3, 15) }}>
        {card.name}
      </div>
      <div className="vo-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · éruption {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const VO_MASK = frameMask(WIN);
