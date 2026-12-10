import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rrect } from "../kit";
import "./steampunk-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Steampunk » (id blueprint), version du 2026-12-08.
// Une machine a vapeur : l'image sous un cadre de laiton rivete, deux
// engrenages qui tournent en haut a droite, un tuyau de cuivre qui crache
// de la vapeur, une plaque gravee pour le nom. Le manometre en bas a droite
// donne le jour : l'aiguille monte d'un cran chaque jour, rouge au 7e.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Engrenage centre en (cx, cy) : dents carrees, trou au milieu */
function gear(cx: number, cy: number, r: number, teeth: number, depth: number, hole: number): string {
  const n = teeth * 4;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r - depth;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z M${cx + hole} ${cy} A${hole} ${hole} 0 1 0 ${cx - hole} ${cy} A${hole} ${hole} 0 1 0 ${cx + hole} ${cy} Z`;
}

const FRAME_OUT = rrect(8, 8, 184, 222, 6);
const FRAME_IN = "M16 16 H184 V222 H16 Z";
const RIVETS = [
  ...Array.from({ length: 8 }, (_, i) => [24 + i * 22, 12]),
  ...Array.from({ length: 8 }, (_, i) => [24 + i * 22, 226]),
  ...Array.from({ length: 9 }, (_, i) => [12, 30 + i * 22]),
  ...Array.from({ length: 9 }, (_, i) => [188, 30 + i * 22]),
];
const GAUGE = { x: 184, y: 262, r: 25 };
const PUFFS = [0, 1, 2, 3];

export function SteampunkDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ko-brass" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f6dc8c"], [0.25, "#c8962e"], [0.5, "#f0cc6a"], [0.75, "#9a6a1c"], [1, "#d8a840"]]} />
      </linearGradient>
      <linearGradient id="ko-copper" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#5a2410"], [0.35, "#d0703a"], [0.55, "#f4a070"], [1, "#6a2a12"]]} />
      </linearGradient>
      <radialGradient id="ko-rivet" cx="35%" cy="35%" r="65%">
        <Stops s={[[0, "#fff4c0"], [0.5, "#c8962e"], [1, "#5a3a10"]]} />
      </radialGradient>
      <radialGradient id="ko-dial" cx="50%" cy="45%" r="60%">
        <Stops s={[[0, "#fbf4e0"], [0.85, "#e8dcbc"], [1, "#b8a47a"]]} />
      </radialGradient>
      <radialGradient id="ko-iron" cx="50%" cy="30%" r="90%">
        <Stops s={[[0, "#3a2c22"], [1, "#160e0a"]]} />
      </radialGradient>
      <symbol id="ko-machine" viewBox="0 0 220 307">
        <path d={`M0 0 H220 V307 H0 Z ${FRAME_IN}`} fillRule="evenodd" fill="url(#ko-iron)" />
        {/* Tuyau de cuivre, coude en haut, joints */}
        <rect x="198" y="88" width="12" height="150" fill="url(#ko-copper)" />
        <path d="M198 92 Q198 76 214 76 V88 Q210 88 210 92 Z" fill="url(#ko-copper)" />
        {[100, 150, 200].map((y) => (
          <rect key={y} x="195" y={y} width="18" height="7" rx="1.5" fill="url(#ko-brass)" />
        ))}
        {/* Volant de vanne */}
        <circle cx="204" cy="128" r="9" fill="none" stroke="#9a1a12" strokeWidth="2.4" />
        <path d="M195 128 H213 M204 119 V137" stroke="#9a1a12" strokeWidth="1.6" />
        <circle cx="204" cy="128" r="2.4" fill="url(#ko-brass)" />
        {/* Cadre de laiton rivete */}
        <path d={`${FRAME_OUT} ${FRAME_IN}`} fillRule="evenodd" fill="url(#ko-brass)" />
        <path d={FRAME_IN} fill="none" stroke="#4a2c0a" strokeWidth="1.4" />
        <path d={FRAME_OUT} fill="none" stroke="#4a2c0a" strokeWidth="0.8" />
        {RIVETS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.9" fill="url(#ko-rivet)" />
        ))}
        {/* Plaque gravee */}
        <path d={rrect(10, 234, 152, 48, 4)} fill="url(#ko-brass)" stroke="#4a2c0a" strokeWidth="1" />
        <path d={rrect(15, 239, 142, 38, 2)} fill="none" stroke="#6a4410" strokeWidth="0.6" />
        {[[15, 239], [157, 239], [15, 277], [157, 277]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.2" fill="url(#ko-rivet)" />
        ))}
        {/* Manometre */}
        <circle cx={GAUGE.x} cy={GAUGE.y} r={GAUGE.r + 4} fill="url(#ko-brass)" stroke="#4a2c0a" strokeWidth="1" />
        <circle cx={GAUGE.x} cy={GAUGE.y} r={GAUGE.r} fill="url(#ko-dial)" />
        <path
          d={`M${GAUGE.x + 20 * Math.cos((60 * Math.PI) / 180 - Math.PI / 2)} ${GAUGE.y + 20 * Math.sin((60 * Math.PI) / 180 - Math.PI / 2)} A20 20 0 0 1 ${GAUGE.x + 20 * Math.cos((120 * Math.PI) / 180 - Math.PI / 2)} ${GAUGE.y + 20 * Math.sin((120 * Math.PI) / 180 - Math.PI / 2)}`}
          fill="none"
          stroke="#c41e14"
          strokeWidth="3.4"
        />
        {Array.from({ length: 7 }, (_, i) => {
          const a = ((-120 + i * 40) * Math.PI) / 180 - Math.PI / 2;
          return (
            <line
              key={i}
              x1={GAUGE.x + 16 * Math.cos(a)}
              y1={GAUGE.y + 16 * Math.sin(a)}
              x2={GAUGE.x + 22 * Math.cos(a)}
              y2={GAUGE.y + 22 * Math.sin(a)}
              stroke="#2a1a0c"
              strokeWidth="1.3"
            />
          );
        })}
      </symbol>
    </>
  );
}

export function Steampunk({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ko">
      <Win x={16} y={16} w={168} h={206}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ko-machine" />
      </Layer>
      <Layer className="ko-live">
        <path className="ko-gear ko-g1" d={gear(204, 28, 26, 14, 5, 7)} fill="url(#ko-brass)" stroke="#4a2c0a" strokeWidth="0.8" fillRule="evenodd" />
        <path className="ko-gear ko-g2" d={gear(206, 66, 13, 9, 3.5, 3.5)} fill="url(#ko-copper)" stroke="#4a1a08" strokeWidth="0.6" fillRule="evenodd" />
      </Layer>
      <Layer className="ko-live">
        {PUFFS.map((i) => (
          <circle key={i} className="ko-puff" style={{ "--i": i } as CSSProperties} cx="214" cy="72" r="6" fill="#f4f0ea" />
        ))}
        <g className="ko-needle" style={{ "--a": -120 + (d - 1) * 40 } as CSSProperties}>
          <path d={`M${GAUGE.x - 1.6} ${GAUGE.y} L${GAUGE.x} ${GAUGE.y - 20} L${GAUGE.x + 1.6} ${GAUGE.y} Z`} fill={d >= 6 ? "#c41e14" : "#1a120c"} />
        </g>
        <circle cx={GAUGE.x} cy={GAUGE.y} r="2.6" fill="url(#ko-rivet)" />
      </Layer>
      <div className="ko-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ko-anime fr-line">{card.anime || "—"}</div>
      <div className="ko-rank">Brevet {rankTxt(card.rank)}</div>
      <div className="ko-day">Jour {d}/7</div>
    </div>
  );
}
