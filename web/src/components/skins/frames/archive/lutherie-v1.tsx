import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./lutherie-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de la musique (id fete-de-la-musique), version du 2026-12-08.
// Le perso sur scene : une poutre de projecteurs en haut, trois faisceaux
// de couleur qui balaient, et en bas un egaliseur qui saute en rythme
// devant le tableau lumineux ou defile le nom. Le jour = numero de piste.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SPOTS: [number, string, number][] = [
  [42, "rgba(255,70,210,0.42)", 0],
  [110, "rgba(70,220,255,0.38)", 1],
  [178, "rgba(255,210,70,0.4)", 2],
];
const BARS = Array.from({ length: 22 }, (_, i) => i);

export function LutherieDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kf-stage" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(8,2,20,0)"], [0.5, "rgba(8,2,20,0.85)"], [1, "#08020f"]]} />
      </linearGradient>
      <linearGradient id="kf-top" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(8,2,20,0.85)"], [1, "rgba(8,2,20,0)"]]} />
      </linearGradient>
      <linearGradient id="kf-eq" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#39e6ff"], [0.6, "#ff5ce1"], [1, "#fff06b"]]} />
      </linearGradient>
      <pattern id="kf-truss" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 0 L10 10 M10 0 L0 10" stroke="#5a5a68" strokeWidth="0.8" />
      </pattern>
      <symbol id="kf-rig" viewBox="0 0 220 307">
        <rect x="0" y="0" width="220" height="60" fill="url(#kf-top)" />
        <rect x="0" y="230" width="220" height="77" fill="url(#kf-stage)" />
        {/* Poutre de projecteurs */}
        <rect x="-2" y="6" width="224" height="10" fill="url(#kf-truss)" />
        <path d="M-2 6 H222 M-2 16 H222" stroke="#8a8a98" strokeWidth="1.2" />
        {SPOTS.map(([x]) => (
          <g key={x} transform={`translate(${x} 18)`}>
            <path d="M-2 -2 V2" stroke="#8a8a98" strokeWidth="1.4" />
            <path d="M-8 2 H8 L6 14 H-6 Z" fill="#1a1a24" stroke="#4a4a58" strokeWidth="0.6" />
            <ellipse cy="14" rx="6" ry="2" fill="#fff6d0" />
          </g>
        ))}
        {/* Tableau lumineux */}
        <rect x="14" y="266" width="192" height="34" rx="3" fill="#0a0410" stroke="#3a2a4a" strokeWidth="1" />
        <rect x="17" y="269" width="186" height="28" rx="2" fill="#140818" />
      </symbol>
    </>
  );
}

export function Lutherie({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kf">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="kf-lights">
        {SPOTS.map(([x, c, i]) => (
          <g key={x} className="kf-cone" style={{ "--i": i, transformOrigin: `${x}px 32px` } as CSSProperties}>
            <path d={`M${x - 5} 32 L${x - 46} 250 L${x + 46} 250 L${x + 5} 32 Z`} fill={c} />
          </g>
        ))}
      </Layer>
      <Layer>
        <use href="#kf-rig" />
      </Layer>
      <Layer className="kf-live">
        {BARS.map((i) => (
          <rect
            key={i}
            className="kf-bar"
            style={{ "--i": i, "--h": 0.35 + ((i * 7) % 11) / 16 } as CSSProperties}
            x={12 + i * 9}
            y="226"
            width="6"
            height="36"
            rx="1"
            fill="url(#kf-eq)"
          />
        ))}
      </Layer>
      <div className="kf-rank">♪ {rankTxt(card.rank)}</div>
      <div className="kf-track">PISTE {String(d).padStart(2, "0")}</div>
      <div className="kf-board">
        <div className="kf-name fr-line" style={{ fontSize: fit(card.name, 1.5, 16, 0.95) }}>
          {card.name}
        </div>
        <div className="kf-anime fr-line">{card.anime || "—"}</div>
      </div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
