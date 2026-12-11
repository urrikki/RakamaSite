import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./tempete-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tempete » (id synthwave), version du 2026-12-08.
// L'image prise dans l'orage : ciel bas de nuages noirs qui roulent, pluie
// battante, un eclair qui zebre le ciel et illumine toute la carte. Un
// ruban d'alerte jaune et noir barre le bas avec le nom. Le jour : la
// manche a air a droite se gonfle un peu plus chaque jour (a plat au 7e).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CLOUD_BLOBS: [number, number, number][] = [
  [10, 14, 26], [44, 8, 24], [80, 18, 28], [118, 6, 26], [154, 16, 28], [192, 8, 26], [220, 20, 24],
  [24, 46, 20], [66, 52, 22], [106, 46, 18], [144, 54, 22], [186, 48, 20],
];
const BOLT = "M64 38 L50 84 L62 84 L44 132 L58 130 L36 186 L74 114 L60 116 L78 72 L66 72 L80 38 Z";

export function TempeteDefs(): ReactElement {
  return (
    <>
      <linearGradient id="jb-tint" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(10,16,40,0.55)"], [0.5, "rgba(20,40,80,0.25)"], [1, "rgba(6,10,24,0.85)"]]} />
      </linearGradient>
      <radialGradient id="jb-cloud" cx="50%" cy="30%" r="70%">
        <Stops s={[[0, "#4a5468"], [1, "#161a26"]]} />
      </radialGradient>
      <filter id="jb-soft" x="-20%" y="-40%" width="140%" height="180%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <linearGradient id="jb-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(8,10,18,0.95)"], [0.6, "rgba(14,18,30,0.7)"], [1, "rgba(14,18,30,0)"]]} />
      </linearGradient>
      <filter id="jb-glow" x="-50%" y="-20%" width="200%" height="140%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </>
  );
}

export function Tempete({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const droop = (7 - d) * 11;
  return (
    <div className="sk sk-jb">
      <Win x={0} y={0} w={220} h={307} className="jb-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <rect width="220" height="307" fill="url(#jb-tint)" />
      </Layer>
      <div className="jb-rain" />
      <Layer className="jb-live">
        {/* Eclair */}
        <g className="jb-bolt">
          <path d={BOLT} fill="#bfe4ff" filter="url(#jb-glow)" />
          <path d={BOLT} fill="#ffffff" />
        </g>
        {/* Nuages qui roulent */}
        <g className="jb-clouds">
          <rect x="-20" y="0" width="260" height="80" fill="url(#jb-sky)" />
          <g filter="url(#jb-soft)">
            {CLOUD_BLOBS.map(([x, y, r], i) => (
              <ellipse key={i} cx={x} cy={y} rx={r * 1.7} ry={r * 1.05} fill={i < 7 ? "#141824" : "url(#jb-cloud)"} opacity={i < 7 ? 1 : 0.9} />
            ))}
          </g>
        </g>
        {/* Manche a air */}
        <path d="M204 307 V176" stroke="#c8ccd4" strokeWidth="2" />
        <circle cx="204" cy="176" r="2" fill="#c8ccd4" />
        <g transform={`translate(204 180) rotate(${droop})`}>
          <g className="jb-sock">
            {Array.from({ length: 5 }, (_, i) => {
              const x0 = -i * 9;
              const h0 = 9 - i * 1.2;
              const h1 = 9 - (i + 1) * 1.2;
              return <path key={i} d={`M${x0} ${-h0} L${x0 - 9} ${-h1} V${h1} L${x0} ${h0} Z`} fill={i % 2 ? "#f4f4f4" : "#ff5a1a"} stroke="#2a1a10" strokeWidth="0.3" />;
            })}
          </g>
        </g>
      </Layer>
      <div className="jb-flash" />
      <div className="jb-rank">Vigilance {rankTxt(card.rank)}</div>
      <div className="jb-tape">
        <div className="jb-name fr-line" style={{ fontSize: fit(card.name, 1.3, 14, 0.8) }}>
          {card.name}
        </div>
      </div>
      <div className="jb-anime fr-line">{card.anime || "—"}</div>
      <div className="jb-force">Force {d}</div>
    </div>
  );
}
