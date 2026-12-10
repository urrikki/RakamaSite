import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./serre-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Serre » (id aquarelle), version du 2026-12-08.
// Une planche de botanique peinte a l'aquarelle, carte claire : l'image
// dans un medaillon ovale, des taches de couleur qui ont bave sur le
// papier, deux tiges de feuilles qui montent et se balancent, un papillon
// pose en haut. Sous l'ovale, la legende a la plume. Le jour : sept
// feuilles sechees en bas, une de plus chaque jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const OVAL = "M30 122 A80 100 0 1 0 190 122 A80 100 0 1 0 30 122 Z";
const LEAF = "M0 0 Q5 -4.5 12 0 Q5 4.5 0 0 Z";

/** Feuilles alternees le long d'une tige quadratique (p0, c, p1) */
function leaves(p0: [number, number], c: [number, number], p1: [number, number], n: number, size: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = 0.12 + (i / n) * 0.85;
    const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0];
    const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
    const dx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
    const dy = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI + (i % 2 ? 50 : -50);
    const s = size * (1 - t * 0.45);
    return { x, y, ang, s };
  });
}
const STEM_L = { p0: [24, 268] as [number, number], c: [2, 160] as [number, number], p1: [40, 40] as [number, number] };
const STEM_R = { p0: [198, 266] as [number, number], c: [224, 190] as [number, number], p1: [192, 104] as [number, number] };
const LEAVES_L = leaves(STEM_L.p0, STEM_L.c, STEM_L.p1, 11, 1.25);
const LEAVES_R = leaves(STEM_R.p0, STEM_R.c, STEM_R.p1, 7, 1.1);

export function SerreDefs(): ReactElement {
  return (
    <>
      <radialGradient id="kp-paper" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "#fbf8ef"], [1, "#ece2c8"]]} />
      </radialGradient>
      <filter id="kp-wash" x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="11" />
        <feDisplacementMap in="SourceGraphic" scale="14" />
        <feGaussianBlur stdDeviation="1.2" />
      </filter>
      <clipPath id="kp-out">
        <path d={`${FULL} ${OVAL}`} clipRule="evenodd" />
      </clipPath>
      <symbol id="kp-plate" viewBox="0 0 220 307">
        <path d={`${FULL} ${OVAL}`} fillRule="evenodd" fill="url(#kp-paper)" />
        {/* Taches d'aquarelle hors du medaillon */}
        <g clipPath="url(#kp-out)" filter="url(#kp-wash)">
          <ellipse cx="26" cy="64" rx="30" ry="40" fill="#9cc8a0" opacity="0.45" />
          <ellipse cx="200" cy="232" rx="34" ry="30" fill="#e8a4b8" opacity="0.4" />
          <ellipse cx="190" cy="40" rx="26" ry="22" fill="#b8d0ec" opacity="0.45" />
          <ellipse cx="30" cy="250" rx="26" ry="20" fill="#f0d090" opacity="0.4" />
        </g>
        {/* Bord du medaillon : lavis vert et double trait a la plume */}
        <path d={OVAL} fill="none" stroke="#8ab890" strokeWidth="6" opacity="0.5" filter="url(#kp-wash)" />
        <path d={OVAL} fill="none" stroke="#5a4630" strokeWidth="0.9" />
        <path d="M25 122 A85 105 0 1 0 195 122 A85 105 0 1 0 25 122 Z" fill="none" stroke="#5a4630" strokeWidth="0.4" />
        {/* Filet de la legende */}
        <path d="M54 258 H166" stroke="#5a4630" strokeWidth="0.4" />
      </symbol>
    </>
  );
}

function Stem({ stem, items, cls, col }: { stem: typeof STEM_L; items: ReturnType<typeof leaves>; cls: string; col: string }) {
  return (
    <g className={`kp-stem ${cls}`}>
      <path d={`M${stem.p0.join(" ")} Q${stem.c.join(" ")} ${stem.p1.join(" ")}`} fill="none" stroke="#4a6a3a" strokeWidth="1" />
      {items.map((l, i) => (
        <path
          key={i}
          d={LEAF}
          transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.ang.toFixed(0)}) scale(${l.s.toFixed(2)})`}
          fill={col}
          stroke="#3a5a2a"
          strokeWidth="0.35"
          opacity="0.9"
        />
      ))}
    </g>
  );
}

export function Serre({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kp">
      <Win x={30} y={22} w={160} h={200} className="kp-oval">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#kp-plate" />
      </Layer>
      <Layer className="kp-live">
        <Stem stem={STEM_L} items={LEAVES_L} cls="kp-l" col="#7aa86a" />
        <Stem stem={STEM_R} items={LEAVES_R} cls="kp-r" col="#94b878" />
        {/* Fleurs au pied des tiges */}
        {[
          [22, 262, "#e88aa4"],
          [200, 258, "#f0b0c4"],
        ].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} rx="4.2" ry="2.4" cx="4" transform={`rotate(${a})`} fill={c as string} opacity="0.85" />
            ))}
            <circle r="1.8" fill="#e8b830" />
          </g>
        ))}
        {/* Papillon */}
        <g transform="translate(178 30) rotate(18)">
          <g className="kp-wing">
            <path d="M0 0 C-10 -12 -16 -2 -10 4 C-14 10 -6 14 0 2 Z" fill="#e08a3a" stroke="#4a2a10" strokeWidth="0.4" />
            <path d="M0 0 C10 -12 16 -2 10 4 C14 10 6 14 0 2 Z" fill="#e08a3a" stroke="#4a2a10" strokeWidth="0.4" />
            <circle cx="-8" cy="-3" r="1.4" fill="#4a2a10" />
            <circle cx="8" cy="-3" r="1.4" fill="#4a2a10" />
          </g>
          <path d="M0 -4 V6" stroke="#2a1a0a" strokeWidth="1.2" strokeLinecap="round" />
        </g>
        {/* Herbier du jour */}
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={LEAF}
            transform={`translate(${74 + i * 12} 293) rotate(-30)`}
            fill={i < d ? "#6a9a5a" : "none"}
            stroke="#5a4630"
            strokeWidth="0.5"
          />
        ))}
      </Layer>
      <div className="kp-name fr-line" style={{ fontSize: fit(card.name, 1.4, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="kp-anime fr-line">{card.anime || "—"}</div>
      <div className="kp-rank">Pl. {rankTxt(card.rank)}</div>
      <div className="kp-day">Jour {d}</div>
    </div>
  );
}
