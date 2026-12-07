import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rrect } from "./kit";
import "./arcade.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Borne d'arcade » (id pixel), version 3 du 2026-12-07.
// Mise en page a part : la carte EST la borne. Grand ecran cathodique
// arrondi (balayage, vignette), HUD du jeu en haut de l'ecran (score =
// rang, STAGE = jour), boite de dialogue de RPG en bas de l'ecran avec le
// nom, puis le panneau de commande : manette, six boutons, monnayeur.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SCREEN = rrect(12, 12, 196, 238, 16);
const DIALOG = "M20 196 H200 V242 H20 Z";
const BUTTONS: [number, number, string][] = [
  [108, 272, "#ff3b6b"],
  [124, 266, "#ffd23b"],
  [140, 262, "#3bd6ff"],
  [112, 289, "#7dff5a"],
  [128, 283, "#ff8a2b"],
  [144, 279, "#c46bff"],
];

export function ArcadeDefs(): ReactElement {
  return (
    <>
      <linearGradient id="za-body" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#120a24"], [0.5, "#241446"], [1, "#120a24"]]} />
      </linearGradient>
      <linearGradient id="za-panel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#30205a"], [1, "#0e0820"]]} />
      </linearGradient>
      <radialGradient id="za-vig" cx="50%" cy="45%" r="70%">
        <Stops s={[[0, "rgba(0,0,0,0)"], [0.7, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.55)"]]} />
      </radialGradient>
      <radialGradient id="za-btn" cx="40%" cy="35%" r="65%">
        <Stops s={[[0, "rgba(255,255,255,0.75)"], [0.35, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,0.35)"]]} />
      </radialGradient>
      <pattern id="za-scan" width="4" height="2.4" patternUnits="userSpaceOnUse">
        <rect width="4" height="1" fill="rgba(0,0,0,0.28)" />
      </pattern>
      <symbol id="za-cab" viewBox="0 0 220 307">
        {/* Carrosserie de la borne autour de l'ecran */}
        <path d={`${FULL} ${SCREEN}`} fillRule="evenodd" fill="url(#za-body)" />
        {/* Ecran : balayage, vignette, verre bombe */}
        <path d={SCREEN} fill="url(#za-scan)" />
        <path d={SCREEN} fill="url(#za-vig)" />
        <path d="M24 22 Q110 14 196 22 Q120 26 30 40 Z" fill="#fff" opacity="0.08" />
        {/* Moulure noire puis lisere neon */}
        <path d={SCREEN} fill="none" stroke="#000" strokeWidth="5" />
        <path d={rrect(8, 8, 204, 246, 19)} fill="none" stroke="#ff2fd8" strokeWidth="1.4" />
        {/* Boite de dialogue */}
        <path d={DIALOG} fill="#0a0620" opacity="0.88" />
        <path d={DIALOG} fill="none" stroke="#fff" strokeWidth="1.6" />
        <path d="M23 199 H197 V239 H23 Z" fill="none" stroke="#7a6aff" strokeWidth="0.6" />
        {/* Panneau de commande */}
        <path d="M6 256 H214 L210 303 H10 Z" fill="url(#za-panel)" stroke="#ff2fd8" strokeWidth="0.8" />
        <path d="M6 256 H214" stroke="#7af4ff" strokeWidth="0.8" opacity="0.8" />
        {/* Manette */}
        <ellipse cx="44" cy="287" rx="15" ry="5" fill="#000" opacity="0.55" />
        <ellipse cx="44" cy="285" rx="11" ry="3.6" fill="#1a1030" stroke="#5a4a8a" strokeWidth="0.6" />
        {/* Boutons (dessous) */}
        {BUTTONS.map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y + 2} rx="6.4" ry="4" fill="#000" opacity="0.55" />
        ))}
        {/* Monnayeur */}
        <rect x="174" y="264" width="26" height="30" rx="3" fill="#0a0618" stroke="#5a4a8a" strokeWidth="0.7" />
        <rect x="185.5" y="270" width="3" height="11" rx="1" fill="#000" stroke="#ff3fb0" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Arcade({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-za">
      <Win x={12} y={12} w={196} h={238} r={16} className="za-screen">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#za-cab" />
      </Layer>
      <Layer className="za-live">
        {/* Manette qui oscille */}
        <g className="za-stick">
          <path d="M44 285 V268" stroke="#c8c0e0" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="44" cy="266" r="6.4" fill="#ff2f5a" />
          <circle cx="42" cy="264" r="2.2" fill="#fff" opacity="0.6" />
        </g>
        {BUTTONS.map(([x, y, c], i) => (
          <g key={i} className="za-btn" style={{ "--i": i } as CSSProperties}>
            <ellipse cx={x} cy={y} rx="6.4" ry="4.2" fill={c} />
            <ellipse cx={x} cy={y} rx="6.4" ry="4.2" fill="url(#za-btn)" />
          </g>
        ))}
        {/* Fleche de suite de dialogue */}
        <path className="za-next" d="M190 233 L196 233 L193 237 Z" fill="#fff" />
        <circle className="za-coin" cx="187" cy="287" r="1.6" fill="#ffd23b" />
      </Layer>
      <div className="za-hud za-hud-l">
        <span>1UP</span>
        <b>{rankTxt(card.rank)}</b>
      </div>
      <div className="za-hud za-hud-r">
        <span>STAGE</span>
        <b>
          {d}-7
        </b>
      </div>
      <div className="za-name fr-line" style={{ fontSize: fit(card.name, 1.5, 14, 0.9) }}>
        {card.name}
      </div>
      <div className="za-anime fr-line">{card.anime || "—"}</div>
      <div className="za-coin-txt">
        INSERT
        <br />
        COIN
      </div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
