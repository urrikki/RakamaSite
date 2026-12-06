import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./casino.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Casino Belle Epoque » (id carte-a-jouer) : une table de jeu
// de Monte-Carlo. Tapis vert, cadre dore a volutes, enseignes emaillees
// aux coins, roulette en cimier, piles de jetons, plaque doree.
// Animation : la roulette tourne, la bille court en sens inverse.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(30, 50, 160, 176, 10);

const SUITS = [
  { d: "M0 -6 C3 -2 6 0 6 2.4 C6 5 2.6 5.4 1 3.6 L2 7 H-2 L-1 3.6 C-2.6 5.4 -6 5 -6 2.4 C-6 0 -3 -2 0 -6 Z", c: "#1a1a1e" },
  { d: "M0 6 C-4 2 -6.4 0 -6.4 -2.6 C-6.4 -5.6 -2 -6.4 0 -3 C2 -6.4 6.4 -5.6 6.4 -2.6 C6.4 0 4 2 0 6 Z", c: "#b0141a" },
  { d: "M0 -7 L5 0 L0 7 L-5 0 Z", c: "#b0141a" },
  { d: "M0 -6.4 A2.6 2.6 0 1 1 -0.1 -6.4 Z M-3.2 -1 A2.6 2.6 0 1 1 -3.3 -1 Z M3.2 -1 A2.6 2.6 0 1 1 3.1 -1 Z M-1 1 L-2 7 H2 L1 1 Z", c: "#1a1a1e" },
];

/** Volute doree en C */
function Scroll({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path d="M0 0 C0 -8 12 -8 12 -2 C12 2 6 3 5 0 M0 0 C0 6 -8 8 -10 4" transform={`translate(${x} ${y}) scale(${s} 1)`} fill="none" stroke="url(#ce-gold)" strokeWidth="1.6" strokeLinecap="round" />
  );
}

export function CasinoDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ce-felt" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "#1e7a4a"], [0.7, "#0e4a2a"], [1, "#062a16"]]} />
      </radialGradient>
      <Mat id="ce-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <radialGradient id="ce-enamel" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#ffffff"], [0.7, "#f2ead8"], [1, "#c8bca0"]]} />
      </radialGradient>
      <clipPath id="ce-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ce-table" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ce-felt)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.22" />
        {/* Cadre dore : moulure, perles, filet */}
        <path d={`${rrect(20, 40, 180, 196, 16)} ${WIN}`} fillRule="evenodd" fill="url(#ce-gold)" />
        <path d={rrect(20, 40, 180, 196, 16)} fill="none" stroke="#3a2600" strokeWidth="0.8" />
        <path d={rrect(24.5, 44.5, 171, 187, 13)} fill="none" stroke="#3a2600" strokeWidth="0.5" strokeDasharray="0.1 3" strokeLinecap="round" />
        <InnerShadow d={WIN} clip="ce-clip" />
        <path d={WIN} fill="none" stroke="#3a2600" strokeWidth="1" />
        {/* Volutes sur les cotes du cadre */}
        {[100, 170].map((y) => (
          <g key={y}>
            <Scroll x={10} y={y} s={1} />
            <Scroll x={210} y={y} s={-1} />
          </g>
        ))}
        {/* Enseignes emaillees aux coins */}
        {[[22, 42], [198, 42], [22, 234], [198, 234]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="10" fill="url(#ce-gold)" stroke="#3a2600" strokeWidth="0.6" />
            <circle r="7.6" fill="url(#ce-enamel)" stroke="#3a2600" strokeWidth="0.4" />
            <path d={SUITS[i].d} fill={SUITS[i].c} transform="scale(0.9)" />
          </g>
        ))}
        {/* Piles de jetons en bas */}
        {[[18, "#b0141a"], [32, "#1a3a8a"], [188, "#1a1a1e"], [202, "#b0141a"]].map(([x, c], i) => (
          <g key={`j${i}`}>
            {Array.from({ length: 4 + (i % 2) }, (_, k) => (
              <g key={k}>
                <ellipse cx={x as number} cy={292 - k * 3.4} rx="7" ry="2.6" fill={c as string} stroke="#f2ead8" strokeWidth="0.6" strokeDasharray="1.6 1.6" />
              </g>
            ))}
          </g>
        ))}
        {/* Plaque doree */}
        <path d={rrect(44, 244, 132, 46, 6)} fill="url(#ce-gold)" stroke="#3a2600" strokeWidth="0.8" />
        <path d={rrect(48, 248, 124, 38, 4)} fill="#0e4a2a" stroke="#3a2600" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Casino({ card, day }: P) {
  return (
    <div className="sk sk-casino" style={{ "--fr-mask": CE_MASK } as CSSProperties}>
      <Win x={30} y={50} w={160} h={176} r={10} className="ce-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ce-frame">
        <use href="#ce-table" />
      </Layer>
      <Layer className="ce-live">
        {/* Roulette en cimier */}
        <circle cx="110" cy="22" r="20" fill="url(#ce-gold)" stroke="#3a2600" strokeWidth="0.8" />
        <g className="ce-wheel">
          {Array.from({ length: 18 }, (_, i) => {
            const a0 = (i / 18) * Math.PI * 2;
            const a1 = ((i + 1) / 18) * Math.PI * 2;
            return <path key={i} d={`M110 22 L${110 + 16 * Math.cos(a0)} ${22 + 16 * Math.sin(a0)} A16 16 0 0 1 ${110 + 16 * Math.cos(a1)} ${22 + 16 * Math.sin(a1)} Z`} fill={i === 0 ? "#1e7a4a" : i % 2 ? "#b0141a" : "#1a1a1e"} />;
          })}
          <circle cx="110" cy="22" r="8" fill="url(#ce-gold)" stroke="#3a2600" strokeWidth="0.5" />
          <path d="M104 22 H116 M110 16 V28" stroke="#3a2600" strokeWidth="1.2" strokeLinecap="round" />
        </g>
        <g className="ce-ball">
          <circle cx="110" cy="4.8" r="1.8" fill="#fff" />
        </g>
      </Layer>
      <div className="ce-name fr-line" style={{ fontSize: fit(card.name, 1.15, 12) }}>
        {card.name}
      </div>
      <div className="ce-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · mise {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const CE_MASK = frameMask(WIN);
