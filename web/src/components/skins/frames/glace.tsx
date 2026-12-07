import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./glace.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Palais de glace » (id givre), version 3 du 2026-12-07.
// Mise en page a part : PAS de fenetre ni de cadre. L'image occupe toute
// la carte et le givre l'envahit par les bords (dendrites au trait qui
// poussent depuis les coins, voile blanc sur le pourtour, jamais au
// centre). Le nom est grave dans un bloc de glace pose en bas ; le rang
// et le jour sont graves dans deux cristaux hexagonaux.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Dendrites de givre : branches qui se divisent depuis des points du bord */
const FROST = (() => {
  const r = rng(907);
  let d = "";
  const grow = (x: number, y: number, a: number, len: number, depth: number) => {
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len;
    d += `M${x.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} `;
    if (depth <= 0) return;
    const spread = 0.5 + r() * 0.35;
    grow(x2, y2, a - spread, len * 0.66, depth - 1);
    grow(x2, y2, a + spread, len * 0.66, depth - 1);
    if (r() < 0.5) grow(x2, y2, a + (r() - 0.5) * 0.3, len * 0.5, depth - 2);
  };
  const roots: [number, number, number, number][] = [
    [0, 0, Math.PI / 4, 30],
    [220, 0, (3 * Math.PI) / 4, 30],
    [0, 307, -Math.PI / 4, 34],
    [220, 307, (-3 * Math.PI) / 4, 34],
    [0, 70, 0.15, 20],
    [0, 150, -0.1, 18],
    [220, 90, Math.PI - 0.15, 20],
    [220, 170, Math.PI + 0.1, 18],
    [70, 0, Math.PI / 2 + 0.2, 16],
    [150, 0, Math.PI / 2 - 0.2, 16],
  ];
  for (const [x, y, a, l] of roots) grow(x, y, a, l, 4);
  return d.trim();
})();

const SLAB = "M12 248 L38 232 H182 L208 248 L200 300 H20 Z";
const hex = (cx: number, cy: number, rr: number) =>
  Array.from({ length: 6 }, (_, i) => `${(cx + rr * Math.cos((i * Math.PI) / 3 + Math.PI / 6)).toFixed(1)},${(cy + rr * Math.sin((i * Math.PI) / 3 + Math.PI / 6)).toFixed(1)}`).join(" ");
const GLINTS = [[22, 26], [196, 22], [44, 246], [176, 250], [16, 140], [204, 118], [110, 236], [64, 296]];

export function GlaceDefs(): ReactElement {
  return (
    <>
      <radialGradient id="zg-vig" cx="50%" cy="38%" r="72%">
        <Stops s={[[0, "rgba(220,240,255,0)"], [0.45, "rgba(220,240,255,0)"], [0.72, "rgba(206,232,255,0.62)"], [0.9, "rgba(236,248,255,0.9)"], [1, "rgba(250,253,255,0.98)"]]} />
      </radialGradient>
      <linearGradient id="zg-ice" x1="0" y1="0" x2="0.3" y2="1">
        <Stops s={[[0, "rgba(236,248,255,0.92)"], [0.35, "rgba(170,214,244,0.86)"], [0.7, "rgba(120,180,226,0.9)"], [1, "rgba(70,130,190,0.94)"]]} />
      </linearGradient>
      <linearGradient id="zg-crys" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "rgba(255,255,255,0.95)"], [0.5, "rgba(180,220,250,0.85)"], [1, "rgba(90,150,210,0.9)"]]} />
      </linearGradient>
      <symbol id="zg-frost" viewBox="0 0 220 307">
        <path d={FULL} fill="url(#zg-vig)" />
        <path d={FROST} fill="none" stroke="#5a9ccc" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
        <path d={FROST} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.85" />
        {/* Bloc de glace : faces, aretes claires, reflet du haut */}
        <path d={SLAB} fill="#000" opacity="0.25" transform="translate(0 3)" />
        <path d={SLAB} fill="url(#zg-ice)" stroke="#ffffff" strokeWidth="1" />
        <path d="M12 248 H208 M38 232 L52 248 M182 232 L168 248 M20 300 L52 248 M200 300 L168 248" fill="none" stroke="#ffffff" strokeWidth="0.5" opacity="0.7" />
        <path d="M42 235 H178" stroke="#ffffff" strokeWidth="1.4" opacity="0.8" />
        {/* Cristaux du rang et du jour */}
        {[24, 196].map((x) => (
          <g key={x}>
            <polygon points={hex(x, 25, 17)} fill="#000" opacity="0.25" transform="translate(0 2)" />
            <polygon points={hex(x, 25, 17)} fill="url(#zg-crys)" stroke="#ffffff" strokeWidth="1" />
            <polygon points={hex(x, 25, 12)} fill="none" stroke="#ffffff" strokeWidth="0.4" opacity="0.8" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Glace({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-zg">
      <Win x={0} y={0} w={220} h={307} className="zg-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#zg-frost" />
      </Layer>
      <Layer className="zg-live">
        <path className="zg-grow" d={FROST} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" pathLength={1} />
        {GLINTS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path className="zg-glint" style={{ "--i": i } as CSSProperties} d="M0 -5 Q0.6 -0.6 5 0 Q0.6 0.6 0 5 Q-0.6 0.6 -5 0 Q-0.6 -0.6 0 -5 Z" fill="#fff" />
          </g>
        ))}
      </Layer>
      <div className="zg-rank">{rankTxt(card.rank)}</div>
      <div className="zg-day">
        <b>{d}</b>
        <small>nuit</small>
      </div>
      <div className="zg-name fr-line" style={{ fontSize: fit(card.name, 1.2, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="zg-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
