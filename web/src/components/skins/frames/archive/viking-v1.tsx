import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./viking-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Viking » (id cassette), version du 2026-12-08.
// Un drakkar passe devant l'image : la proue a tete de dragon se dresse a
// gauche (son oeil rougeoie), la coque a clins porte le nom grave, la mer
// froide roule dessous et la neige tombe. Le jour : sept boucliers ronds
// sur le plat-bord, un de plus est peint chaque jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HULL = "M14 238 H214 L208 252 Q196 286 150 290 H70 Q30 288 18 262 Z";
const PROW = "M14 238 C2 220 4 190 18 168 C26 156 40 150 44 140 C46 132 40 126 32 128 L26 122 C34 114 48 116 54 126 C60 136 56 150 46 160 C34 172 28 196 34 238 Z";
const SHIELD_COL: [string, string][] = [
  ["#c8302a", "#f0e0b8"],
  ["#1a4a8a", "#f0c040"],
  ["#f0e0b8", "#2a6a3a"],
  ["#c8302a", "#1a1a1a"],
  ["#f0c040", "#1a4a8a"],
  ["#2a6a3a", "#f0e0b8"],
  ["#1a1a1a", "#c8302a"],
];
const SNOW = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37) % 220, dl: (i * 0.8) % 7, r: 0.6 + (i % 3) * 0.4 }));

export function VikingDefs(): ReactElement {
  return (
    <>
      <linearGradient id="jj-wood" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#8a5a2a"], [0.5, "#5a3414"], [1, "#2a1606"]]} />
      </linearGradient>
      <linearGradient id="jj-sea" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a5a6a"], [1, "#0e1e28"]]} />
      </linearGradient>
      <linearGradient id="jj-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(20,30,40,0.5)"], [0.4, "rgba(20,30,40,0)"]]} />
      </linearGradient>
      <radialGradient id="jj-boss" cx="35%" cy="35%" r="70%">
        <Stops s={[[0, "#e8e8ec"], [1, "#5a5a62"]]} />
      </radialGradient>
    </>
  );
}

export function Viking({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jj">
      <Win x={0} y={0} w={220} h={270}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <rect width="220" height="270" fill="url(#jj-sky)" />
      </Layer>
      <Layer className="jj-live">
        <g className="jj-ship">
          {/* Proue */}
          <path d={PROW} fill="url(#jj-wood)" stroke="#1a0e04" strokeWidth="0.8" />
          <path d="M20 200 C18 186 24 174 34 166" fill="none" stroke="#c8a050" strokeWidth="0.8" strokeDasharray="2 2" />
          <path d="M26 122 L20 118 L28 120 Z M34 140 L28 146 L36 144 Z" fill="#e8e0d0" />
          <circle className="jj-eye" cx="40" cy="128" r="1.8" fill="#ff3a1a" />
          {/* Coque a clins */}
          <path d={HULL} fill="url(#jj-wood)" stroke="#1a0e04" strokeWidth="0.8" />
          {[250, 262, 274].map((y) => (
            <path key={y} d={`M${18 + (y - 238) * 0.4} ${y} Q110 ${y + 10} ${210 - (y - 238) * 0.3} ${y - 2}`} fill="none" stroke="#2a1606" strokeWidth="0.8" />
          ))}
          {/* Boucliers */}
          {SHIELD_COL.map(([a, b], i) => {
            const x = 50 + i * 24;
            const on = i < d;
            return (
              <g key={i} transform={`translate(${x} 236)`}>
                <circle r="11.5" fill={on ? a : "#7a5a3a"} stroke="#2a1a0a" strokeWidth="1" />
                {on && <path d="M0 -11.5 A11.5 11.5 0 0 1 11.5 0 H0 Z M0 11.5 A11.5 11.5 0 0 1 -11.5 0 H0 Z" fill={b} />}
                {!on && <path d="M-11 -3 H11 M-11 3 H11" stroke="#5a3a1a" strokeWidth="0.6" />}
                <circle r="11.5" fill="none" stroke="#9aa0a8" strokeWidth="1.2" />
                <circle r="3.2" fill="url(#jj-boss)" />
              </g>
            );
          })}
        </g>
        {/* Mer */}
        <g className="jj-waves">
          <path d="M0 284 Q13.75 276 27.5 284 T55 284 T82.5 284 T110 284 T137.5 284 T165 284 T192.5 284 T220 284 T247.5 284 T275 284 T302.5 284 T330 284 V310 H0 Z" fill="url(#jj-sea)" />
          <path d="M0 284 Q13.75 276 27.5 284 T55 284 T82.5 284 T110 284 T137.5 284 T165 284 T192.5 284 T220 284 T247.5 284 T275 284 T302.5 284 T330 284" fill="none" stroke="#d8eef4" strokeWidth="0.8" opacity="0.7" />
        </g>
        {SNOW.map((s, i) => (
          <circle key={i} className="jj-snow" style={{ "--dl": `${s.dl}s` } as CSSProperties} cx={s.x} cy="-4" r={s.r} fill="#fff" />
        ))}
      </Layer>
      <div className="jj-rank">{rankTxt(card.rank)}</div>
      <div className="jj-name fr-line" style={{ fontSize: fit(card.name, 1.15, 15, 0.75) }}>
        {card.name}
      </div>
      <div className="jj-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
