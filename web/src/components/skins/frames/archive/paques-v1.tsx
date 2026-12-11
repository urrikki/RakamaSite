import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./paques-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de Paques, version du 2026-12-08.
// L'image en plein cadre sous un ciel de printemps. En bas, une prairie
// dont l'herbe ondule, des paquerettes, et un gros oeuf peint couche dans
// l'herbe : le nom est ecrit sur sa bande du milieu. Autour, sept petits
// oeufs : ceux des jours passes sont peints. Deux cloches volent en haut.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EGG_PAL = ["#ff8fb8", "#8fd8ff", "#ffd56b", "#a8e88a", "#c8a0ff", "#ff9e6b", "#7ee0d0"];
/** Petits oeufs dans l'herbe : [x, y, angle] */
const SMALL: [number, number, number][] = [[14, 262, -14], [30, 286, 10], [18, 300, -4], [206, 260, 12], [190, 284, -10], [205, 299, 6], [172, 300, -6]];
const GRASS = (() => {
  const r = rng(411);
  return Array.from({ length: 70 }, (_, i) => {
    const x = i * 3.2 - 2;
    const h = 8 + r() * 12;
    const y = 236 + Math.sin(i * 0.25) * 5;
    return { x, y, h, lean: (r() - 0.5) * 8 };
  });
})();
const DAISIES: [number, number][] = [[46, 246], [64, 240], [152, 242], [170, 248], [98, 236], [128, 237]];

const zig = (cx: number, y: number, w: number, a: number) => {
  let d = `M${cx - w} ${y}`;
  for (let x = cx - w; x < cx + w; x += 6) d += ` l3 ${-a} l3 ${a}`;
  return d;
};

export function PaquesDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ke-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(255,236,250,0.45)"], [0.25, "rgba(255,236,250,0)"], [1, "rgba(255,236,250,0)"]]} />
      </linearGradient>
      <linearGradient id="ke-hill" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#7cc860"], [1, "#3e8a34"]]} />
      </linearGradient>
      <linearGradient id="ke-bell" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#8a5a14"], [0.4, "#f2c860"], [0.6, "#fff0b0"], [1, "#9a6a1c"]]} />
      </linearGradient>
      <radialGradient id="ke-egg" cx="40%" cy="30%" r="80%">
        <Stops s={[[0, "#fffdf6"], [1, "#f0e2c8"]]} />
      </radialGradient>
      <clipPath id="ke-eggclip">
        <ellipse cx="110" cy="272" rx="80" ry="29" />
      </clipPath>
      <symbol id="ke-bellshape" viewBox="-14 -14 28 30" overflow="visible">
        <path d="M-9 8 C-9 -2 -7 -10 0 -10 C7 -10 9 -2 9 8 L11 11 H-11 Z" fill="url(#ke-bell)" stroke="#6a4410" strokeWidth="0.6" />
        <circle cy="12.5" r="2.2" fill="#6a4410" />
        <path d="M-2 -10 C-8 -16 -12 -10 -4 -9 M2 -10 C8 -16 12 -10 4 -9" fill="#ff8fb8" stroke="#c8507a" strokeWidth="0.5" />
      </symbol>
      <symbol id="ke-meadow" viewBox="0 0 220 307">
        <path d="M0 0 H220 V307 H0 Z" fill="url(#ke-sky)" />
        <path d="M-4 244 Q60 226 110 238 T224 236 V310 H-4 Z" fill="url(#ke-hill)" />
        {/* Gros oeuf couche dans l'herbe */}
        <ellipse cx="112" cy="276" rx="82" ry="28" fill="#000" opacity="0.25" />
        <g clipPath="url(#ke-eggclip)">
          <rect x="20" y="240" width="180" height="70" fill="url(#ke-egg)" />
          <rect x="20" y="243" width="180" height="11" fill="#ff8fb8" />
          <path d={zig(110, 254, 90, 4)} fill="none" stroke="#c8507a" strokeWidth="1.4" />
          <rect x="20" y="290" width="180" height="12" fill="#8fd8ff" />
          <path d={zig(110, 290, 90, 4)} fill="none" stroke="#3a8ac8" strokeWidth="1.4" />
          {[40, 180].map((x) => (
            <g key={x}>
              <circle cx={x} cy="272" r="5" fill="#ffd56b" stroke="#d8a020" strokeWidth="0.8" />
              <circle cx={x} cy="272" r="2" fill="#ff8fb8" />
            </g>
          ))}
        </g>
        <ellipse cx="110" cy="272" rx="80" ry="29" fill="none" stroke="#c8a878" strokeWidth="0.8" />
        <ellipse cx="84" cy="258" rx="18" ry="4" fill="#fff" opacity="0.5" />
      </symbol>
    </>
  );
}

export function Paques({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ke">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ke-meadow" />
      </Layer>
      <Layer className="ke-live">
        {/* Herbe qui ondule devant la colline */}
        <g className="ke-grass" stroke="#4e9a3c" strokeWidth="1.3" strokeLinecap="round" fill="none">
          {GRASS.map((g, i) => (
            <path key={i} className={i % 2 ? "ke-b1" : "ke-b2"} d={`M${g.x.toFixed(1)} ${g.y.toFixed(1)} q${(g.lean / 2).toFixed(1)} ${(-g.h / 2).toFixed(1)} ${g.lean.toFixed(1)} ${(-g.h).toFixed(1)}`} />
          ))}
        </g>
        {DAISIES.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`} className="ke-daisy" style={{ "--i": i } as CSSProperties}>
            {Array.from({ length: 8 }, (_, k) => (
              <ellipse key={k} cx="0" cy="-3" rx="1.4" ry="3" fill="#fff" transform={`rotate(${k * 45})`} />
            ))}
            <circle r="1.8" fill="#ffd040" />
          </g>
        ))}
        {/* Sept petits oeufs : les jours passes sont peints */}
        {SMALL.map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} className={i < d ? "ke-egg on" : "ke-egg"}>
            <ellipse rx="7" ry="9" fill={i < d ? EGG_PAL[i] : "#f6f0e4"} stroke={i < d ? "rgba(0,0,0,0.25)" : "#c8b898"} strokeWidth="0.7" />
            {i < d && <path d="M-7 -1 l2.3 -2 l2.3 2 l2.3 -2 l2.3 2 l2.3 -2 l2.3 2" fill="none" stroke="#fff" strokeWidth="1.1" />}
            <ellipse cx="-2.4" cy="-4" rx="1.6" ry="2.4" fill="#fff" opacity="0.55" />
          </g>
        ))}
        {/* Cloches volantes */}
        <g className="ke-fly a">
          <use href="#ke-bellshape" x="-14" y="-14" width="28" height="30" transform="translate(26 34) rotate(-16)" />
        </g>
        <g className="ke-fly b">
          <use href="#ke-bellshape" x="-14" y="-14" width="28" height="30" transform="translate(196 58) rotate(14) scale(0.8)" />
        </g>
      </Layer>
      <div className="ke-rank">{rankTxt(card.rank)}</div>
      <div className="ke-name fr-line" style={{ fontSize: fit(card.name, 1.15, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ke-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
