import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./thermique-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Camera thermique » (id thermique), version du 2026-12-11.
// Remplace le Volcan (archive dans frames/archive/).
// Le perso vu par une camera infrarouge : un filtre remplace la luminance
// par une palette de chaleur (noir, violet, rouge, orange, jaune, blanc),
// image un peu molle comme un capteur thermique, grain du capteur.
// Interface de la camera : coins de visee, enregistrement, point de
// mesure, echelle des temperatures a droite ; en bas, la cible (le nom),
// le sujet (l'anime) et l'identifiant (le rang).
// Animation : le balayage du capteur descend en boucle ; toutes les 12 s
// la camera bascule sur la palette arc-en-ciel puis revient au fer.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
/** Grain du capteur, rendu une fois */
const NOISE = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='5'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.45'/></filter><rect width='120' height='120' filter='url(#n)'/></svg>`,
);

/** Palette « fer » et palette arc-en-ciel, en tables par canal */
const IRON = { r: "0 0.1 0.36 0.62 0.86 0.98 1 1 1", g: "0 0.02 0.04 0.08 0.24 0.5 0.74 0.92 1", b: "0.02 0.3 0.52 0.5 0.22 0.06 0.08 0.4 0.92" };
const RAINBOW = { r: "0 0.06 0 0.05 0.5 1 1 1 1", g: "0 0.06 0.4 0.8 0.95 0.9 0.5 0.12 0.9", b: "0.05 0.6 0.95 0.6 0.15 0.05 0.04 0.1 0.9" };

function Palette({ id, t }: { id: string; t: typeof IRON }) {
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
      <feGaussianBlur stdDeviation="0.9" />
      <feComponentTransfer>
        <feFuncR type="gamma" amplitude="1" exponent="1.8" offset="0" />
        <feFuncG type="gamma" amplitude="1" exponent="1.8" offset="0" />
        <feFuncB type="gamma" amplitude="1" exponent="1.8" offset="0" />
      </feComponentTransfer>
      <feComponentTransfer>
        <feFuncR type="table" tableValues={t.r} />
        <feFuncG type="table" tableValues={t.g} />
        <feFuncB type="table" tableValues={t.b} />
      </feComponentTransfer>
    </filter>
  );
}

const CORNERS = "M8 22 V8 H22 M198 8 H212 V22 M212 285 V299 H198 M22 299 H8 V285";

export function ThermiqueDefs(): ReactElement {
  return (
    <>
      <Palette id="th-iron" t={IRON} />
      <Palette id="th-rainbow" t={RAINBOW} />
      <linearGradient id="th-scale-iron" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#000005"], [0.15, "#1a054d"], [0.32, "#5c0a85"], [0.5, "#9e1480"], [0.64, "#dc3d38"], [0.78, "#fa8010"], [0.9, "#ffd040"], [1, "#ffffeb"]]} />
      </linearGradient>
      <symbol id="th-hud" viewBox="0 0 220 307">
        <path d={CORNERS} fill="none" stroke="#000" strokeWidth="3" opacity="0.45" />
        <path d={CORNERS} fill="none" stroke="#f4f8ff" strokeWidth="1.3" />
        {/* Echelle des temperatures */}
        <rect x="203.5" y="58" width="6" height="170" fill="url(#th-scale-iron)" stroke="#f4f8ff" strokeWidth="0.6" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M201 ${58 + i * 21.25} H203.5`} stroke="#f4f8ff" strokeWidth="0.6" />
        ))}
        {/* Batterie */}
        <rect x="186" y="11" width="12" height="6" rx="1" fill="none" stroke="#f4f8ff" strokeWidth="0.7" />
        <rect x="198" y="12.8" width="1.4" height="2.4" fill="#f4f8ff" />
        <rect x="187.4" y="12.4" width="7" height="3.2" fill="#f4f8ff" />
        {/* Point de mesure */}
        <g transform="translate(156 96)">
          <path d="M-7 0 H-2.4 M2.4 0 H7 M0 -7 V-2.4 M0 2.4 V7" stroke="#000" strokeWidth="2" opacity="0.4" />
          <path d="M-7 0 H-2.4 M2.4 0 H7 M0 -7 V-2.4 M0 2.4 V7" stroke="#f4f8ff" strokeWidth="0.9" />
        </g>
      </symbol>
    </>
  );
}

export function Thermique({ card, seed }: P) {
  const s = Math.abs(seed || 3);
  const spot = `${35 + (s % 3)},${s % 10} °C`;
  return (
    <div className="sk sk-th" style={{ "--th-noise": NOISE } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="th-view">
        <img className="th-a" src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <img className="th-b" src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="th-noise" />
      <i className="th-scan" />
      <Layer className="th-hud">
        <use href="#th-hud" />
      </Layer>
      <div className="th-rec">
        <i /> REC
      </div>
      <div className="th-mode">
        <span className="th-m-iron">FER</span>
        <span className="th-m-rain">ARC-EN-CIEL</span>
      </div>
      <div className="th-spot">Sp1 {spot}</div>
      <div className="th-t th-tmax">40,0</div>
      <div className="th-t th-tmin">18,0</div>
      <div className="th-target">
        <div className="th-name fr-line" style={{ fontSize: fit(card.name, 1.9, 12, 1) }}>
          {card.name}
        </div>
        <div className="th-meta fr-line">
          <span>{card.anime || "—"}</span>
          <b>ID {rankTxt(card.rank)}</b>
        </div>
      </div>
    </div>
  );
}
