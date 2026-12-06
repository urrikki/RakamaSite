import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./samourai.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Samourai » (id manga) : une armure o-yoroi.
// Rangees de lamelles laquees (kozane) lacees de soie, cimier dore en
// cornes (kuwagata), plaque frontale au mon, glands de soie.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(26, 52, 168, 178, 6);

/** Lamelles : rangees horizontales de petites plaques sur les cotes et le bas */
const KOZANE = (() => {
  const out: { x: number; y: number; w: number; h: number }[] = [];
  for (let y = 52; y < 236; y += 12) {
    for (const [x0, x1] of [[4, 24], [196, 216]]) {
      for (let x = x0; x < x1; x += 5) out.push({ x, y, w: 5, h: 11 });
    }
  }
  for (let y = 238; y < 300; y += 12) for (let x = 4; x < 216; x += 5) out.push({ x, y, w: 5, h: 11 });
  return out;
})();

/** Lacage en zigzag (odoshi) le long des rangees laterales */
const LACING = (() => {
  let d = "";
  for (let y = 54; y < 232; y += 12) {
    d += `M6 ${y} L14 ${y + 6} L22 ${y} M198 ${y} L206 ${y + 6} L214 ${y} `;
  }
  return d;
})();

export function SamouraiDefs(): ReactElement {
  return (
    <>
      <Mat id="sa-lacquer" s={[[0, "#2a0806"], [0.2, "#6a1610"], [0.32, "#a8301e"], [0.48, "#4a0e0a"], [0.66, "#7e2014"], [0.84, "#2e0806"], [1, "#5a120c"]]} />
      <Mat id="sa-black" s={[[0, "#060506"], [0.24, "#221c1e"], [0.36, "#3a3032"], [0.52, "#0c0a0b"], [0.72, "#1e1819"], [1, "#0a0809"]]} />
      <Mat id="sa-gold" s={[[0, "#5a3a08"], [0.18, "#d8a43a"], [0.3, "#fff0b8"], [0.46, "#b07a20"], [0.64, "#f0cd70"], [0.82, "#7a5210"], [1, "#e0b860"]]} />
      <linearGradient id="sa-silk" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#1a3a8a"], [0.5, "#3a6ad6"], [1, "#14306e"]]} />
      </linearGradient>
      <radialGradient id="sa-plate" cx="35%" cy="25%" r="80%">
        <Stops s={[[0, "#fff"], [0.15, "#ffffff00"], [1, "#00000055"]]} />
      </radialGradient>
      <clipPath id="sa-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="sa-armor" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#sa-black)" />
        {/* Lamelles laquees, chacune avec son reflet */}
        {KOZANE.map((k, i) => (
          <g key={i}>
            <rect x={k.x} y={k.y} width={k.w - 0.6} height={k.h} rx="1.6" fill="url(#sa-lacquer)" stroke="#1a0402" strokeWidth="0.35" />
            <rect x={k.x} y={k.y} width={k.w - 0.6} height={k.h} rx="1.6" fill="url(#sa-plate)" />
          </g>
        ))}
        <path d={LACING} fill="none" stroke="url(#sa-silk)" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Bord superieur en cuir noir laque, cimier dore */}
        <path d="M0 0 H220 V48 H0 Z" fill="url(#sa-black)" />
        <path d="M0 47 H220" stroke="url(#sa-gold)" strokeWidth="1.8" />
        <path d="M110 44 C90 40 70 26 64 4 C76 18 92 26 104 30 Z" fill="url(#sa-gold)" stroke="#3a2204" strokeWidth="0.7" />
        <path d="M110 44 C130 40 150 26 156 4 C144 18 128 26 116 30 Z" fill="url(#sa-gold)" stroke="#3a2204" strokeWidth="0.7" />
        <circle cx="110" cy="34" r="9" fill="url(#sa-black)" stroke="url(#sa-gold)" strokeWidth="1.6" />
        {/* Cadre laque de la fenetre */}
        <InnerShadow d={WIN} clip="sa-clip" />
        <path d={WIN} fill="none" stroke="url(#sa-gold)" strokeWidth="2.2" />
        <path d={rrect(22, 48, 176, 186, 8)} fill="none" stroke="#000" strokeWidth="1.2" />
        {/* Plaque frontale noire au mon dore */}
        <path d={rrect(24, 240, 172, 30, 4)} fill="#000" opacity="0.5" transform="translate(0 1.4)" />
        <path d={rrect(24, 240, 172, 30, 4)} fill="url(#sa-black)" stroke="url(#sa-gold)" strokeWidth="1.4" />
        <path d="M28 242.4 H192" stroke="#fff" strokeWidth="0.5" opacity="0.25" />
        <circle cx="38" cy="255" r="8" fill="none" stroke="url(#sa-gold)" strokeWidth="1.2" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={38 + 4 * Math.cos(((a - 90) * Math.PI) / 180)} cy={255 + 4 * Math.sin(((a - 90) * Math.PI) / 180)} r="2.4" fill="url(#sa-gold)" />
        ))}
      </symbol>
    </>
  );
}

export function Samourai({ card, day }: P) {
  return (
    <div className="sk sk-samourai" style={{ "--fr-mask": SA_MASK } as CSSProperties}>
      <Win x={26} y={52} w={168} h={178} r={6} className="sa-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="sa-frame">
        <use href="#sa-armor" />
      </Layer>
      {/* Laçage qui se serre a l'apparition, glands de soie qui se balancent */}
      <Layer className="sa-live">
        <path className="sa-lace" pathLength={1} d={LACING} fill="none" stroke="#9fc0ff" strokeWidth="0.7" />
        {[16, 204].map((x, i) => (
          <g key={i} className="sa-tassel" style={{ "--i": i } as CSSProperties}>
            <line x1={x} y1="232" x2={x} y2="246" stroke="url(#sa-silk)" strokeWidth="1.6" />
            <path d={`M${x - 3} 246 H${x + 3} L${x + 4} 262 H${x - 4} Z`} fill="url(#sa-silk)" stroke="#0a1a4a" strokeWidth="0.4" />
          </g>
        ))}
      </Layer>
      <i className="sa-glint" />
      <div className="sa-rank fr-line">{rankTxt(card.rank)}</div>
      <div className="sa-name fr-line" style={{ fontSize: fit(card.name, 1.3, 14) }}>
        {card.name}
      </div>
      <div className="sa-meta fr-line">
        {card.anime} · jour {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const SA_MASK = frameMask(WIN);
