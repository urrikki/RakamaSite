import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./nouvelan-v2.css";

// ─────────────────────────────────────────────────────────────
// Fete du Nouvel An, version du 2026-12-08.
// Le nom en haut sur un fronton Art deco dore, l'image au milieu, et en
// bas la nuit ou l'annee s'ecrit en grand, tracee au cierge magique.
// Des feux d'artifice eclatent dans les coins, des confettis dores tombent.
// Le jour : une petite horloge dont l'aiguille approche de minuit.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const yearOf = (c: CardT) => c.eventId?.match(/(\d{4})$/)?.[1] ?? String(new Date().getFullYear());
const PEDIMENT = "M0 0 H220 V44 H170 L160 52 H60 L50 44 H0 Z";

/** Eclat de feu d'artifice : rayons autour de (0, 0) */
const BURST = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return `M${(Math.cos(a) * 4).toFixed(1)} ${(Math.sin(a) * 4).toFixed(1)} L${(Math.cos(a) * 18).toFixed(1)} ${(Math.sin(a) * 18).toFixed(1)}`;
}).join(" ");
const BURSTS: [number, number, number, string][] = [
  [30, 82, 1, "#ffd36b"],
  [190, 74, 0.8, "#ff6ec8"],
  [186, 150, 0.6, "#9ae6ff"],
  [26, 168, 0.7, "#ff6ec8"],
];

const CONFETTI = (() => {
  const r = rng(2027);
  return Array.from({ length: 22 }, () => ({ x: r() * 220, t: 5 + r() * 5, d: -r() * 10, c: r() < 0.6 ? "#ffd36b" : r() < 0.5 ? "#fff" : "#ff8ad8", a: r() * 180 }));
})();

export function NouvelAnDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kb-gold" x1="0" y1="0" x2="0.3" y2="1">
        <Stops s={[[0, "#fff3c4"], [0.3, "#f2c450"], [0.55, "#9a6a14"], [0.75, "#f8dc84"], [1, "#a8741c"]]} />
      </linearGradient>
      <linearGradient id="kb-night" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(5,4,26,0)"], [0.4, "rgba(5,4,26,0.8)"], [1, "#05041a"]]} />
      </linearGradient>
      <symbol id="kb-frame" viewBox="0 0 220 307">
        {/* Nuit en bas, ou s'ecrit l'annee */}
        <rect x="0" y="170" width="220" height="137" fill="url(#kb-night)" />
        {/* Fronton Art deco */}
        <path d={PEDIMENT} fill="#0b0a24" />
        <path d={PEDIMENT} fill="none" stroke="url(#kb-gold)" strokeWidth="1.6" />
        <path d="M0 38 H52 L60 46 H160 L168 38 H220" fill="none" stroke="url(#kb-gold)" strokeWidth="0.6" />
        {/* Eventail de rayons au-dessus du nom */}
        <g stroke="url(#kb-gold)" strokeWidth="0.6" opacity="0.7">
          {Array.from({ length: 13 }, (_, i) => {
            const a = Math.PI + (i / 12) * Math.PI;
            return <path key={i} d={`M110 30 L${(110 + Math.cos(a) * 40).toFixed(1)} ${(30 + Math.sin(a) * 26).toFixed(1)}`} />;
          })}
        </g>
        {/* Filets dores sur les cotes */}
        <path d="M5 52 V302 H215 V52" fill="none" stroke="url(#kb-gold)" strokeWidth="0.8" opacity="0.8" />
        <path d="M5 302 L14 293 M215 302 L206 293" stroke="url(#kb-gold)" strokeWidth="0.8" />
      </symbol>
    </>
  );
}

export function NouvelAn({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const year = yearOf(card);
  // L'aiguille des minutes approche de minuit : 7 jours = 7 crans de 5 minutes
  const minAngle = (60 - (8 - d) * 5) * 6;
  return (
    <div className="sk sk-kb">
      <Win x={0} y={44} w={220} h={263}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#kb-frame" />
      </Layer>
      <Layer className="kb-live">
        {CONFETTI.map((c, i) => (
          <g key={i} transform={`translate(${c.x.toFixed(1)} 0)`}>
            <rect className="kb-conf" style={{ "--t": `${c.t.toFixed(1)}s`, "--d": `${c.d.toFixed(1)}s`, "--a": `${c.a.toFixed(0)}deg` } as CSSProperties} x="-1.2" y="-2" width="2.4" height="4" fill={c.c} />
          </g>
        ))}
        {BURSTS.map(([x, y, s, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <g className="kb-burst" style={{ "--i": i } as CSSProperties}>
              <path d={BURST} stroke={c} strokeWidth="1.6" strokeLinecap="round" />
              <circle r="2.6" fill="#fff" />
            </g>
          </g>
        ))}
        {/* Annee tracee au cierge magique */}
        <text className="kb-year" x="110" y="286" textAnchor="middle" pathLength={1}>
          {year}
        </text>
        {/* Petite horloge : minuit approche */}
        <g transform="translate(196 22)">
          <circle r="13" fill="#0b0a24" stroke="url(#kb-gold)" strokeWidth="1.4" />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 -11 V-9" stroke="#f2c450" strokeWidth={i % 3 ? 0.6 : 1.2} transform={`rotate(${i * 30})`} />
          ))}
          <path d="M0 0 V-7" stroke="#fff3c4" strokeWidth="1.6" strokeLinecap="round" transform="rotate(-6)" />
          <path className="kb-min" d="M0 0 V-10" stroke="#ff6ec8" strokeWidth="1" strokeLinecap="round" transform={`rotate(${minAngle})`} />
          <circle r="1.2" fill="#f2c450" />
        </g>
      </Layer>
      <div className="kb-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="kb-anime fr-line">{card.anime || "—"}</div>
      <div className="kb-rank">{rankTxt(card.rank)}</div>
      <div className="kb-day">J{d}</div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
