import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./valentin-v2.css";

// ─────────────────────────────────────────────────────────────
// Fete de la Saint-Valentin, version du 2026-12-08.
// Une lettre d'amour qui sort de son enveloppe : la photo du perso est
// collee sur la lettre (un timbre porte le rang), la poche de l'enveloppe
// est fermee d'un sceau de cire en coeur (le jour), le nom est ecrit a la
// main dessous. Des coeurs s'envolent de l'enveloppe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HEART = "M0 4 C-7 -1 -5 -7 0 -3.4 C5 -7 7 -1 0 4 Z";
const POCKET = "M8 192 L110 252 L212 192 V300 Q212 302 210 302 H10 Q8 302 8 300 Z";
const LETTER = "M20 10 H200 V236 H20 Z";
/** Bord dentele du timbre */
const STAMP = (() => {
  let d = "M160 22";
  for (let x = 160; x < 190; x += 3) d += ` h1.5 a1.5 1.5 0 0 1 1.5 0`;
  for (let y = 22; y < 56; y += 3) d += ` v1.5 a1.5 1.5 0 0 1 0 1.5`;
  for (let x = 190; x > 160; x -= 3) d += ` h-1.5 a1.5 1.5 0 0 1 -1.5 0`;
  for (let y = 56; y > 22; y -= 3) d += ` v-1.5 a1.5 1.5 0 0 1 0 -1.5`;
  return d + " Z";
})();

const RISE = (() => {
  const r = rng(214);
  return Array.from({ length: 9 }, (_, i) => ({ x: i % 2 ? 6 + r() * 14 : 200 + r() * 14, t: 5 + r() * 4, d: -r() * 9, s: 0.8 + r() * 0.8 }));
})();

export function ValentinDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kd-bg" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#c41e46"], [1, "#6e0820"]]} />
      </linearGradient>
      <pattern id="kd-hearts" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d={HEART} transform="translate(6 7) scale(0.7)" fill="#fff" opacity="0.08" />
        <path d={HEART} transform="translate(17 18) scale(0.5)" fill="#fff" opacity="0.06" />
      </pattern>
      <linearGradient id="kd-paper" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffaf2"], [1, "#f3e6d4"]]} />
      </linearGradient>
      <linearGradient id="kd-env" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffd8de"], [1, "#f4b4c0"]]} />
      </linearGradient>
      <radialGradient id="kd-wax" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#f04050"], [0.6, "#b0101e"], [1, "#6a0612"]]} />
      </radialGradient>
      <symbol id="kd-back" viewBox="0 0 220 307">
        <path d={FULL} fill="url(#kd-bg)" />
        <path d={FULL} fill="url(#kd-hearts)" />
        {/* Fond interieur de l'enveloppe, derriere la lettre */}
        <path d="M8 120 H212 V300 H8 Z" fill="#e89aa8" />
        <path d="M8 120 L110 60 L212 120" fill="#f4b4c0" stroke="#c87888" strokeWidth="0.6" />
      </symbol>
      <symbol id="kd-letter" viewBox="0 0 220 307">
        {/* Lettre : marge de papier autour de la photo collee */}
        <path d={`${LETTER} M30 20 H190 V222 H30 Z`} fillRule="evenodd" fill="url(#kd-paper)" />
        <path d={LETTER} fill="none" stroke="#d8c4a8" strokeWidth="0.6" />
        <path d="M30 20 H190 V222 H30 Z" fill="none" stroke="#000" strokeWidth="1.5" opacity="0.18" />
        {/* Coins photo */}
        {[[30, 20, 0], [190, 20, 90], [190, 222, 180], [30, 222, 270]].map(([x, y, a], i) => (
          <path key={i} d="M-2 -2 H12 L-2 12 Z" fill="#8a1428" transform={`translate(${x} ${y}) rotate(${a})`} />
        ))}
        {/* Timbre */}
        <path d={STAMP} fill="#fffaf2" stroke="#c8b8a0" strokeWidth="0.4" transform="rotate(4 175 39)" />
        <rect x="163" y="25" width="24" height="28" fill="#c41e46" transform="rotate(4 175 39)" />
        <path d={HEART} transform="translate(175 35) scale(1.1) rotate(4)" fill="#fff" />
      </symbol>
      <symbol id="kd-front" viewBox="0 0 220 307">
        {/* Poche de l'enveloppe */}
        <path d={POCKET} fill="#000" opacity="0.25" transform="translate(0 -2)" />
        <path d={POCKET} fill="url(#kd-env)" />
        <path d="M8 300 L96 244 M212 300 L124 244" stroke="#d88898" strokeWidth="0.8" />
        <path d="M8 192 L110 252 L212 192" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
        {/* Sceau de cire en coeur */}
        <path d="M110 268 C90 256 92 236 110 244 C128 236 130 256 110 268 Z" fill="#000" opacity="0.3" transform="translate(1 2)" />
        <path d="M110 268 C90 256 92 236 110 244 C128 236 130 256 110 268 Z" fill="url(#kd-wax)" />
        <path d="M110 263 C96 254 98 240 110 247 C122 240 124 254 110 263 Z" fill="none" stroke="#ff8a96" strokeWidth="0.6" opacity="0.7" />
      </symbol>
    </>
  );
}

export function Valentin({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kd">
      <Layer>
        <use href="#kd-back" />
      </Layer>
      <div className="kd-letter">
        <Win x={30} y={20} w={160} h={202}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer>
          <use href="#kd-letter" />
        </Layer>
        <div className="kd-rank">{rankTxt(card.rank)}</div>
      </div>
      <Layer>
        <use href="#kd-front" />
      </Layer>
      <Layer className="kd-live">
        {RISE.map((h, i) => (
          <g key={i} transform={`translate(${h.x.toFixed(1)} 300)`}>
            <path className="kd-rise" style={{ "--t": `${h.t.toFixed(1)}s`, "--d": `${h.d.toFixed(1)}s` } as CSSProperties} d={HEART} transform={`scale(${h.s.toFixed(2)})`} fill="#ff8aa6" />
          </g>
        ))}
      </Layer>
      <div className="kd-day" title={`Jour ${d} sur 7`}>
        {d}
      </div>
      <div className="kd-name fr-line" style={{ fontSize: fit(card.name, 1.6, 14, 1) }}>
        {card.name}
      </div>
      <div className="kd-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
