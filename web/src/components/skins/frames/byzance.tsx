import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect } from "./kit";
import "./byzance.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Byzance » (id riso) : une icone de mosaique d'or.
// Fond de tesselles dorees, arc en plein cintre sur colonnes torses,
// bordure de cabochons et de perles, bandeau de porphyre pour le nom.
// Animation : les tesselles s'allument une a une a la lueur des cierges.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M36 226 V112 A74 74 0 0 1 184 112 V226 Z";

/** Tesselles : grille legerement irreguliere hors de l'arc */
const TILES = (() => {
  const r = rng(21);
  const out: { x: number; y: number; c: number }[] = [];
  for (let y = 4; y < 236; y += 6) {
    for (let x = 4; x < 216; x += 6) {
      const dx = x + 3 - 110;
      const inArch = y + 3 > 112 ? x + 3 > 30 && x + 3 < 190 : Math.hypot(dx, y + 3 - 112) < 82;
      if (inArch) continue;
      out.push({ x: x + (r() - 0.5) * 0.8, y: y + (r() - 0.5) * 0.8, c: Math.floor(r() * 4) });
    }
  }
  return out;
})();
const TILE_FILL = ["#c8922c", "#e0b04a", "#f6d47a", "#a8741c"];
const SPARK = TILES.filter((_, i) => i % 11 === 0).slice(0, 40);

/** Colonne torse */
function Column({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 5} y="112" width="10" height="114" fill="url(#bz-marble)" stroke="#3a1a2a" strokeWidth="0.6" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${x - 5} ${116 + i * 9.4} L${x + 5} ${121 + i * 9.4}`} stroke="#8a5a7a" strokeWidth="1.4" />
      ))}
      <rect x={x - 7} y="106" width="14" height="6" rx="1" fill="url(#bz-gold)" stroke="#3a2600" strokeWidth="0.5" />
      <rect x={x - 7} y="224" width="14" height="5" rx="1" fill="url(#bz-gold)" stroke="#3a2600" strokeWidth="0.5" />
    </g>
  );
}

export function ByzanceDefs(): ReactElement {
  return (
    <>
      <Mat id="bz-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="bz-marble" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#d8c8d0"], [0.5, "#fff8fa"], [1, "#b8a0b0"]]} />
      </linearGradient>
      <linearGradient id="bz-porphyry" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#7a2a5a"], [0.5, "#4a0e32"], [1, "#2a0418"]]} />
      </linearGradient>
      <radialGradient id="bz-ruby" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ffc8d0"], [0.4, "#c8102a"], [1, "#4a0010"]]} />
      </radialGradient>
      <radialGradient id="bz-emerald" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#c8ffe0"], [0.4, "#1a9a5a"], [1, "#04381e"]]} />
      </radialGradient>
      <radialGradient id="bz-pearl" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ffffff"], [0.6, "#ece4dc"], [1, "#9a8e8e"]]} />
      </radialGradient>
      <clipPath id="bz-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="bz-icon" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="#8a5a14" />
        {TILES.map((t, i) => (
          <rect key={i} x={t.x} y={t.y} width="5.2" height="5.2" fill={TILE_FILL[t.c]} />
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.18" />
        {/* Archivolte : bande de porphyre et rang de perles */}
        <path d="M30 112 A80 80 0 0 1 190 112" fill="none" stroke="url(#bz-porphyry)" strokeWidth="8" />
        {Array.from({ length: 21 }, (_, i) => {
          const a = Math.PI + (i / 20) * Math.PI;
          return <circle key={i} cx={110 + 80 * Math.cos(a)} cy={112 + 80 * Math.sin(a)} r="2" fill={i % 5 === 0 ? "url(#bz-ruby)" : "url(#bz-pearl)"} />;
        })}
        <InnerShadow d={WIN} clip="bz-clip" />
        <path d={WIN} fill="none" stroke="url(#bz-gold)" strokeWidth="2" />
        <Column x={30} />
        <Column x={190} />
        {/* Bordure de l'icone : or, cabochons alternes */}
        <path d={`${rrect(0, 0, 220, 307, 0)} ${rrect(4, 4, 212, 299, 2)}`} fillRule="evenodd" fill="url(#bz-gold)" />
        {/* Bandeau de porphyre */}
        <path d={rrect(10, 236, 200, 62, 4)} fill="url(#bz-porphyry)" stroke="url(#bz-gold)" strokeWidth="2.4" />
        {[[22, 248], [198, 248], [22, 286], [198, 286]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="4.4" fill="url(#bz-gold)" />
            <ellipse cx={x} cy={y} rx="3" ry="3.4" fill={i % 2 ? "url(#bz-emerald)" : "url(#bz-ruby)"} />
          </g>
        ))}
        <path d="M34 270 H186" stroke="url(#bz-gold)" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Byzance({ card, day }: P) {
  return (
    <div className="sk sk-byzance" style={{ "--fr-mask": BZ_MASK } as CSSProperties}>
      <Win x={36} y={38} w={148} h={188} className="bz-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="bz-frame">
        <use href="#bz-icon" />
      </Layer>
      <Layer className="bz-live">
        {SPARK.map((t, i) => (
          <rect key={i} className="bz-tile" style={{ "--i": i } as CSSProperties} x={t.x} y={t.y} width="5.2" height="5.2" fill="#fff6d0" />
        ))}
      </Layer>
      <i className="bz-candle" />
      <div className="bz-name fr-line" style={{ fontSize: fit(card.name, 1.2, 15) }}>
        {card.name}
      </div>
      <div className="bz-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · indiction {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const BZ_MASK = frameMask(WIN);
