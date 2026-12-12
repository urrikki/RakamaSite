import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./halloween-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete d'Halloween, version du 2026-12-08.
// L'image dans la lueur verte d'un cimetiere : une toile d'araignee dans
// le coin, une araignee qui descend au bout de son fil, des chauves-souris
// qui passent, la brume qui rampe. En bas, une pierre tombale porte le nom,
// encadree de deux citrouilles dont la bougie vacille.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const STONE = "M50 307 V262 C50 236 76 224 110 224 C144 224 170 236 170 262 V307 Z";
/** Toile d'araignee dans le coin haut gauche */
const WEB = (() => {
  const rays = 7;
  let d = "";
  const pts: [number, number][][] = [];
  for (let i = 0; i < rays; i++) {
    const a = (i / (rays - 1)) * (Math.PI / 2);
    d += `M0 0 L${(Math.cos(a) * 78).toFixed(1)} ${(Math.sin(a) * 78).toFixed(1)} `;
    pts.push([1, 2, 3, 4, 5].map((k) => [Math.cos(a) * k * 15, Math.sin(a) * k * 15]));
  }
  for (let k = 0; k < 5; k++) {
    for (let i = 0; i < rays - 1; i++) {
      const [x0, y0] = pts[i][k];
      const [x1, y1] = pts[i + 1][k];
      d += `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${(((x0 + x1) / 2) * 0.86).toFixed(1)} ${(((y0 + y1) / 2) * 0.86).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} `;
    }
  }
  return d;
})();
const BAT = "M0 0 C-3 -3 -6 -3 -9 -1 C-11 -4 -15 -4 -18 -1 C-15 0 -13 2 -12 4 C-9 2 -6 2 -4 4 L0 2 L4 4 C6 2 9 2 12 4 C13 2 15 0 18 -1 C15 -4 11 -4 9 -1 C6 -3 3 -3 0 0 Z";

function Pumpkin({ x, s }: { x: number; s: number }) {
  return (
    <g transform={`translate(${x} 286) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="22" ry="17" fill="#d8641a" />
      <ellipse cx="-11" cy="2" rx="10" ry="16" fill="#e87a24" />
      <ellipse cx="11" cy="2" rx="10" ry="16" fill="#e87a24" />
      <ellipse cx="0" cy="2" rx="8" ry="17" fill="#f08a2e" />
      <path d="M-1 -14 C-2 -20 2 -22 4 -24" stroke="#3a5a1a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g className="kh-candle">
        <path d="M-12 -3 L-6 -7 L-4 0 Z M12 -3 L6 -7 L4 0 Z M-2 3 L0 0 L2 3 Z M-13 8 L-8 11 L-4 8 L0 12 L4 8 L8 11 L13 8 L8 15 L0 13 L-8 15 Z" fill="#ffd84a" />
      </g>
    </g>
  );
}

export function HalloweenDefs(): ReactElement {
  return (
    <>
      <radialGradient id="kh-glow" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "rgba(40,10,60,0)"], [0.55, "rgba(40,10,60,0.2)"], [0.85, "rgba(30,6,46,0.7)"], [1, "rgba(14,2,22,0.95)"]]} />
      </radialGradient>
      <linearGradient id="kh-stone" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#8a8a96"], [0.5, "#5a5a68"], [1, "#3a3a46"]]} />
      </linearGradient>
      <linearGradient id="kh-fog" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(170,255,190,0)"], [1, "rgba(170,255,190,0.35)"]]} />
      </linearGradient>
      <symbol id="kh-yard" viewBox="0 0 220 307">
        <path d={FULL} fill="url(#kh-glow)" />
        <path d={WEB} fill="none" stroke="#e8e8f0" strokeWidth="0.5" opacity="0.75" />
        {/* Pierre tombale */}
        <path d={STONE} fill="#000" opacity="0.45" transform="translate(3 2)" />
        <path d={STONE} fill="url(#kh-stone)" stroke="#2a2a34" strokeWidth="1" />
        <path d="M58 307 V264 C58 242 80 232 110 232 C140 232 162 242 162 264 V307" fill="none" stroke="#9a9aa8" strokeWidth="0.6" opacity="0.6" />
        <path d="M70 250 l6 8 l-3 6 M150 270 l-5 6 l2 7" stroke="#2a2a34" strokeWidth="0.8" fill="none" />
        <path d="M54 300 C60 292 66 296 70 290 M160 296 C164 290 168 292 170 286" stroke="#3a6a2a" strokeWidth="1.2" fill="none" />
      </symbol>
    </>
  );
}

export function Halloween({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kh">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="kh-live">
        {/* Brume */}
        <g className="kh-fog">
          <path d="M-60 300 C-20 270 20 290 60 274 C100 260 140 290 180 272 C220 256 260 286 300 270 V307 H-60 Z" fill="url(#kh-fog)" />
        </g>
      </Layer>
      <Layer>
        <use href="#kh-yard" />
      </Layer>
      <Layer className="kh-live">
        {/* Araignee au bout de son fil */}
        <g className="kh-spider">
          <path d="M196 -40 V40" stroke="#e8e8f0" strokeWidth="0.5" />
          <g transform="translate(196 44)">
            <ellipse rx="4" ry="5" fill="#120818" />
            <circle cy="-6" r="2.8" fill="#120818" />
            <path d="M-3 -2 L-9 -6 L-11 -1 M-3 0 L-10 0 L-12 5 M-3 2 L-9 5 L-10 10 M3 -2 L9 -6 L11 -1 M3 0 L10 0 L12 5 M3 2 L9 5 L10 10" stroke="#120818" strokeWidth="1" fill="none" />
            <circle cx="-1" cy="-6.5" r="0.7" fill="#ff3a3a" />
            <circle cx="1" cy="-6.5" r="0.7" fill="#ff3a3a" />
          </g>
        </g>
        {/* Chauves-souris */}
        {[0, 1, 2].map((i) => (
          <g key={i} className="kh-bat" style={{ "--i": i } as CSSProperties}>
            <path d={BAT} fill="#120818" transform={`translate(0 ${60 + i * 26}) scale(${0.9 - i * 0.2})`} />
          </g>
        ))}
        <Pumpkin x={24} s={0.95} />
        <Pumpkin x={196} s={0.8} />
      </Layer>
      <div className="kh-rip">R.I.P.</div>
      <div className="kh-name fr-line" style={{ fontSize: fit(card.name, 1.05, 12, 0.8) }}>
        {card.name}
      </div>
      <div className="kh-anime fr-line">{card.anime || "—"}</div>
      <div className="kh-meta">
        {rankTxt(card.rank)} · nuit {d}
      </div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
