import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./forge-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Forge » (id graffiti), version du 2026-12-08.
// L'atelier du forgeron : l'image cerclee de fer rivete, eclairee par
// dessous par le feu. En bas, l'enclume : le nom est grave sur sa table,
// un marteau frappe la barre posee dessus et fait jaillir des etincelles,
// des braises montent. Le jour : la barre chauffe, du rouge sombre au
// blanc.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ANVIL = "M6 212 Q24 206 40 208 H190 V226 H160 Q150 232 148 246 L150 256 H172 L180 272 H40 L48 256 H70 L72 246 Q70 232 60 226 H40 Q24 226 6 212 Z";
const HEAT = ["#5a1408", "#8a1e0a", "#b8300c", "#e05a10", "#ff8a20", "#ffc050", "#fff4c8"];
const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const a = (-170 + i * 18) * (Math.PI / 180);
  return { x2: Math.cos(a) * (14 + (i % 3) * 6), y2: Math.sin(a) * (14 + (i % 3) * 6) };
});
const EMBERS = Array.from({ length: 7 }, (_, i) => ({ x: 70 + i * 13, dl: (i * 0.7) % 4 }));
const RIVETS = [
  ...Array.from({ length: 7 }, (_, i) => [24 + i * 29, 12]),
  ...Array.from({ length: 7 }, (_, i) => [24 + i * 29, 188]),
];

export function ForgeDefs(): ReactElement {
  return (
    <>
      <radialGradient id="jf-fire" cx="50%" cy="90%" r="70%">
        <Stops s={[[0, "#6a2208"], [0.5, "#2a0e06"], [1, "#0e0806"]]} />
      </radialGradient>
      <linearGradient id="jf-iron" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#5a5a62"], [0.3, "#2a2a30"], [1, "#141418"]]} />
      </linearGradient>
      <linearGradient id="jf-face" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#9a9aa4"], [0.4, "#3a3a42"], [1, "#1a1a20"]]} />
      </linearGradient>
      <filter id="jf-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.5" />
      </filter>
      <symbol id="jf-shop" viewBox="0 0 220 307">
        <path d={`${FULL} M14 14 H206 V186 H14 Z`} fillRule="evenodd" fill="url(#jf-fire)" />
        {/* Cerclage de fer */}
        <path d="M8 8 H212 V192 H8 Z M14 14 V186 H206 V14 Z" fillRule="evenodd" fill="url(#jf-iron)" />
        {RIVETS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.8" fill="#7a7a84" stroke="#141418" strokeWidth="0.4" />
        ))}
        {/* Sol de pierre */}
        <path d="M0 272 H220 V307 H0 Z" fill="#1a120e" />
        <path d="M0 272 H220 M30 272 L22 307 M90 272 L86 307 M150 272 L156 307 M200 272 L210 307" stroke="#3a2a20" strokeWidth="0.6" />
        <ellipse cx="110" cy="274" rx="80" ry="5" fill="#000" opacity="0.5" />
        {/* Enclume */}
        <path d={ANVIL} fill="url(#jf-iron)" stroke="#0a0a0c" strokeWidth="0.8" />
        <path d="M40 208 H190 V214 H40 Q24 214 12 210 Q24 206 40 208 Z" fill="url(#jf-face)" />
        <path d="M40 226 H190" stroke="#ff7a30" strokeWidth="0.6" opacity="0.5" />
      </symbol>
    </>
  );
}

export function Forge({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const heat = HEAT[d - 1];
  return (
    <div className="sk sk-jf">
      <Win x={14} y={14} w={192} h={172}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <div className="jf-firelight" />
      </Win>
      <Layer>
        <use href="#jf-shop" />
      </Layer>
      <Layer className="jf-live">
        {/* Barre chauffee */}
        <rect x="94" y="202" width="34" height="6" rx="1.5" fill={heat} filter="url(#jf-glow)" opacity={0.4 + d * 0.08} />
        <rect x="94" y="202" width="34" height="6" rx="1.5" fill={heat} />
        {/* Etincelles au moment du coup */}
        <g className="jf-sparks" transform="translate(112 202)">
          {SPARKS.map((s, i) => (
            <path key={i} d={`M0 0 L${s.x2.toFixed(1)} ${s.y2.toFixed(1)}`} stroke="#ffd060" strokeWidth="0.9" strokeLinecap="round" />
          ))}
        </g>
        {/* Marteau */}
        <g className="jf-hammer">
          <path d="M126 196 L204 238" stroke="#6a3a1a" strokeWidth="4" strokeLinecap="round" />
          <rect x="104" y="186" width="26" height="14" rx="2" fill="url(#jf-face)" stroke="#0a0a0c" strokeWidth="0.6" transform="rotate(28 117 193)" />
        </g>
        {EMBERS.map((e, i) => (
          <circle key={i} className="jf-ember" style={{ "--dl": `${e.dl}s` } as CSSProperties} cx={e.x} cy="206" r="0.9" fill="#ffb040" />
        ))}
      </Layer>
      <div className="jf-name fr-line" style={{ fontSize: fit(card.name, 1.05, 16, 0.7) }}>
        {card.name}
      </div>
      <div className="jf-anime fr-line">{card.anime || "—"}</div>
      <div className="jf-rank">
        Poinçon {rankTxt(card.rank)} · chauffe {d}/7
      </div>
    </div>
  );
}
