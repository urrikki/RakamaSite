import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./volcan-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Volcan » (id thermique), version du 2026-12-08.
// Un bloc d'obsidienne fendu : l'image dans un eclat de verre volcanique
// borde de lave, des fissures qui rougeoient et descendent vers un bain
// de lave qui ondule en bas. Le nom flotte dans la lave comme une croute,
// des braises montent. Le jour : la temperature grimpe de 100 °C par jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Eclat d'obsidienne qui porte l'image (meme forme que le clip-path CSS) */
const SHARD: [number, number][] = [
  [17.6, 12.3],
  [136.4, 6.1],
  [211.2, 30.7],
  [202.4, 184.2],
  [154, 233.3],
  [66, 227.2],
  [8.8, 196.5],
];
const SHARD_D = `M${SHARD.map((p) => p.join(" ")).join(" L")} Z`;
const CRACKS = [
  "M66 227 L58 238 L62 246 L52 256",
  "M154 233 L162 241 L158 249 L168 256",
  "M202 184 L212 198 L208 214 L218 230",
  "M8.8 196 L4 212 L10 224 L2 238",
  "M110 230 L106 240 L114 248",
  "M136 6 L150 2",
  "M17.6 12 L6 4",
];
const FACETS = [
  "M0 0 L17.6 12.3 L8.8 196.5 L0 210 Z",
  "M211.2 30.7 L220 20 V240 L202.4 184.2 Z",
  "M136.4 6.1 L220 0 V20 L211.2 30.7 Z",
];
const WAVE = "M0 254 Q27.5 246 55 254 T110 254 T165 254 T220 254 T275 254 T330 254 T385 254 T440 254 V320 H0 Z";
const EMBERS = Array.from({ length: 9 }, (_, i) => ({ x: 14 + ((i * 47) % 196), dl: (i * 0.53) % 3.6, dx: ((i * 7) % 11) - 5 }));

export function VolcanDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ks-obs" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#1e1418"], [0.5, "#0a0608"], [1, "#1a1012"]]} />
      </linearGradient>
      <linearGradient id="ks-lava" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff0a0"], [0.12, "#ffa020"], [0.5, "#e8400c"], [1, "#6a0a04"]]} />
      </linearGradient>
      <filter id="ks-glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>
      <symbol id="ks-rock" viewBox="0 0 220 307">
        <path d={`${FULL} ${SHARD_D}`} fillRule="evenodd" fill="url(#ks-obs)" />
        {FACETS.map((f, i) => (
          <path key={i} d={f} fill="#ffffff" opacity={0.03 + i * 0.015} />
        ))}
        {/* Reflet vitreux sur l'obsidienne */}
        <path d="M0 214 L60 232 L0 250 Z" fill="#ffffff" opacity="0.05" />
      </symbol>
    </>
  );
}

export function Volcan({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const temp = 900 + d * 100;
  return (
    <div className="sk sk-ks">
      <Win x={0} y={0} w={220} h={307} className="ks-shard">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ks-rock" />
      </Layer>
      <Layer className="ks-live">
        {/* Bord de lave de l'eclat et fissures */}
        <g className="ks-heat">
          <path d={SHARD_D} fill="none" stroke="#ff5a10" strokeWidth="5" filter="url(#ks-glow)" />
          {CRACKS.map((c, i) => (
            <path key={i} d={c} fill="none" stroke="#ff5a10" strokeWidth="3.4" filter="url(#ks-glow)" />
          ))}
        </g>
        <path d={SHARD_D} fill="none" stroke="#ffc060" strokeWidth="1.3" strokeLinejoin="round" />
        {CRACKS.map((c, i) => (
          <path key={i} d={c} fill="none" stroke="#ffd080" strokeWidth="0.9" strokeLinejoin="round" />
        ))}
        {/* Bain de lave */}
        <g className="ks-flow">
          <path d={WAVE} fill="url(#ks-lava)" />
        </g>
        <path d="M0 262 Q55 256 110 262 T220 262" fill="none" stroke="#ffe080" strokeWidth="0.6" opacity="0.5" />
        {/* Braises */}
        {EMBERS.map((e, i) => (
          <circle key={i} className="ks-ember" style={{ "--dl": `${e.dl}s`, "--dx": `${e.dx}px` } as CSSProperties} cx={e.x} cy="254" r="1.1" fill="#ffc040" />
        ))}
      </Layer>
      <div className="ks-rank">{rankTxt(card.rank)}</div>
      <div className="ks-temp" title={`Jour ${d} sur 7`}>
        {temp.toLocaleString("fr-FR")} °C
      </div>
      <div className="ks-name fr-line" style={{ fontSize: fit(card.name, 1.35, 13, 0.85) }}>
        {card.name}
      </div>
      <div className="ks-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
