import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rrect } from "../kit";
import "./jukebox-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Jukebox » (id comics), version du 2026-12-08.
// Un juke-box des annees 50 : grande arche chromee aux tubes lumineux qui
// changent de couleur, deux colonnes ou montent des bulles, l'image dans
// la vitrine en arc. Dessous, la fiche du disque (le nom en face A,
// l'anime en face B), sept touches de selection dont celle du jour est
// allumee, et la fente a pieces qui porte le rang.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ARCH_OUT = "M6 300 V112 A104 104 0 0 1 214 112 V300 Z";
const ARCH_MID = "M18 300 V112 A92 92 0 0 1 202 112 V300 Z";
const WIN_D = "M34 204 V108 A76 76 0 0 1 186 108 V204 Z";
const BUBBLES = Array.from({ length: 10 }, (_, i) => ({ x: i % 2 ? 12 : 208, dl: (i * 0.47) % 3, r: 1.2 + (i % 3) * 0.5 }));

export function JukeboxDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kv-chrome" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#6a6e78"], [0.2, "#f4f6fa"], [0.4, "#9aa0ac"], [0.6, "#ffffff"], [0.8, "#80868f"], [1, "#d8dce4"]]} />
      </linearGradient>
      <linearGradient id="kv-tube" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffd040"], [0.5, "#ff6a20"], [1, "#e0204a"]]} />
      </linearGradient>
      <linearGradient id="kv-wood" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3a120a"], [0.5, "#7a2a14"], [1, "#3a120a"]]} />
      </linearGradient>
      <filter id="kv-neon" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <symbol id="kv-body" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN_D}`} fillRule="evenodd" fill="#120608" />
        <path d={`${ARCH_OUT} ${WIN_D}`} fillRule="evenodd" fill="url(#kv-wood)" />
        {/* Tubes de l'arche */}
        <path d={`${ARCH_OUT} ${ARCH_MID}`} fillRule="evenodd" fill="url(#kv-tube)" opacity="0.85" />
        <path d={ARCH_OUT} fill="none" stroke="url(#kv-chrome)" strokeWidth="2" />
        <path d={ARCH_MID} fill="none" stroke="url(#kv-chrome)" strokeWidth="1.4" />
        {/* Cadre chrome de la vitrine */}
        <path d={WIN_D} fill="none" stroke="url(#kv-chrome)" strokeWidth="4" />
        {/* Fiche du disque */}
        <path d={rrect(30, 212, 160, 38, 2)} fill="#fbf6ea" stroke="url(#kv-chrome)" strokeWidth="2" />
        <path d="M30 222 H190" stroke="#d4202a" strokeWidth="0.8" />
        <path d="M30 236 H190" stroke="#d4202a" strokeWidth="0.4" strokeDasharray="2 1.5" />
        {/* Grille du haut-parleur */}
        <path d={rrect(30, 276, 112, 22, 3)} fill="#1a0a0c" stroke="url(#kv-chrome)" strokeWidth="1.2" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${38 + i * 12} 279 V295`} stroke="#c8ccd4" strokeWidth="2.2" />
        ))}
        {/* Fente a pieces */}
        <path d={rrect(150, 276, 40, 22, 3)} fill="url(#kv-chrome)" />
        <path d="M168 280 V288" stroke="#1a0a0c" strokeWidth="1.6" strokeLinecap="round" />
      </symbol>
    </>
  );
}

export function Jukebox({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kv">
      <Win x={34} y={32} w={152} h={172} className="kv-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#kv-body" />
      </Layer>
      <Layer className="kv-live">
        {/* Halo des tubes qui change de couleur */}
        <path className="kv-glow" d={`${ARCH_OUT} ${ARCH_MID}`} fillRule="evenodd" fill="#ff4a8a" filter="url(#kv-neon)" />
        {BUBBLES.map((b, i) => (
          <circle key={i} className="kv-bubble" style={{ "--dl": `${b.dl}s` } as CSSProperties} cx={b.x} cy="296" r={b.r} fill="none" stroke="#fff4c0" strokeWidth="0.6" />
        ))}
        {/* Touches de selection */}
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i}>
            <rect x={38 + i * 21} y="255" width="16" height="14" rx="2" fill={i === d - 1 ? "#ffd040" : "#f4f0e4"} stroke="#6a6e78" strokeWidth="0.6" className={i === d - 1 ? "kv-key on" : "kv-key"} />
          </g>
        ))}
      </Layer>
      <div className="kv-keys">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <div className="kv-side">A{d}</div>
      <div className="kv-name fr-line" style={{ fontSize: fit(card.name, 1.2, 15, 0.8) }}>
        {card.name}
      </div>
      <div className="kv-anime fr-line">B · {card.anime || "—"}</div>
      <div className="kv-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
