import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./montgolfiere-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Montgolfiere » (id vinyle), version du 2026-12-08.
// Un ciel d'aube : l'image remplit l'enveloppe d'une montgolfiere (fuseaux
// rouges et creme en transparence), les cordes descendent vers la nacelle
// d'osier, une banderole flotte dessous avec le nom. Des nuages passent,
// des oiseaux traversent. Le jour : l'altimetre a droite monte d'un cran.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const BOX = { x: 20, y: 10, w: 180, h: 208 };
/** Contour de l'enveloppe : dome de rayon 90 puis fuseau jusqu'au col (88..132, y 218) */
const ENV_PTS: [number, number][] = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI + (i / 16) * Math.PI;
    pts.push([110 + 90 * Math.cos(a), 100 + 90 * Math.sin(a)]);
  }
  const bez = (p0: number[], p1: number[], p2: number[], p3: number[], t: number): [number, number] => {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ];
  };
  for (let i = 1; i <= 8; i++) pts.push(bez([200, 100], [200, 150], [150, 192], [132, 218], i / 8));
  for (let i = 0; i <= 8; i++) pts.push(bez([88, 218], [70, 192], [20, 150], [20, 100], i / 8));
  return pts;
})();
const ENV_D = `M${ENV_PTS.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
const GORES = [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75];
const CLOUDS: [number, number, number, number][] = [
  [30, 60, 1, 0],
  [170, 150, 0.8, -9],
  [80, 236, 1.2, -18],
];

export function MontgolfiereDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kz-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#4a90d8"], [0.55, "#a8d0f0"], [0.85, "#ffd8b0"], [1, "#ffb890"]]} />
      </linearGradient>
      <clipPath id="kz-env">
        <path d={ENV_D} />
      </clipPath>
      <pattern id="kz-wicker" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#a8702a" />
        <path d="M0 2 H4 M2 0 V4" stroke="#6a4214" strokeWidth="0.7" />
      </pattern>
    </>
  );
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity="0.9">
      <ellipse cx="0" cy="0" rx="16" ry="7" />
      <circle cx="-6" cy="-5" r="7" />
      <circle cx="5" cy="-7" r="8" />
    </g>
  );
}

export function Montgolfiere({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const markY = 200 - (d - 1) * 26;
  return (
    <div className="sk sk-kz">
      <Layer>
        <rect width="220" height="307" fill="url(#kz-sky)" />
        <circle cx="40" cy="296" r="30" fill="#fff2c8" opacity="0.6" />
      </Layer>
      <Layer className="kz-live">
        {CLOUDS.map(([x, y, s, dl], i) => (
          <g key={i} className="kz-cloud" style={{ "--dl": `${dl}s` } as CSSProperties}>
            <Cloud x={x} y={y} s={s} />
          </g>
        ))}
      </Layer>
      <Win x={BOX.x} y={BOX.y} w={BOX.w} h={BOX.h} className="kz-env">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="kz-live">
        {/* Fuseaux de toile en transparence */}
        <g clipPath="url(#kz-env)" className="kz-gores">
          {GORES.map((k, i) => (
            <path
              key={i}
              d={`M110 10 C${110 + k * 120} 30 ${110 + k * 120} 150 ${110 + k * 22} 218 L${110 + (k + 0.3) * 22} 218 C${110 + (k + 0.3) * 120} 150 ${110 + (k + 0.3) * 120} 30 110 10 Z`}
              fill={i % 2 ? "#f4ecd8" : "#d4202a"}
            />
          ))}
        </g>
        {GORES.concat([1.05, -1.05]).map((k, i) => (
          <path key={i} d={`M110 10 C${110 + k * 120} 30 ${110 + k * 120} 150 ${110 + k * 22} 218`} fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.6" clipPath="url(#kz-env)" />
        ))}
        <path d={ENV_D} fill="none" stroke="#8a1a14" strokeWidth="1.2" />
        {/* Jupe, cordes, nacelle */}
        <path d="M88 218 H132 L126 228 H94 Z" fill="#d4202a" stroke="#8a1a14" strokeWidth="0.6" />
        <path d="M95 228 L94 240 M105 228 L104 240 M115 228 L116 240 M125 228 L126 240" stroke="#5a3a1a" strokeWidth="0.6" />
        <path d="M90 240 H130 L127 260 H93 Z" fill="url(#kz-wicker)" stroke="#5a3a14" strokeWidth="0.8" />
        <rect x="89" y="238" width="42" height="4" rx="1.5" fill="#7a4a1a" />
        {/* Sac de lest */}
        <path d="M131 244 L136 252" stroke="#5a3a1a" strokeWidth="0.5" />
        <ellipse cx="137" cy="256" rx="4" ry="5" fill="#c8a878" stroke="#6a4a24" strokeWidth="0.5" />
        {/* Altimetre */}
        <path d="M210 40 V204" stroke="#fff" strokeWidth="0.8" opacity="0.8" />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M206 ${200 - i * 26} H210`} stroke="#fff" strokeWidth="0.8" />
        ))}
        <path d={`M204 ${markY} l-6 -4 v8 Z`} fill="#d4202a" stroke="#fff" strokeWidth="0.5" />
        {/* Oiseaux */}
        <g className="kz-birds" fill="none" stroke="#2a3a5a" strokeWidth="0.8" strokeLinecap="round">
          <path d="M0 0 q3 -3 6 0 q3 -3 6 0" />
          <path d="M14 6 q2.4 -2.4 4.8 0 q2.4 -2.4 4.8 0" />
        </g>
        {/* Banderole */}
        <g className="kz-flag">
          <path d="M110 260 L110 266" stroke="#5a3a1a" strokeWidth="0.6" />
          <path d="M16 266 Q60 260 110 266 T204 266 L210 278 L204 290 Q160 284 110 290 T16 290 L22 278 Z" fill="#f8f0dc" stroke="#d4202a" strokeWidth="1" />
        </g>
      </Layer>
      <div className="kz-rank">{rankTxt(card.rank)}</div>
      <div className="kz-alt">
        {d * 1000} m
      </div>
      <div className="kz-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15, 0.8) }}>
        {card.name}
      </div>
      <div className="kz-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
