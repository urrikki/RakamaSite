import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./laque.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Laque japonaise » (id estampe) : un panneau d'urushi.
// Laque noire profonde semee de poudre d'or (nashiji), branche de
// cerisier en maki-e d'or avec des petales de nacre (raden), vagues
// seigaiha en bas, cartouche de laque vermillon, sceau rouge.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(22, 30, 176, 194, 5);

/** Vagues seigaiha (arcs concentriques en ecailles) sur une bande */
const SEIGAIHA = (() => {
  let d = "";
  const r = 9;
  for (let row = 0; row < 4; row++) {
    const y = 286 + row * 5.5;
    const off = row % 2 ? r : 0;
    for (let x = -r + off; x < 230; x += r * 2) {
      for (const k of [1, 0.66, 0.33]) d += `M${(x - r * k).toFixed(1)} ${y} A${(r * k).toFixed(1)} ${(r * k).toFixed(1)} 0 0 1 ${(x + r * k).toFixed(1)} ${y} `;
    }
  }
  return d;
})();

/** Fleur de cerisier a 5 petales (encoche en bout de petale) */
function Blossom({ x, y, s, raden = false }: { x: number; y: number; s: number; raden?: boolean }) {
  const petal = "M0 0 C-2.6 -2 -2.8 -6.2 -1 -8 L0 -6.8 L1 -8 C2.8 -6.2 2.6 -2 0 0 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={petal} transform={`rotate(${a})`} fill={raden ? "url(#lq-raden)" : "url(#lq-gold)"} stroke="#5a3a00" strokeWidth="0.25" />
      ))}
      <circle r="1.3" fill="url(#lq-gold)" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={`e${a}`} cx={2.4 * Math.cos(((a - 90) * Math.PI) / 180)} cy={2.4 * Math.sin(((a - 90) * Math.PI) / 180)} r="0.35" fill="#fff3c4" />
      ))}
    </g>
  );
}

export function LaqueDefs(): ReactElement {
  return (
    <>
      <Mat id="lq-black" s={[[0, "#050405"], [0.2, "#1c1517"], [0.32, "#3a2c2f"], [0.48, "#0e0a0b"], [0.68, "#261d20"], [0.86, "#070506"], [1, "#1a1416"]]} />
      <Mat id="lq-gold" s={[[0, "#6b4300"], [0.2, "#e0a92e"], [0.32, "#fff3c0"], [0.5, "#c8912b"], [0.7, "#f6dc8a"], [0.86, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="lq-raden" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f6f2ff"], [0.25, "#c8f0ff"], [0.5, "#ffd8f0"], [0.75, "#d8ffe8"], [1, "#e8e0ff"]]} />
      </linearGradient>
      <linearGradient id="lq-vermilion" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#c8362a"], [0.15, "#a8241c"], [0.6, "#7a140e"], [1, "#4a0806"]]} />
      </linearGradient>
      <radialGradient id="lq-gloss" cx="25%" cy="8%" r="70%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      {/* Nashiji : poudre d'or semee dans la laque */}
      <pattern id="lq-dust" width="11" height="9" patternUnits="userSpaceOnUse">
        <circle cx="1.6" cy="2" r="0.45" fill="#e8c063" opacity="0.7" />
        <circle cx="7.2" cy="1.2" r="0.3" fill="#fff3c0" opacity="0.6" />
        <circle cx="4.6" cy="6.4" r="0.4" fill="#c8912b" opacity="0.7" />
        <circle cx="9.6" cy="7.4" r="0.25" fill="#fff3c0" opacity="0.5" />
      </pattern>
      <clipPath id="lq-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="lq-panel" viewBox="0 0 220 307">
        {/* Laque noire percee, poudre d'or, lustre */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#lq-black)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#lq-dust)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#lq-gloss)" />
        <rect x="3" y="3" width="214" height="301" rx="7" fill="none" stroke="url(#lq-gold)" strokeWidth="1.6" />
        <rect x="6" y="6" width="208" height="295" rx="5" fill="none" stroke="url(#lq-gold)" strokeWidth="0.5" opacity="0.8" />
        {/* Vagues seigaiha en maki-e */}
        <path d={SEIGAIHA} fill="none" stroke="url(#lq-gold)" strokeWidth="0.7" opacity="0.85" />
        {/* Double filet d'or de la fenetre, ombre interieure */}
        <InnerShadow d={WIN} clip="lq-clip" />
        <path d={WIN} fill="none" stroke="url(#lq-gold)" strokeWidth="1.8" />
        <path d={rrect(18.6, 26.6, 182.8, 200.8, 7)} fill="none" stroke="url(#lq-gold)" strokeWidth="0.6" />
        {/* Branche de cerisier en maki-e qui deborde sur le cadre (pas sur le visage) */}
        <g fill="none" stroke="url(#lq-gold)" strokeLinecap="round">
          <path d="M214 12 C196 18 186 22 172 34 C164 41 156 44 146 46" strokeWidth="2.2" />
          <path d="M186 24 C182 14 176 10 168 8" strokeWidth="1.3" />
          <path d="M6 206 C16 212 22 222 26 236" strokeWidth="2" />
          <path d="M14 210 C10 218 10 226 12 232" strokeWidth="1.1" />
        </g>
        <Blossom x={170} y={34} s={1.15} raden />
        <Blossom x={150} y={46} s={0.9} />
        <Blossom x={168} y={9} s={0.85} raden />
        <Blossom x={196} y={20} s={0.75} />
        <Blossom x={22} y={222} s={1} raden />
        <Blossom x={12} y={232} s={0.75} />
        {/* Cartouche de laque vermillon du nom */}
        <path d={rrect(30, 233, 160, 30, 3)} fill="#000" opacity="0.5" transform="translate(0 1.4)" />
        <path d={rrect(30, 233, 160, 30, 3)} fill="url(#lq-vermilion)" stroke="url(#lq-gold)" strokeWidth="1.4" />
        <path d={rrect(33.4, 236.4, 153.2, 23.2, 2)} fill="none" stroke="url(#lq-gold)" strokeWidth="0.5" opacity="0.8" />
        <path d="M35 235 H185" stroke="#fff" strokeWidth="0.5" opacity="0.25" />
        {/* Sceau rouge (hanko) */}
        <rect x="170" y="262" width="34" height="24" rx="2" fill="#b8241c" opacity="0.92" transform="rotate(-4 187 274)" />
        <rect x="172.4" y="264.4" width="29.2" height="19.2" rx="1" fill="none" stroke="#f4e6cc" strokeWidth="0.7" opacity="0.8" transform="rotate(-4 187 274)" />
      </symbol>
    </>
  );
}

/** Petales qui tombent : positions et cadences fixes (le hasard du dessin est stable) */
const PETALS = [
  { x: 8, d: 0, t: 9 },
  { x: 26, d: -3, t: 11 },
  { x: 44, d: -6, t: 10 },
  { x: 170, d: -1.5, t: 12 },
  { x: 188, d: -4.5, t: 9.5 },
  { x: 204, d: -7.5, t: 11.5 },
];

export function Laque({ card, day }: P) {
  return (
    <div className="sk sk-laque" style={{ "--fr-mask": LQ_MASK } as CSSProperties}>
      <Win x={22} y={30} w={176} h={194} r={5} className="lq-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="lq-frame">
        <use href="#lq-panel" />
      </Layer>
      <i className="lq-gilt" />
      {PETALS.map((p, i) => (
        <i key={i} className="lq-petal" style={{ left: `${(p.x / 220) * 100}%`, animationDelay: `${p.d}s`, animationDuration: `${p.t}s` } as CSSProperties} />
      ))}
      <div className="lq-name fr-line" style={{ fontSize: fit(card.name, 1.35, 14) }}>
        {card.name}
      </div>
      <div className="lq-meta fr-line">
        {card.anime} · jour {day}
      </div>
      <div className="lq-seal">{rankTxt(card.rank)}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const LQ_MASK = frameMask(WIN);
