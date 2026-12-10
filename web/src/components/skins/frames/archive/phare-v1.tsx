import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./phare-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Phare » (id chandeleur), version du 2026-12-08.
// La nuit sur la mer : l'image en plein cadre, teintee de bleu nuit. Un
// phare raye rouge et blanc se dresse sur le bord gauche et son faisceau
// balaie la carte. En bas, les vagues roulent et le nom flotte sur l'eau.
// Le rang dans une bouee de sauvetage, le jour sur la galerie du phare.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const TOWER = "M8 307 L14 92 H32 L38 307 Z";
const WAVE = (y: number, a: number) => {
  let d = `M-40 ${y}`;
  for (let x = -40; x < 280; x += 20) d += ` q5 ${-a} 10 0 t10 0`;
  return `${d} V320 H-40 Z`;
};

export function PhareDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kc-night" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(10,24,70,0.6)"], [0.5, "rgba(10,24,70,0.3)"], [0.8, "rgba(6,16,50,0.5)"], [1, "rgba(2,6,20,0.85)"]]} />
      </linearGradient>
      <radialGradient id="kc-vig" cx="55%" cy="45%" r="70%">
        <Stops s={[[0, "rgba(0,0,0,0)"], [0.7, "rgba(0,0,0,0)"], [1, "rgba(0,4,16,0.6)"]]} />
      </radialGradient>
      <linearGradient id="kc-beam" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "rgba(255,244,200,0.75)"], [0.35, "rgba(255,236,170,0.28)"], [1, "rgba(255,236,170,0)"]]} />
      </linearGradient>
      <radialGradient id="kc-lamp" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "#fffbe0"], [0.4, "#ffe58a"], [1, "rgba(255,200,80,0)"]]} />
      </radialGradient>
      <pattern id="kc-stripe" width="46" height="40" patternUnits="userSpaceOnUse" y="92">
        <rect width="46" height="20" fill="#f4efe6" />
        <rect y="20" width="46" height="20" fill="#c8202c" />
      </pattern>
      <symbol id="kc-frame" viewBox="0 0 220 307">
        <path d={FULL} fill="url(#kc-night)" />
        <path d={FULL} fill="url(#kc-vig)" />
        {/* Phare */}
        <path d={TOWER} fill="url(#kc-stripe)" stroke="#2a1a1a" strokeWidth="0.8" />
        <path d="M23 92 L22 307" stroke="#000" strokeWidth="8" opacity="0.12" />
        <rect x="8" y="86" width="30" height="6" fill="#2a2a32" />
        <path d="M8 86 V80 M14 86 V80 M20 86 V80 M26 86 V80 M32 86 V80 M38 86 V80 M6 80 H40" stroke="#2a2a32" strokeWidth="1" />
        <rect x="13" y="62" width="20" height="18" fill="#1a1a22" />
        <path d="M10 62 L23 50 L36 62 Z" fill="#2a2a32" />
        <path d="M23 50 V45" stroke="#2a2a32" strokeWidth="1.2" />
        <rect x="21" y="200" width="4" height="7" rx="2" fill="#ffd36b" opacity="0.8" />
        <path d="M20 270 H26 V307 H20 Z" fill="#3a2a22" />
      </symbol>
    </>
  );
}

export function Phare({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kc">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#kc-frame" />
      </Layer>
      <Layer className="kc-live">
        {/* Faisceau qui balaie */}
        <g className="kc-beam">
          <path d="M23 71 L260 20 L260 130 Z" fill="url(#kc-beam)" />
        </g>
        <circle className="kc-lamp" cx="23" cy="71" r="12" fill="url(#kc-lamp)" />
        <rect x="16" y="65" width="14" height="12" fill="#fff6c8" opacity="0.9" />
        <path d="M16 65 V77 M23 65 V77 M30 65 V77" stroke="#1a1a22" strokeWidth="0.8" />
        {/* Vagues */}
        <g className="kc-wave b">
          <path d={WAVE(262, 5)} fill="#0a1c3e" opacity="0.85" />
        </g>
        <g className="kc-wave f">
          <path d={WAVE(276, 6)} fill="#061230" />
          <path d={WAVE(276, 6)} fill="none" stroke="#9ec8ff" strokeWidth="0.6" opacity="0.5" />
        </g>
        {/* Bouee */}
        <g transform="translate(194 26)">
          <circle r="17" fill="none" stroke="#f4efe6" strokeWidth="9" />
          <circle r="17" fill="none" stroke="#d0242e" strokeWidth="9" strokeDasharray="13.35 13.35" transform="rotate(22)" />
          <circle r="21.5" fill="none" stroke="#1a1a22" strokeWidth="0.6" />
          <circle r="12.5" fill="#0a1a3a" stroke="#1a1a22" strokeWidth="0.6" />
        </g>
      </Layer>
      <div className="kc-rank">{rankTxt(card.rank)}</div>
      <div className="kc-day">J{d}</div>
      <div className="kc-name fr-line" style={{ fontSize: fit(card.name, 1.35, 13, 0.85) }}>
        {card.name}
      </div>
      <div className="kc-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
