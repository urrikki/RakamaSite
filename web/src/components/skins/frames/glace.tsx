import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./glace.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Palais de glace » (id givre), version 3 du 2026-12-07.
// Mise en page a part : PAS de fenetre ni de cadre. L'image occupe toute
// la carte et le givre l'envahit par les bords (dendrites au trait qui
// poussent depuis les coins, voile blanc sur le pourtour, jamais au
// centre). Le nom est grave dans le givre epais du bas (plus de bloc de
// glace, rejete le 2026-12-08), sous un filet orne d'un flocon ; le rang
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
    [44, 307, -Math.PI / 2 - 0.25, 15],
    [110, 307, -Math.PI / 2, 13],
    [176, 307, -Math.PI / 2 + 0.25, 15],
  ];
  for (const [x, y, a, l] of roots) grow(x, y, a, l, 4);
  return d.trim();
})();

/** Flocon a 6 branches, chaque branche portant deux paires de barbes */
const flake = (cx: number, cy: number, r: number) => {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const P = (k: number, da = 0, len = 0) => {
      const x = cx + Math.cos(a) * r * k;
      const y = cy + Math.sin(a) * r * k;
      return len ? [x + Math.cos(a + da) * len, y + Math.sin(a + da) * len] : [x, y];
    };
    const [x0, y0] = P(0);
    const [x1, y1] = P(1);
    d += `M${x0.toFixed(2)} ${y0.toFixed(2)} L${x1.toFixed(2)} ${y1.toFixed(2)} `;
    for (const [k, len] of [[0.45, r * 0.34], [0.72, r * 0.24]]) {
      const [bx, by] = P(k);
      for (const da of [-0.8, 0.8]) {
        const [ex, ey] = P(k, da, len);
        d += `M${bx.toFixed(2)} ${by.toFixed(2)} L${ex.toFixed(2)} ${ey.toFixed(2)} `;
      }
    }
  }
  return d.trim();
};
const FLAKE = flake(110, 270.5, 6.2);
/** Filet du nom : deux traits qui s'affinent vers le flocon, losanges aux bouts */
const RULE = "M46 270.5 H98 M122 270.5 H174";
const TIPS = [42, 178].map((x) => `M${x - 3.4} 270.5 L${x} 268 L${x + 3.4} 270.5 L${x} 273 Z`).join(" ");
const hex = (cx: number, cy: number, rr: number) =>
  Array.from({ length: 6 }, (_, i) => `${(cx + rr * Math.cos((i * Math.PI) / 3 + Math.PI / 6)).toFixed(1)},${(cy + rr * Math.sin((i * Math.PI) / 3 + Math.PI / 6)).toFixed(1)}`).join(" ");
const GLINTS = [[22, 26], [196, 22], [44, 246], [176, 250], [16, 140], [204, 118], [110, 236], [64, 296]];

export function GlaceDefs(): ReactElement {
  return (
    <>
      <radialGradient id="zg-vig" cx="50%" cy="38%" r="72%">
        <Stops s={[[0, "rgba(220,240,255,0)"], [0.45, "rgba(220,240,255,0)"], [0.72, "rgba(206,232,255,0.62)"], [0.9, "rgba(236,248,255,0.9)"], [1, "rgba(250,253,255,0.98)"]]} />
      </radialGradient>
      {/* Givre epais du bas : le nom y est grave, sans bloc */}
      <linearGradient id="zg-floor" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="0" y2="307">
        <Stops s={[[0, "rgba(236,248,255,0)"], [0.28, "rgba(232,246,255,0.55)"], [0.45, "rgba(240,249,255,0.86)"], [0.7, "rgba(246,251,255,0.93)"], [1, "rgba(252,254,255,0.98)"]]} />
      </linearGradient>
      <linearGradient id="zg-crys" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "rgba(255,255,255,0.95)"], [0.5, "rgba(180,220,250,0.85)"], [1, "rgba(90,150,210,0.9)"]]} />
      </linearGradient>
      <symbol id="zg-frost" viewBox="0 0 220 307">
        <path d={FULL} fill="url(#zg-vig)" />
        <path d={FROST} fill="none" stroke="#5a9ccc" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
        <path d={FROST} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.85" />
        <path d="M0 200 H220 V307 H0 Z" fill="url(#zg-floor)" />
        {/* Filet grave sous le nom, flocon au centre */}
        <g fill="none" strokeLinecap="round">
          <path d={RULE} stroke="#ffffff" strokeWidth="1.6" transform="translate(0 0.6)" />
          <path d={RULE} stroke="#3f86bd" strokeWidth="0.7" />
          <path d={FLAKE} stroke="#ffffff" strokeWidth="1.8" transform="translate(0 0.6)" />
          <path d={FLAKE} stroke="#2f77b0" strokeWidth="0.75" />
        </g>
        <path d={TIPS} fill="#3f86bd" stroke="#ffffff" strokeWidth="0.4" />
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
