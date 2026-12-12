import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./aurore-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Aurore » (id azulejo), version du 2026-12-08.
// Une nuit du Grand Nord : des voiles d'aurore verte et violette ondulent
// dans le ciel et passent en transparence sur l'image, des sapins noirs se
// dressent devant elle, la neige brille au sol ou le nom est ecrit. Le
// jour : la Grande Ourse se dessine dans le ciel, une etoile de plus
// chaque jour, reliee aux precedentes.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const DIPPER: [number, number][] = [
  [128, 15],
  [143, 11],
  [157, 16],
  [169, 24],
  [173, 40],
  [197, 42],
  [200, 25],
];
const STARS = (() => {
  const r = rng(2027);
  return Array.from({ length: 22 }, () => ({ x: r() * 220, y: r() * 110, s: 0.4 + r() * 0.7, dl: r() * 4 }));
})();
/** Ligne de sapins : un triangle etage par arbre */
const PINES = (() => {
  const r = rng(61);
  const out: string[] = [];
  for (let x = -6; x < 230; x += 9 + r() * 8) {
    const h = 26 + r() * 34;
    const base = 242 + r() * 6;
    const w = h * 0.34;
    out.push(`M${x.toFixed(1)} ${(base - h).toFixed(1)} L${(x + w * 0.6).toFixed(1)} ${(base - h * 0.62).toFixed(1)} L${(x + w * 0.3).toFixed(1)} ${(base - h * 0.62).toFixed(1)} L${(x + w).toFixed(1)} ${(base - h * 0.25).toFixed(1)} L${(x + w * 0.45).toFixed(1)} ${(base - h * 0.25).toFixed(1)} L${(x + w * 1.1).toFixed(1)} ${base.toFixed(1)} L${(x - w * 1.1).toFixed(1)} ${base.toFixed(1)} L${(x - w * 0.45).toFixed(1)} ${(base - h * 0.25).toFixed(1)} L${(x - w).toFixed(1)} ${(base - h * 0.25).toFixed(1)} L${(x - w * 0.3).toFixed(1)} ${(base - h * 0.62).toFixed(1)} L${(x - w * 0.6).toFixed(1)} ${(base - h * 0.62).toFixed(1)} Z`);
  }
  return out.join(" ");
})();
const VEILS = [
  { d: "M-40 30 C20 10 60 60 120 40 C170 24 210 60 260 40 V150 C210 170 170 130 120 150 C60 170 20 120 -40 140 Z", c: "jq-green" },
  { d: "M-40 70 C30 50 70 100 130 80 C180 64 220 100 260 84 V180 C220 196 180 160 130 176 C70 196 30 150 -40 170 Z", c: "jq-violet" },
];

export function AuroreDefs(): ReactElement {
  return (
    <>
      <linearGradient id="jq-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#03061a"], [0.55, "#0a1a3a"], [0.8, "#14405a"], [1, "#1a5060"]]} />
      </linearGradient>
      <linearGradient id="jq-green" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(120,255,190,0)"], [0.35, "rgba(90,255,170,0.75)"], [1, "rgba(40,200,140,0)"]]} />
      </linearGradient>
      <linearGradient id="jq-violet" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(190,110,255,0)"], [0.4, "rgba(170,90,255,0.55)"], [1, "rgba(120,60,220,0)"]]} />
      </linearGradient>
      <linearGradient id="jq-snow" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#e8f4ff"], [1, "#a8c4e0"]]} />
      </linearGradient>
      <filter id="jq-soft" x="-10%" y="-20%" width="120%" height="140%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </>
  );
}

function Veils({ cls }: { cls: string }) {
  return (
    <g className={cls} filter="url(#jq-soft)">
      {VEILS.map((v, i) => (
        <path key={i} className={`jq-veil v${i}`} d={v.d} fill={`url(#${v.c})`} />
      ))}
    </g>
  );
}

export function Aurore({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jq">
      <Layer>
        <rect width="220" height="307" fill="url(#jq-sky)" />
      </Layer>
      <Layer className="jq-live">
        {STARS.map((s, i) => (
          <circle key={i} className="jq-star" style={{ "--dl": `${s.dl.toFixed(2)}s` } as CSSProperties} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.s.toFixed(2)} fill="#fff" />
        ))}
        <Veils cls="" />
      </Layer>
      <Win x={30} y={54} w={160} h={176} r={8} className="jq-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="jq-live jq-screen">
        <Veils cls="jq-over" />
      </Layer>
      <Layer className="jq-live">
        {/* Grande Ourse */}
        <path d={`M${DIPPER.slice(0, d).map((p) => p.join(" ")).join(" L")}${d === 7 ? ` L${DIPPER[3].join(" ")}` : ""}`} fill="none" stroke="#bfe8ff" strokeWidth="0.5" opacity="0.7" />
        {DIPPER.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i < d ? 1.8 : 0.9} fill={i < d ? "#ffffff" : "#5a6a8a"} className={i < d ? "jq-dip on" : "jq-dip"} />
        ))}
        {/* Sapins et neige */}
        <path d={PINES} fill="#030814" />
        <path d="M0 244 Q60 234 120 242 T220 238 V307 H0 Z" fill="url(#jq-snow)" />
        <path d="M0 244 Q60 234 120 242 T220 238" fill="none" stroke="#fff" strokeWidth="0.8" />
        {[[30, 262], [80, 290], [150, 258], [196, 286], [120, 300]].map(([x, y], i) => (
          <circle key={i} className="jq-glint" style={{ "--dl": `${i * 0.7}s` } as CSSProperties} cx={x} cy={y} r="0.9" fill="#fff" />
        ))}
      </Layer>
      <div className="jq-rank">{rankTxt(card.rank)}</div>
      <div className="jq-name fr-line" style={{ fontSize: fit(card.name, 1.35, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="jq-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
