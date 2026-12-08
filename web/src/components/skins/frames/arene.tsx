import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "./kit";
import "./arene.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Arene » (id versus), version du 2026-12-08.
// L'ecran de selection d'un jeu de combat : l'image coupee en diagonale,
// un trait de lumiere sur la coupe, un grand « VS » qui pulse, des lignes
// de vitesse en bas. En haut, la barre de vie du joueur (avec le rang) et
// le chrono qui donne le jour ; en bas, la jauge de super qui se remplit
// d'un cran par jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Coupe : de (0, 240) a (220, 178) */
const CUT = { y0: 240, y1: 178 };

export function AreneDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kq-bottom" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#7a0a1a"], [0.5, "#3a0410"], [1, "#12040a"]]} />
      </linearGradient>
      <linearGradient id="kq-hp" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff6a0"], [0.5, "#f8d020"], [1, "#c89000"]]} />
      </linearGradient>
      <linearGradient id="kq-super" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3ad0ff"], [1, "#a060ff"]]} />
      </linearGradient>
      <filter id="kq-glow" x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
      <symbol id="kq-hud" viewBox="0 0 220 307">
        <path d={`M0 ${CUT.y0} L220 ${CUT.y1} V307 H0 Z`} fill="url(#kq-bottom)" />
        {/* Barre de vie */}
        <path d="M8 8 H176 L170 22 H2 Z" fill="#1a0a10" stroke="#fff" strokeWidth="0.8" />
        <path d="M11 11 H170 L166 19 H7 Z" fill="url(#kq-hp)" />
        <path d="M140 11 H170 L166 19 H136 Z" fill="#d41e1e" />
        {/* Chrono */}
        <path d="M184 4 H216 V32 H184 Z" fill="#1a0a10" stroke="#fff" strokeWidth="0.8" />
        {/* Jauge de super */}
        <path d="M12 292 H150 L146 302 H8 Z" fill="#0a0410" stroke="#fff" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Arene({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kq">
      <Win x={0} y={0} w={220} h={307} className="kq-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="kq-speed" />
      <Layer>
        <use href="#kq-hud" />
      </Layer>
      <Layer className="kq-live">
        {/* Trait de lumiere sur la coupe */}
        <path className="kq-slash" d={`M-4 ${CUT.y0 + 1} L224 ${CUT.y1 - 1}`} stroke="#ffe860" strokeWidth="5" filter="url(#kq-glow)" />
        <path d={`M-4 ${CUT.y0 + 1} L224 ${CUT.y1 - 1}`} stroke="#fff" strokeWidth="1.6" />
        {/* Crans de super */}
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            className={i < d ? "kq-seg on" : "kq-seg"}
            d={`M${14 + i * 19.4} 294 H${31 + i * 19.4} L${28.5 + i * 19.4} 300 H${11.5 + i * 19.4} Z`}
            fill={i < d ? "url(#kq-super)" : "#2a1a30"}
          />
        ))}
      </Layer>
      <div className="kq-rank">P1 {rankTxt(card.rank)}</div>
      <div className="kq-timer">
        <small>Jour</small>
        {String(d).padStart(2, "0")}
      </div>
      <div className="kq-vs">VS</div>
      <div className="kq-name fr-line" style={{ fontSize: fit(card.name, 2, 12, 1.1) }}>
        {card.name}
      </div>
      <div className="kq-anime fr-line">{card.anime || "—"}</div>
      <div className="kq-super">{d === 7 ? "MAX" : "SUPER"}</div>
    </div>
  );
}
