import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./theatre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Theatre » (id ticket), version du 2026-12-08.
// Le perso entre en scene : l'image est la scene, eclairee d'une poursuite.
// De lourds rideaux de velours rouge, retenus par des embrasses d'or,
// tombent sur les cotes ; un lambrequin a franges court en haut avec le
// numero de l'acte (le jour). En bas la rampe s'allume, et le nom est
// ecrit comme au programme, dans la fosse d'orchestre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
/** Rideau gauche (le droit est son miroir) : plis en courbes */
const CURTAIN = "M0 0 H54 C50 60 40 110 30 150 C26 166 30 190 22 210 C16 240 10 270 0 286 Z";
const DUST = (() => {
  const r = rng(51);
  return Array.from({ length: 14 }, () => ({ x: 70 + r() * 80, y: 60 + r() * 160, t: 6 + r() * 6, d: -r() * 12 }));
})();

export function TheatreDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kl-velvet" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#4a0408"], [0.18, "#b0141e"], [0.3, "#6a060c"], [0.48, "#c41c26"], [0.62, "#70060e"], [0.8, "#a8121c"], [1, "#3a0206"]]} />
      </linearGradient>
      <linearGradient id="kl-gold" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff0b8"], [0.4, "#d8a840"], [1, "#8a5a14"]]} />
      </linearGradient>
      <radialGradient id="kl-spot" cx="50%" cy="38%" r="58%">
        <Stops s={[[0, "rgba(0,0,0,0)"], [0.55, "rgba(0,0,0,0)"], [1, "rgba(10,0,4,0.82)"]]} />
      </radialGradient>
      <radialGradient id="kl-lamp" cx="50%" cy="100%" r="100%">
        <Stops s={[[0, "#fffbe0"], [0.5, "#ffd36b"], [1, "rgba(255,180,60,0)"]]} />
      </radialGradient>
      <symbol id="kl-stage" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#kl-spot)" />
        {/* Rideaux */}
        {[false, true].map((m) => (
          <g key={String(m)} transform={m ? "translate(220 0) scale(-1 1)" : undefined}>
            <path d={CURTAIN} fill="url(#kl-velvet)" />
            <path d="M14 0 C14 90 10 180 6 270 M30 0 C30 70 24 140 18 210 M44 0 C42 50 36 100 30 150" fill="none" stroke="#2a0204" strokeWidth="1" opacity="0.5" />
            {/* Embrasse d'or */}
            <path d="M0 196 C14 192 24 196 30 204" fill="none" stroke="url(#kl-gold)" strokeWidth="3" />
            <circle cx="30" cy="206" r="4" fill="url(#kl-gold)" />
            <path d="M28 210 L26 226 M30 210 V228 M32 210 L34 226" stroke="#d8a840" strokeWidth="1.2" />
          </g>
        ))}
        {/* Lambrequin a festons et franges */}
        <path d="M0 0 H220 V26 Q205 40 190 26 Q175 40 160 26 Q145 40 130 26 Q110 44 90 26 Q75 40 60 26 Q45 40 30 26 Q15 40 0 26 Z" fill="url(#kl-velvet)" />
        <path d="M0 26 Q15 40 30 26 Q45 40 60 26 Q75 40 90 26 Q110 44 130 26 Q145 40 160 26 Q175 40 190 26 Q205 40 220 26" fill="none" stroke="url(#kl-gold)" strokeWidth="2" />
        <path d="M0 8 H220" stroke="url(#kl-gold)" strokeWidth="1.2" />
        <circle cx="110" cy="20" r="13" fill="#5a0408" stroke="url(#kl-gold)" strokeWidth="1.6" />
        {/* Plancher de scene et fosse */}
        <path d="M0 262 H220 V307 H0 Z" fill="#120406" />
        <path d="M0 262 H220" stroke="url(#kl-gold)" strokeWidth="1.6" />
        <path d="M0 266 H220" stroke="#3a1a0a" strokeWidth="2" />
      </symbol>
    </>
  );
}

export function Theatre({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kl">
      <Win x={0} y={20} w={220} h={244}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="kl-live">
        {DUST.map((p, i) => (
          <circle key={i} className="kl-dust" style={{ "--t": `${p.t.toFixed(1)}s`, "--d": `${p.d.toFixed(1)}s` } as CSSProperties} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="0.8" fill="#fff6d0" />
        ))}
      </Layer>
      <Layer>
        <use href="#kl-stage" />
      </Layer>
      <Layer className="kl-live">
        {/* Rampe : ampoules qui s'allument */}
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`translate(${14 + i * 17.5} 262)`}>
            <ellipse className="kl-foot" style={{ "--i": i } as CSSProperties} cx="0" cy="-3" rx="9" ry="7" fill="url(#kl-lamp)" />
            <path d="M-4 0 A4 3 0 0 1 4 0 Z" fill="#fff6c8" />
          </g>
        ))}
      </Layer>
      <div className="kl-act">
        <small>ACTE</small>
        {ROMAN[d - 1]}
      </div>
      <div className="kl-name fr-line" style={{ fontSize: fit(card.name, 1.35, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="kl-anime fr-line">
        {card.anime || "—"} · {rankTxt(card.rank)}
      </div>
    </div>
  );
}
