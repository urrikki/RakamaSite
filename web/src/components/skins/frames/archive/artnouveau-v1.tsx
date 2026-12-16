import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt } from "../kit";
import "./artnouveau-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Art nouveau » (id tarot) : une affiche 1900.
// Grand halo dore derriere la tete, couronne de tesselles de mosaique,
// arabesques en coup de fouet, lys stylises, cartouche du titre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M28 230 V122 A82 82 0 0 1 192 122 V230 Z";

/** Tesselles de mosaique sur l'anneau du halo */
const TESSERAE = Array.from({ length: 34 }, (_, i) => {
  const a = Math.PI * 0.92 + (i / 33) * Math.PI * 1.16;
  return { a, x: 110 + 96 * Math.cos(a), y: 122 + 96 * Math.sin(a), c: ["#c99a3a", "#4f8a7e", "#e8c88a", "#9a5a3a"][i % 4] };
});

/** Arabesque en coup de fouet (cote gauche, miroir a droite) */
const WHIP = "M14 300 C2 250 30 236 18 196 C8 162 30 150 22 118 C16 92 4 84 12 60";
const WHIP2 = "M24 296 C40 260 10 246 26 214 C36 194 22 178 30 160";

function Lily({ x, y, s, flip = false }: { x: number; y: number; s: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0 C-4 -6 -10 -8 -14 -6 C-10 -3 -6 -1 0 0 Z" fill="url(#an-sage)" stroke="#2e4a3a" strokeWidth="0.5" />
      <path d="M0 0 C-1 -8 2 -14 6 -16 C6 -9 4 -4 0 0 Z" fill="#f4ead2" stroke="#8a6a3a" strokeWidth="0.5" />
      <path d="M0 0 C3 -6 8 -9 13 -8 C9 -4 5 -1 0 0 Z" fill="#f4ead2" stroke="#8a6a3a" strokeWidth="0.5" />
      <circle cx="2" cy="-6" r="1" fill="#c99a3a" />
    </g>
  );
}

export function ArtNouveauDefs(): ReactElement {
  return (
    <>
      <Mat id="an-paper" s={[[0, "#e8d9b4"], [0.3, "#f4ead2"], [0.6, "#e2cfa4"], [1, "#d6c090"]]} />
      <Mat id="an-gold" s={[[0, "#6b4a18"], [0.2, "#c99a3a"], [0.34, "#f6e2a0"], [0.5, "#b08030"], [0.7, "#e8c878"], [0.86, "#7a5420"], [1, "#d8b060"]]} />
      <linearGradient id="an-sage" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#9ac0a4"], [0.5, "#5a8a6e"], [1, "#2e4a3a"]]} />
      </linearGradient>
      <radialGradient id="an-halo" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "#fff4d0"], [0.6, "#f0d48a"], [0.85, "#c99a3a"], [1, "#8a6a2a"]]} />
      </radialGradient>
      <clipPath id="an-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="an-poster" viewBox="0 0 220 307">
        {/* Papier d'affiche perce, grain */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#an-paper)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.12" />
        {/* Halo dore et anneau de mosaique */}
        <path d={`M14 122 A96 96 0 0 1 206 122 V230 H14 Z ${WIN}`} fillRule="evenodd" fill="url(#an-halo)" />
        {TESSERAE.map((t, i) => (
          <rect key={i} x={t.x - 3.2} y={t.y - 2.4} width="6.4" height="4.8" rx="0.6" fill={t.c} stroke="#5a3a18" strokeWidth="0.35" transform={`rotate(${(t.a * 180) / Math.PI + 90} ${t.x} ${t.y})`} />
        ))}
        <path d="M14 122 A96 96 0 0 1 206 122" fill="none" stroke="url(#an-gold)" strokeWidth="1.4" />
        <path d="M22 122 A88 88 0 0 1 198 122" fill="none" stroke="#5a3a18" strokeWidth="0.6" />
        {/* Arabesques en coup de fouet et lys */}
        {[1, -1].map((s) => (
          <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined}>
            <path d={WHIP} fill="none" stroke="#5a3a18" strokeWidth="3" strokeLinecap="round" />
            <path d={WHIP} fill="none" stroke="url(#an-gold)" strokeWidth="1.8" strokeLinecap="round" />
            <path d={WHIP2} fill="none" stroke="url(#an-sage)" strokeWidth="1.6" strokeLinecap="round" />
            <Lily x={18} y={196} s={1} />
            <Lily x={22} y={118} s={0.85} />
          </g>
        ))}
        {/* Filet de la fenetre */}
        <InnerShadow d={WIN} clip="an-clip" />
        <path d={WIN} fill="none" stroke="#5a3a18" strokeWidth="2.4" />
        <path d={WIN} fill="none" stroke="url(#an-gold)" strokeWidth="1.2" />
        {/* Cartouche du titre, bords arrondis en accolade */}
        <path d="M34 238 H186 Q198 238 198 252 Q198 266 186 266 H34 Q22 266 22 252 Q22 238 34 238 Z" fill="#2e4a3a" stroke="url(#an-gold)" strokeWidth="1.6" />
        <path d="M36 241 H184" stroke="#f4ead2" strokeWidth="0.5" opacity="0.5" />
        {/* Cadre du bord, doubles filets */}
        <rect x="4" y="4" width="212" height="299" rx="3" fill="none" stroke="#5a3a18" strokeWidth="1.4" />
        <rect x="7" y="7" width="206" height="293" rx="2" fill="none" stroke="url(#an-gold)" strokeWidth="0.8" />
      </symbol>
    </>
  );
}

export function ArtNouveau({ card, day }: P) {
  return (
    <div className="sk sk-artnouveau" style={{ "--fr-mask": AN_MASK } as CSSProperties}>
      <Win x={28} y={40} w={164} h={190} className="an-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="an-frame">
        <use href="#an-poster" />
      </Layer>
      <i className="an-rays" />
      <div className="an-name fr-line" style={{ fontSize: fit(card.name, 1.3, 15) }}>
        {card.name}
      </div>
      <div className="an-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · planche {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const AN_MASK = frameMask(WIN);
