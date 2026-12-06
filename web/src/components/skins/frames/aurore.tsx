import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect, starPts } from "./kit";
import "./aurore.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Aurore boreale » (id azulejo) : une fenetre de chalet nordique
// sous l'aurore. Ciel polaire etoile, montagnes enneigees, foret de sapins,
// cabane a la fenetre allumee, chambranle de bouleau sculpte, givre.
// Animation : les voiles de l'aurore ondulent, les etoiles scintillent,
// la lampe de la cabane vacille.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(36, 50, 148, 172, 10);

const STARS = (() => {
  const r = rng(77);
  return Array.from({ length: 40 }, () => [r() * 220, r() * 200, 0.3 + r() * 0.8] as const).filter(([x, y]) => !(x > 30 && x < 190 && y > 44 && y < 228));
})();

/** Sapin (pointe en x, y) */
const fir = (x: number, y: number, h: number) =>
  `M${x} ${y} L${x - h * 0.22} ${y + h * 0.4} H${x - h * 0.1} L${x - h * 0.3} ${y + h * 0.75} H${x - h * 0.08} V${y + h} H${x + h * 0.08} V${y + h * 0.75} H${x + h * 0.3} L${x + h * 0.1} ${y + h * 0.4} H${x + h * 0.22} Z`;
const FIRS = [[8, 250, 30], [20, 242, 40], [34, 256, 26], [186, 254, 28], [200, 240, 42], [214, 252, 30], [150, 262, 22], [70, 264, 20]];

export function AuroreDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ao-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#040a1e"], [0.5, "#0a1a3a"], [0.85, "#16325a"], [1, "#2a4a6a"]]} />
      </linearGradient>
      <Mat id="ao-birch" s={[[0, "#c8c2b4"], [0.2, "#f6f2ea"], [0.4, "#dcd6c8"], [0.6, "#fffcf6"], [0.8, "#c2bcae"], [1, "#e8e2d4"]]} />
      <linearGradient id="ao-snow" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffffff"], [1, "#a8c4dc"]]} />
      </linearGradient>
      <linearGradient id="ao-veil" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#3affa0"], [0.5, "#3affa060"], [1, "#b05aff00"]]} />
      </linearGradient>
      <linearGradient id="ao-veil2" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#5ad8ff"], [0.5, "#c05aff80"], [1, "#c05aff00"]]} />
      </linearGradient>
      <clipPath id="ao-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ao-chalet" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ao-sky)" />
        {STARS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.5 + r * 0.4} />
        ))}
        {/* Montagnes et neige */}
        <path d="M0 262 L30 226 L48 240 L80 206 L112 246 L140 214 L176 244 L200 222 L220 238 V307 H0 Z" fill="#2a3e5a" />
        <path d="M30 226 L22 236 L32 232 L38 236 Z M80 206 L70 218 L80 214 L90 220 Z M140 214 L132 224 L142 220 L148 222 Z M200 222 L194 230 L202 228 L206 230 Z" fill="#e8f2fa" />
        <path d="M0 280 C40 270 80 276 110 272 C150 268 190 276 220 270 V307 H0 Z" fill="url(#ao-snow)" />
        {FIRS.map(([x, y, h], i) => (
          <path key={i} d={fir(x, y, h)} fill="#0a1a1e" />
        ))}
        {/* Cabane */}
        <path d="M96 262 L110 252 L124 262 V276 H96 Z" fill="#3a1e0e" stroke="#1a0a04" strokeWidth="0.5" />
        <path d="M92 263 L110 249 L128 263" fill="none" stroke="#f6f8fa" strokeWidth="2.4" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.12" />
        {/* Chambranle de bouleau sculpte */}
        <InnerShadow d={WIN} clip="ao-clip" />
        <path d={`${rrect(28, 42, 164, 188, 14)} ${WIN}`} fillRule="evenodd" fill="url(#ao-birch)" />
        <path d={rrect(28, 42, 164, 188, 14)} fill="none" stroke="#5a5448" strokeWidth="0.8" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${34 + i * 9.6} 46 l2 -2 l2 2 l-2 2 Z M${34 + i * 9.6} 226 l2 -2 l2 2 l-2 2 Z`} fill="#8a3a2a" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={`h${i}`} d={`M32 ${74 + i * 20} h3 M185 ${74 + i * 20} h3`} stroke="#2a2a2a" strokeWidth="1.2" />
        ))}
        <path d={WIN} fill="none" stroke="#5a5448" strokeWidth="1" />
        {/* Givre dans les coins de la vitre */}
        <path d="M36 70 C40 60 48 54 58 50 M36 62 L44 58 M40 56 L46 52" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
        <path d="M184 202 C180 212 172 218 162 222 M184 210 L176 214 M180 216 L174 220" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
        {/* Enseigne de bois */}
        <path d={rrect(40, 236, 140, 28, 3)} fill="#5a3418" stroke="#2a1608" strokeWidth="0.8" />
        <path d="M44 236 V230 M176 236 V230" stroke="#2a1608" strokeWidth="1.2" />
      </symbol>
    </>
  );
}

export function Aurore({ card, day }: P) {
  return (
    <div className="sk sk-aurore" style={{ "--fr-mask": AO_MASK } as CSSProperties}>
      <Win x={36} y={50} w={148} h={172} r={10} className="ao-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ao-frame">
        <use href="#ao-chalet" />
      </Layer>
      <Layer className="ao-sky">
        <path className="ao-veil" d="M-20 150 C20 60 60 120 100 40 C140 -20 180 80 240 20 V-10 H-20 Z" fill="url(#ao-veil)" opacity="0.55" />
        <path className="ao-veil ao-veil2" d="M-20 120 C30 30 80 100 120 20 C160 -30 200 60 240 0 V-10 H-20 Z" fill="url(#ao-veil2)" opacity="0.45" />
      </Layer>
      <Layer className="ao-live">
        {STARS.filter((_, i) => i % 4 === 0).map(([x, y], i) => (
          <polygon key={i} className="ao-star" style={{ "--i": i } as CSSProperties} points={starPts(x, y, 4, 2.6, 0.5)} fill="#fff" />
        ))}
        <rect className="ao-lamp" x="106" y="265" width="8" height="6" fill="#ffd060" />
      </Layer>
      <div className="ao-name fr-line" style={{ fontSize: fit(card.name, 1.05, 14) }}>
        {card.name}
      </div>
      <div className="ao-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · nuit polaire {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const AO_MASK = frameMask(WIN);
