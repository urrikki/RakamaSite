import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rrect } from "../kit";
import "./casino-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Casino » (id carte-a-jouer), version du 2026-12-08.
// Une vraie carte a jouer, claire : coins avec l'initiale et la couleur
// (repetes tete-beche en bas), double filet rouge, l'image comme une figure,
// un reflet holographique qui passe. Une pile de jetons est posee dessus :
// un jeton de plus chaque jour, celui du haut tourne sur lui-meme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SUITS = [
  { s: "♥", red: true },
  { s: "♠", red: false },
  { s: "♦", red: true },
  { s: "♣", red: false },
];
const CHIP_COL = ["#c8102e", "#1a4ab0", "#141414", "#2a8a4a"];

export function CasinoDefs(): ReactElement {
  return (
    <>
      <radialGradient id="jd-paper" cx="50%" cy="40%" r="80%">
        <Stops s={[[0, "#ffffff"], [1, "#efe9dc"]]} />
      </radialGradient>
      <symbol id="jd-card" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#jd-paper)" />
        <path d={rrect(8, 8, 204, 291, 10)} fill="none" stroke="#c8102e" strokeWidth="1" />
        <path d={rrect(11, 11, 198, 285, 8)} fill="none" stroke="#c8102e" strokeWidth="0.4" />
        <path d={rrect(31, 25, 158, 190, 7)} fill="none" stroke="#c8102e" strokeWidth="1.4" />
        <path d={rrect(28, 22, 164, 196, 9)} fill="none" stroke="#1a1a1a" strokeWidth="0.5" />
        {/* Filets de la legende */}
        <path d="M60 250 H160" stroke="#c8102e" strokeWidth="0.5" />
        <path d="M100 250 l10 -3 l10 3 l-10 3 Z" fill="#c8102e" />
      </symbol>
    </>
  );
}

export function Casino({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const suit = SUITS[(card.rank ?? 0) % 4];
  const initial = (card.name || "?").charAt(0).toUpperCase();
  return (
    <div className={suit.red ? "sk sk-jd red" : "sk sk-jd"}>
      <Layer>
        <use href="#jd-card" />
      </Layer>
      <Win x={34} y={28} w={152} h={184} r={6}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="jd-holo" />
      <div className="jd-idx">
        {initial}
        <span>{suit.s}</span>
      </div>
      <div className="jd-idx b">
        {initial}
        <span>{suit.s}</span>
      </div>
      <div className="jd-name fr-line" style={{ fontSize: fit(card.name, 1.35, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="jd-anime fr-line">{card.anime || "—"}</div>
      <div className="jd-rank">{rankTxt(card.rank)}</div>
      <Layer className="jd-live">
        {/* Pile de jetons */}
        {Array.from({ length: d }, (_, i) => {
          const y = 292 - i * 4.2;
          const top = i === d - 1;
          return (
            <g key={i} className={top ? "jd-chip top" : "jd-chip"} style={top ? { transformOrigin: `40px ${y}px` } : undefined}>
              <ellipse cx="40" cy={y + 1.6} rx="15" ry="5" fill="#0a0a0a" opacity="0.35" />
              <ellipse cx="40" cy={y} rx="15" ry="5" fill={CHIP_COL[i % 4]} stroke="#fff" strokeWidth="0.4" />
              <ellipse cx="40" cy={y} rx="15" ry="5" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="3 4.2" />
              {top && <ellipse cx="40" cy={y} rx="8" ry="2.6" fill="none" stroke="#fff" strokeWidth="0.5" />}
            </g>
          );
        })}
      </Layer>
    </div>
  );
}
