import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, chamfer, fit, rankTxt } from "../kit";
import "./chine-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Chine » (id encre), version du 2026-12-08.
// Laque rouge et nuages porte-bonheur : un dragon d'or s'enroule autour de
// l'image, de bas en haut, et poursuit la perle enflammee qui tourne dans
// le coin. Le nom est sur la plaque noire cerclee d'or. Le jour : une
// guirlande de sept lanternes en bas, une de plus s'allume chaque jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = { x: 34, y: 32, w: 152, h: 192, c: 12 };
const WIN_D = chamfer(WIN.x, WIN.y, WIN.w, WIN.h, WIN.c);
const BODY = "M22 276 C4 250 30 226 16 198 C4 170 30 148 16 120 C4 92 28 70 20 48 C14 30 30 14 52 14 C78 14 96 24 122 16 C142 10 158 8 172 16";
const CLOUDS: [number, number, number][] = [
  [196, 90, 1],
  [200, 170, 0.8],
  [190, 222, 0.9],
];

export function ChineDefs(): ReactElement {
  return (
    <>
      <radialGradient id="jm-lacquer" cx="50%" cy="40%" r="80%">
        <Stops s={[[0, "#c41a1a"], [0.7, "#8a0a10"], [1, "#4a0408"]]} />
      </radialGradient>
      <linearGradient id="jm-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0a0"], [0.4, "#e0a828"], [0.7, "#fff4b8"], [1, "#a06a10"]]} />
      </linearGradient>
      <radialGradient id="jm-pearl" cx="40%" cy="35%" r="65%">
        <Stops s={[[0, "#ffffff"], [0.6, "#d8ecff"], [1, "#8ab0e0"]]} />
      </radialGradient>
      <pattern id="jm-scales" width="5" height="4" patternUnits="userSpaceOnUse">
        <rect width="5" height="4" fill="#e8b030" />
        <path d="M0 4 A2.5 2.5 0 0 1 5 4 M-2.5 2 A2.5 2.5 0 0 1 2.5 2 M2.5 2 A2.5 2.5 0 0 1 7.5 2" fill="none" stroke="#8a5a10" strokeWidth="0.5" />
      </pattern>
      <symbol id="jm-cloud" viewBox="-20 -12 40 24">
        <path d="M-16 6 C-20 0 -12 -6 -6 -2 C-6 -10 6 -10 6 -2 C12 -6 20 0 16 6 Z" fill="none" stroke="#e0a828" strokeWidth="1.2" />
        <path d="M-6 2 C-6 -2 -2 -3 0 0 M6 2 C6 -2 2 -3 0 0" fill="none" stroke="#e0a828" strokeWidth="0.8" />
      </symbol>
      <symbol id="jm-hall" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN_D}`} fillRule="evenodd" fill="url(#jm-lacquer)" />
        {/* Nuages porte-bonheur */}
        {CLOUDS.map(([x, y, s], i) => (
          <use key={i} href="#jm-cloud" x={x - 20 * s} y={y - 12 * s} width={40 * s} height={24 * s} opacity="0.55" />
        ))}
        {/* Cadre d'or */}
        <path d={chamfer(WIN.x - 5, WIN.y - 5, WIN.w + 10, WIN.h + 10, WIN.c + 3)} fill="none" stroke="url(#jm-gold)" strokeWidth="3" />
        <path d={WIN_D} fill="none" stroke="#1a0a04" strokeWidth="1" />
        {/* Plaque du nom */}
        <rect x="30" y="234" width="160" height="38" rx="3" fill="#140808" stroke="url(#jm-gold)" strokeWidth="2" />
        <rect x="34" y="238" width="152" height="30" rx="2" fill="none" stroke="#e0a828" strokeWidth="0.5" />
        {/* Corde des lanternes */}
        <path d="M0 280 Q110 296 220 280" fill="none" stroke="#e0a828" strokeWidth="0.8" />
      </symbol>
    </>
  );
}

export function Chine({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jm">
      <Win x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} className="jm-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#jm-hall" />
      </Layer>
      <Layer className="jm-live">
        {/* Corps du dragon : or, ecailles, crete */}
        <path d={BODY} fill="none" stroke="#e8401a" strokeWidth="4" strokeDasharray="3 3.5" transform="translate(-5 -5)" />
        <path d={BODY} fill="none" stroke="#5a2a04" strokeWidth="13" strokeLinecap="round" />
        <path d={BODY} fill="none" stroke="url(#jm-scales)" strokeWidth="11" strokeLinecap="round" />
        <path d={BODY} fill="none" stroke="#fff4c0" strokeWidth="1" opacity="0.5" transform="translate(1.5 1.5)" />
        <path className="jm-shine" d={BODY} fill="none" stroke="#fffbe0" strokeWidth="1.4" strokeDasharray="10 30" opacity="0.8" />
        {/* Pattes griffues */}
        {[
          [10, 186, -30],
          [26, 110, 200],
          [36, 30, -60],
        ].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
            <path d="M0 0 L12 0" stroke="url(#jm-scales)" strokeWidth="4" strokeLinecap="round" />
            <path d="M12 0 l5 -4 M12 0 l6 0 M12 0 l5 4" stroke="#fff0a0" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        ))}
        {/* Tete */}
        <g transform="translate(170 16) scale(1.35)">
          <path d="M-4 -6 C4 -10 14 -8 20 -2 L26 0 L20 3 C14 8 4 8 -4 6 Z" fill="url(#jm-gold)" stroke="#5a2a04" strokeWidth="0.7" />
          <path d="M2 -7 L-4 -16 M8 -8 L6 -17" stroke="#e0a828" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="10" cy="-2" r="1.4" fill="#c41a1a" />
          <path d="M18 3 L22 7" stroke="#fff" strokeWidth="1" />
          <g className="jm-whisker">
            <path d="M22 1 C30 6 34 14 30 20" fill="none" stroke="#e0a828" strokeWidth="0.8" />
            <path d="M20 -2 C28 -8 36 -6 38 -12" fill="none" stroke="#e0a828" strokeWidth="0.8" />
          </g>
        </g>
        {/* Perle enflammee */}
        <g className="jm-flames">
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M204 50 C214 46 214 36 206 32 C210 38 206 42 204 42 Z" fill="#ff7a20" opacity="0.85" transform={`rotate(${a} 204 46)`} />
          ))}
        </g>
        <circle cx="204" cy="46" r="7" fill="url(#jm-pearl)" />
        {/* Lanternes du jour */}
        {Array.from({ length: 7 }, (_, i) => {
          const x = 32 + i * 26;
          const t = x / 220;
          const y = 280 + 4 * 16 * t * (1 - t);
          const on = i < d;
          return (
            <g key={i} className="jm-lantern" style={{ transformOrigin: `${x}px ${y.toFixed(1)}px`, "--i": i } as CSSProperties}>
              <path d={`M${x} ${y} v3`} stroke="#e0a828" strokeWidth="0.6" />
              <ellipse cx={x} cy={y + 9} rx="6" ry="6.4" fill={on ? "#e82a1a" : "#4a0a0a"} stroke="#e0a828" strokeWidth="0.6" className={on ? "on" : undefined} />
              <path d={`M${x - 3} ${y + 3} H${x + 3} M${x - 3} ${y + 15} H${x + 3}`} stroke="#e0a828" strokeWidth="1.2" />
              <path d={`M${x} ${y + 15.6} v4`} stroke={on ? "#ffd040" : "#6a4a10"} strokeWidth="0.8" />
            </g>
          );
        })}
      </Layer>
      <div className="jm-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="jm-anime fr-line">{card.anime || "—"}</div>
      <div className="jm-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
