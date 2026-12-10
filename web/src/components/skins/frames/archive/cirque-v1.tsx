import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, starPts } from "../kit";
import "./cirque-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Cirque » (id pellicule), version du 2026-12-08.
// Sous le chapiteau : le toit raye rouge et creme en haut, une guirlande
// de fanions, deux mats couverts d'ampoules qui chassent sur les cotes.
// En bas, le tambour de la piste, rouge et or, porte le nom ; sur sa
// bande, sept etoiles dont celles des jours passes brillent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ROOF = "M0 0 H220 V30 Q206 46 192 30 Q178 46 164 30 Q150 46 136 30 Q123 46 110 30 Q97 46 84 30 Q70 46 56 30 Q42 46 28 30 Q14 46 0 30 Z";
const BULBS = Array.from({ length: 13 }, (_, i) => 50 + i * 16);
const FLAGS = Array.from({ length: 9 }, (_, i) => 18 + i * 23);
const FLAG_COL = ["#e8302c", "#f2c230", "#2a8ad8", "#f4efe2"];

export function CirqueDefs(): ReactElement {
  return (
    <>
      <pattern id="kn-stripes" width="28" height="60" patternUnits="userSpaceOnUse">
        <rect width="14" height="60" fill="#d4202a" />
        <rect x="14" width="14" height="60" fill="#f6ecd8" />
      </pattern>
      <linearGradient id="kn-roofshade" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(0,0,0,0.35)"], [1, "rgba(0,0,0,0)"]]} />
      </linearGradient>
      <linearGradient id="kn-gold" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff0b8"], [0.45, "#e0ac3a"], [1, "#8a5a14"]]} />
      </linearGradient>
      <linearGradient id="kn-drum" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#6a0610"], [0.3, "#d4202a"], [0.55, "#f04a4a"], [0.8, "#c41820"], [1, "#5a040c"]]} />
      </linearGradient>
      <radialGradient id="kn-vig" cx="50%" cy="45%" r="70%">
        <Stops s={[[0, "rgba(20,4,10,0)"], [0.7, "rgba(20,4,10,0.1)"], [1, "rgba(20,4,10,0.7)"]]} />
      </radialGradient>
      <symbol id="kn-tent" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#kn-vig)" />
        {/* Mats */}
        {[8, 212].map((x) => (
          <rect key={x} x={x - 6} y="30" width="12" height="230" fill="#2a1a24" stroke="url(#kn-gold)" strokeWidth="0.8" />
        ))}
        {/* Toit raye */}
        <path d={ROOF} fill="url(#kn-stripes)" />
        <path d={ROOF} fill="url(#kn-roofshade)" />
        <path d="M0 30 Q14 46 28 30 Q42 46 56 30 Q70 46 84 30 Q97 46 110 30 Q123 46 136 30 Q150 46 164 30 Q178 46 192 30 Q206 46 220 30" fill="none" stroke="url(#kn-gold)" strokeWidth="1.6" />
        {/* Tambour de piste */}
        <path d="M18 250 V292 Q110 312 202 292 V250 Z" fill="url(#kn-drum)" />
        <ellipse cx="110" cy="250" rx="92" ry="14" fill="#f6ecd8" stroke="url(#kn-gold)" strokeWidth="2" />
        <ellipse cx="110" cy="250" rx="80" ry="10" fill="none" stroke="#d4202a" strokeWidth="1" opacity="0.6" />
        <path d="M18 278 Q110 298 202 278" fill="none" stroke="url(#kn-gold)" strokeWidth="9" />
        <path d="M18 292 Q110 312 202 292" fill="none" stroke="url(#kn-gold)" strokeWidth="1.6" />
      </symbol>
    </>
  );
}

export function Cirque({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kn">
      <Win x={0} y={20} w={220} h={236}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#kn-tent" />
      </Layer>
      <Layer className="kn-live">
        {/* Ampoules des mats qui chassent vers le haut */}
        {[8, 212].map((x) =>
          BULBS.map((y, i) => <circle key={`${x}-${y}`} className="kn-bulb" style={{ "--i": BULBS.length - i } as CSSProperties} cx={x} cy={y} r="2.6" />),
        )}
        {/* Fanions */}
        <path d="M0 50 Q110 74 220 50" fill="none" stroke="#2a1a24" strokeWidth="0.6" />
        {FLAGS.map((x, i) => {
          const y = 50 + Math.sin((x / 220) * Math.PI) * 12;
          return (
            <g key={x} transform={`translate(${x} ${y.toFixed(1)})`}>
              <path className="kn-flag" style={{ "--i": i } as CSSProperties} d="M-5 0 H5 L0 11 Z" fill={FLAG_COL[i % 4]} stroke="#2a1a24" strokeWidth="0.3" />
            </g>
          );
        })}
        {/* Etoiles du jour sur la bande du tambour */}
        {Array.from({ length: 7 }, (_, i) => {
          const x = 50 + i * 20;
          const y = 280 + Math.sin(((x - 18) / 184) * Math.PI) * 8.5;
          return <polygon key={i} className={i < d ? "kn-star on" : "kn-star"} points={starPts(x, y, 5, 4, 1.7)} fill={i < d ? "#fff6d0" : "#8a5a14"} />;
        })}
      </Layer>
      <div className="kn-rank">{rankTxt(card.rank)}</div>
      <div className="kn-name fr-line" style={{ fontSize: fit(card.name, 1.35, 13, 0.85) }}>
        {card.name}
      </div>
      <div className="kn-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
