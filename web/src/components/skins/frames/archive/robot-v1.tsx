import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rrect } from "../kit";
import "./robot-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Robot » (id bureau), version du 2026-12-08.
// Un robot jouet en tole des annees 50 : la tete en haut (antenne qui
// clignote, yeux qui balaient, cle de remontage qui tourne), l'image sur
// l'ecran bombe de sa poitrine, des cadrans et des boutons dessous. Le nom
// est sur l'etiquette de tole emboutie ; le compteur mecanique donne le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HEAD = rrect(60, 12, 100, 34, 8);
const BODY = "M0 52 Q0 46 8 46 H212 Q220 46 220 52 V307 H0 Z";
const SCREEN = rrect(22, 58, 176, 150, 16);
const RIVETS: [number, number][] = [
  [8, 56], [212, 56], [8, 296], [212, 296], [8, 176], [212, 176], [66, 18], [154, 18], [66, 40], [154, 40],
];

export function RobotDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kx-tin" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#7a0c10"], [0.15, "#d42a24"], [0.45, "#f05a48"], [0.7, "#c41e1a"], [1, "#6a0a0c"]]} />
      </linearGradient>
      <linearGradient id="kx-steel" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#e8ecf0"], [0.4, "#9aa4b0"], [0.6, "#f4f6f8"], [1, "#6a7480"]]} />
      </linearGradient>
      <radialGradient id="kx-dial" cx="50%" cy="40%" r="60%">
        <Stops s={[[0, "#fffbe8"], [1, "#d8ccaa"]]} />
      </radialGradient>
      <radialGradient id="kx-glass" cx="35%" cy="25%" r="80%">
        <Stops s={[[0, "rgba(255,255,255,0.35)"], [0.35, "rgba(255,255,255,0.05)"], [1, "rgba(0,0,0,0.3)"]]} />
      </radialGradient>
      <symbol id="kx-toy" viewBox="0 0 220 307">
        <path d={`${FULL} ${SCREEN}`} fillRule="evenodd" fill="#f4e8c8" />
        {/* Cou */}
        <rect x="92" y="44" width="36" height="6" fill="url(#kx-steel)" />
        {/* Tete */}
        <path d={HEAD} fill="url(#kx-steel)" stroke="#3a3e46" strokeWidth="0.8" />
        <rect x="76" y="20" width="68" height="16" rx="8" fill="#1a1c22" />
        <path d="M96 40 H124" stroke="#3a3e46" strokeWidth="1.4" />
        <path d="M100 43 H120" stroke="#3a3e46" strokeWidth="1" />
        <path d="M110 12 V4" stroke="#3a3e46" strokeWidth="1.4" />
        {/* Oreilles */}
        <rect x="52" y="20" width="8" height="18" rx="2" fill="url(#kx-tin)" />
        <rect x="160" y="20" width="8" height="18" rx="2" fill="url(#kx-tin)" />
        {/* Corps et ecran */}
        <path d={`${BODY} ${SCREEN}`} fillRule="evenodd" fill="url(#kx-tin)" />
        <path d={SCREEN} fill="none" stroke="url(#kx-steel)" strokeWidth="5" />
        <path d={SCREEN} fill="url(#kx-glass)" />
        {/* Cadrans */}
        {[40, 180].map((x) => (
          <g key={x}>
            <circle cx={x} cy="228" r="12" fill="url(#kx-steel)" />
            <circle cx={x} cy="228" r="9.5" fill="url(#kx-dial)" />
            {Array.from({ length: 5 }, (_, i) => {
              const a = ((-60 + i * 30) * Math.PI) / 180 - Math.PI / 2;
              return <path key={i} d={`M${x + 7 * Math.cos(a)} ${228 + 7 * Math.sin(a)} L${x + 9 * Math.cos(a)} ${228 + 9 * Math.sin(a)}`} stroke="#3a3e46" strokeWidth="0.6" />;
            })}
          </g>
        ))}
        {/* Compteur du jour */}
        <path d={rrect(84, 218, 52, 20, 3)} fill="url(#kx-steel)" />
        <path d={rrect(88, 221, 44, 14, 2)} fill="#1a1c22" />
        {/* Etiquette emboutie */}
        <path d={rrect(16, 248, 188, 36, 5)} fill="#f8eccc" stroke="#7a0c10" strokeWidth="1.2" />
        <path d={rrect(20, 252, 180, 28, 3)} fill="none" stroke="#c41e1a" strokeWidth="0.5" strokeDasharray="2 1.5" />
        {RIVETS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.8" fill="url(#kx-steel)" stroke="#3a3e46" strokeWidth="0.3" />
        ))}
      </symbol>
    </>
  );
}

export function Robot({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kx">
      <Win x={22} y={58} w={176} h={150} r={16}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <div className="kx-scan" />
      </Win>
      <Layer>
        <use href="#kx-toy" />
      </Layer>
      <Layer className="kx-live">
        <circle className="kx-bulb" cx="110" cy="4" r="3.2" fill="#ffd040" />
        <g className="kx-eyes">
          <circle cx="94" cy="28" r="4" fill="#5af0ff" />
          <circle cx="126" cy="28" r="4" fill="#5af0ff" />
        </g>
        {/* Cle de remontage */}
        <g transform="translate(176 29)">
          <rect x="-8" y="-1.5" width="8" height="3" fill="url(#kx-steel)" />
          <g className="kx-key">
            <path d="M0 -10 Q8 -12 8 -4 Q8 0 0 0 Q8 0 8 4 Q8 12 0 10 Z" fill="url(#kx-steel)" stroke="#3a3e46" strokeWidth="0.5" />
          </g>
        </g>
        {/* Aiguilles des cadrans */}
        {[40, 180].map((x, i) => (
          <path key={x} className="kx-needle" style={{ transformOrigin: `${x}px 228px`, "--i": i } as CSSProperties} d={`M${x} 228 L${x} 220`} stroke="#d42a24" strokeWidth="1" strokeLinecap="round" />
        ))}
      </Layer>
      <div className="kx-count">
        {String(d).padStart(3, "0")}
        <small>/7</small>
      </div>
      <div className="kx-name fr-line" style={{ fontSize: fit(card.name, 1.4, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="kx-anime fr-line">{card.anime || "—"}</div>
      <div className="kx-rank">N° {rankTxt(card.rank)}</div>
    </div>
  );
}
