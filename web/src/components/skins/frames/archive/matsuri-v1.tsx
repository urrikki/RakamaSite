import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./matsuri-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Matsuri » (id rpg), version du 2026-12-11.
// Remplace l'Echiquier (archive dans frames/archive/).
// Une fete d'ete japonaise, le soir : une guirlande de lanternes de papier
// (chochin) rouges et blanches pend tout en haut de la carte, la nuit
// bleue au-dessus, et le perso est eclaire de chaud par les lanternes.
// Des lumieres de stands, floues, flottent sur les cotes (bokeh). En bas,
// le nom en gothique japonaise epaisse sous « 夏祭り », et un eventail
// rond (uchiwa) en bas a droite porte le rang.
// Animation : a l'apparition les lanternes s'allument une a une ; elles
// se balancent doucement, et toutes les 9 s un coup de vent passe le long
// de la guirlande, de gauche a droite. Le bokeh suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Corde de la guirlande : chainette de (-6,6) a (226,12) */
const ropeY = (x: number) => 6 + (x + 6) * 0.026 + 0.00034 * (x + 6) * (226 - x);
const ROPE = Array.from({ length: 24 }, (_, i) => {
  const x = -6 + (232 * i) / 23;
  return `${i ? "L" : "M"}${x.toFixed(1)} ${ropeY(x).toFixed(1)}`;
}).join(" ");
const LANTERNS = [14, 45, 77, 110, 143, 175, 206].map((x, i) => ({ x, y: ropeY(x), white: i % 2 === 1 }));

/** Lumieres floues des stands */
const BOKEH = [
  { x: 6, y: 30, s: 3.6, c: "255,120,60" },
  { x: 92, y: 22, s: 4.4, c: "255,190,90" },
  { x: 14, y: 52, s: 2.6, c: "255,80,70" },
  { x: 88, y: 48, s: 3, c: "255,150,70" },
  { x: 4, y: 70, s: 4.2, c: "255,200,110" },
  { x: 96, y: 66, s: 2.4, c: "255,90,60" },
];

export function MatsuriDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ms-red" cx="0.45" cy="0.45" r="0.6">
        <Stops s={[[0, "#ffd08a"], [0.35, "#ff7a3a"], [0.7, "#d42c1a"], [1, "#7a1008"]]} />
      </radialGradient>
      <radialGradient id="ms-white" cx="0.45" cy="0.45" r="0.6">
        <Stops s={[[0, "#fffbe6"], [0.45, "#ffe9b0"], [0.8, "#e2b060"], [1, "#9a6a2a"]]} />
      </radialGradient>
      <radialGradient id="ms-glow">
        <Stops s={[[0, "rgba(255,190,110,0.75)"], [0.4, "rgba(255,130,60,0.3)"], [1, "rgba(255,110,40,0)"]]} />
      </radialGradient>
      {/* Lanterne de papier : corps cotele, bagues noires ; le point d'attache est en (0,0) */}
      {(["red", "white"] as const).map((k) => (
        <symbol key={k} id={`ms-l-${k}`} viewBox="-8 0 16 22" overflow="visible">
          <path d="M0 0 V2.2" stroke="#2a1a10" strokeWidth="0.5" />
          <rect x="-3.6" y="2.2" width="7.2" height="2" rx="0.5" fill="#1d1410" />
          <ellipse cx="0" cy="11" rx="6.4" ry="7.4" fill={`url(#ms-${k})`} />
          {[-5, -2.6, 0, 2.6, 5].map((dy) => (
            <path key={dy} d={`M${-Math.sqrt(1 - (dy / 7.4) ** 2) * 6.4} ${11 + dy} Q0 ${11 + dy + 1.1} ${Math.sqrt(1 - (dy / 7.4) ** 2) * 6.4} ${11 + dy}`} fill="none" stroke="rgba(90,30,10,0.32)" strokeWidth="0.35" />
          ))}
          {k === "white" && (
            <text x="0" y="13.4" textAnchor="middle" fontFamily="'Noto Sans JP', sans-serif" fontWeight="900" fontSize="6.4" fill="#c4261a">
              祭
            </text>
          )}
          <rect x="-3.6" y="17.8" width="7.2" height="2" rx="0.5" fill="#1d1410" />
          <path d="M0 19.8 V21.6" stroke="#2a1a10" strokeWidth="0.6" />
        </symbol>
      ))}
      {/* Eventail rond : papier, baleines, soleil rouge et vagues */}
      <symbol id="ms-fan" viewBox="-24 -24 48 58" overflow="visible">
        <path d="M2.2 18 L9 33" stroke="#7a5a2a" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M2.2 18 L9 33" stroke="#c8a060" strokeWidth="1.4" strokeLinecap="round" />
        <circle r="20.5" fill="#f6ecd4" stroke="#1d3a6a" strokeWidth="1.4" />
        <circle cx="-5" cy="-5" r="9.5" fill="#d42c1a" opacity="0.9" />
        <path d="M-20 8 Q-14 4 -8 8 T4 8 T16 8 T22 8 M-19 13 Q-13 9 -7 13 T5 13 T17 13" fill="none" stroke="#2a5aa8" strokeWidth="1.6" strokeLinecap="round" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <path key={i} d={`M0 0 L${(Math.cos(a) * 20).toFixed(2)} ${(Math.sin(a) * 20).toFixed(2)}`} stroke="rgba(120,90,40,0.18)" strokeWidth="0.4" />;
        })}
      </symbol>
    </>
  );
}

export function Matsuri({ card }: P) {
  return (
    <div className="sk sk-ms">
      <Win x={0} y={0} w={220} h={307} className="ms-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ms-night" />
      <div className="ms-bokeh">
        {BOKEH.map((b, i) => (
          <i key={i} style={{ left: `${b.x}%`, top: `${b.y}%`, "--s": `${b.s}em`, "--c": b.c, animationDelay: `${-i * 1.3}s` } as CSSProperties} />
        ))}
      </div>
      <Layer className="ms-garland">
        <path d={ROPE} fill="none" stroke="#2a1a10" strokeWidth="0.7" />
        {LANTERNS.map((l, i) => (
          <g key={i} className="ms-hang" style={{ transformOrigin: `${l.x}px ${l.y}px`, animationDelay: `${-i * 0.7}s` } as CSSProperties}>
            <g className="ms-gust" style={{ transformOrigin: `${l.x}px ${l.y}px`, animationDelay: `${i * 0.16}s` } as CSSProperties}>
              <circle className="ms-glow" cx={l.x} cy={l.y + 14} r="21" fill="url(#ms-glow)" style={{ animationDelay: `${0.3 + i * 0.16}s` } as CSSProperties} />
              <use href={l.white ? "#ms-l-white" : "#ms-l-red"} x={l.x - 10} y={l.y} width="20" height="27.5" className="ms-lantern" style={{ animationDelay: `${0.3 + i * 0.16}s` } as CSSProperties} />
            </g>
          </g>
        ))}
      </Layer>
      <Layer className="ms-fan-layer">
        <use href="#ms-fan" x="160" y="238" width="48" height="58" />
      </Layer>
      <div className="ms-rank">{rankTxt(card.rank)}</div>
      <div className="ms-title">
        <div className="ms-kicker">夏祭り</div>
        <div className="ms-name fr-line" style={{ fontSize: fit(card.name, 1.9, 10, 1.05) }}>
          {card.name}
        </div>
        <div className="ms-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
