import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect } from "./kit";
import "./tempete.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tempete » (id synthwave) : le pont d'un trois-mats dans
// l'orage. Bordage de chene goudronne, cordage tressé autour de l'image,
// hublots de laiton aux coins, ciel d'orage, vagues qui deferlent.
// Animation : eclairs, pluie oblique, houle qui roule sous la plaque.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(30, 44, 160, 180, 4);

const RAIN = (() => {
  const r = rng(9);
  return Array.from({ length: 34 }, () => ({ x: r() * 240, y: r() * 300, l: 6 + r() * 8, d: r() * 1.2 }));
})();

/** Vague a crete enroulee, repetee horizontalement */
const WAVE = (() => {
  let d = "M-40 262";
  for (let x = -40; x < 260; x += 30) d += ` C${x + 8} 246 ${x + 22} 244 ${x + 26} 252 C${x + 22} 250 ${x + 18} 254 ${x + 22} 258 Q${x + 26} 262 ${x + 30} 262`;
  return `${d} V307 H-40 Z`;
})();

export function TempeteDefs(): ReactElement {
  return (
    <>
      <linearGradient id="tp-storm" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#1a2028"], [0.4, "#2e3a44"], [0.75, "#1e2a30"], [1, "#0c1418"]]} />
      </linearGradient>
      <Mat id="tp-oak" s={[[0, "#2a180a"], [0.2, "#5a3a1e"], [0.36, "#7a5230"], [0.52, "#4a2e16"], [0.7, "#6a4626"], [0.88, "#2e1a0a"], [1, "#5a3a1e"]]} />
      <Mat id="tp-brass" s={[[0, "#5a3e0a"], [0.18, "#d8aa44"], [0.3, "#fff0b8"], [0.46, "#b8862a"], [0.64, "#f0cc6a"], [0.82, "#7a5410"], [1, "#d8aa44"]]} />
      <linearGradient id="tp-sea" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a6a7a"], [0.3, "#1a4252"], [1, "#061c26"]]} />
      </linearGradient>
      <clipPath id="tp-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="tp-deck" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#tp-storm)" />
        {/* Nuages d'orage en haut */}
        {[[20, 14, 30], [70, 8, 36], [130, 12, 34], [190, 10, 30]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.45} fill="#3a4650" opacity="0.8" />
        ))}
        {/* Bordage : planches sur les cotes */}
        {[6, 194].map((x) => (
          <g key={x}>
            <rect x={x} y="36" width="20" height="196" fill="url(#tp-oak)" stroke="#120a04" strokeWidth="0.6" />
            {[80, 140, 200].map((y) => (
              <line key={y} x1={x} y1={y} x2={x + 20} y2={y} stroke="#120a04" strokeWidth="0.8" />
            ))}
            {[60, 110, 170, 220].map((y) => (
              <circle key={y} cx={x + 10} cy={y} r="1.2" fill="url(#tp-brass)" />
            ))}
          </g>
        ))}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.16" />
        {/* Cordage torsade autour de l'image */}
        <InnerShadow d={WIN} clip="tp-clip" />
        <path d={rrect(26, 40, 168, 188, 7)} fill="none" stroke="#b8925a" strokeWidth="5" />
        <path d={rrect(26, 40, 168, 188, 7)} fill="none" stroke="#5a3e1e" strokeWidth="5" strokeDasharray="2.4 2.4" opacity="0.8" />
        <path d={WIN} fill="none" stroke="#120a04" strokeWidth="1" />
        {/* Hublots de laiton aux coins */}
        {[[26, 40], [194, 40], [26, 228], [194, 228]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="9" fill="url(#tp-brass)" stroke="#3a2600" strokeWidth="0.6" />
            <circle cx={x} cy={y} r="5.6" fill="url(#tp-sea)" stroke="#3a2600" strokeWidth="0.5" />
            <path d={`M${x - 3} ${y - 2} A4 4 0 0 1 ${x + 1} ${y - 4}`} stroke="#fff" strokeWidth="0.8" fill="none" opacity="0.6" />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <circle key={k} cx={x + 7.4 * Math.cos((k * Math.PI) / 3)} cy={y + 7.4 * Math.sin((k * Math.PI) / 3)} r="0.7" fill="#3a2600" />
            ))}
          </g>
        ))}
        {/* Plaque de laiton du nom */}
        <path d={rrect(34, 238, 152, 30, 3)} fill="url(#tp-brass)" stroke="#3a2600" strokeWidth="0.8" />
        <path d={rrect(37, 241, 146, 24, 2)} fill="none" stroke="#3a2600" strokeWidth="0.4" />
        {[[38, 244], [182, 244], [38, 262], [182, 262]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1" fill="#3a2600" />
        ))}
      </symbol>
    </>
  );
}

export function Tempete({ card, day }: P) {
  return (
    <div className="sk sk-tempete" style={{ "--fr-mask": TP_MASK } as CSSProperties}>
      <Win x={30} y={44} w={160} h={180} r={4} className="tp-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="tp-frame">
        <use href="#tp-deck" />
      </Layer>
      <Layer className="tp-sea">
        <path className="tp-wave tp-wave-back" d={WAVE} fill="#1a4252" opacity="0.8" transform="translate(0 10)" />
        <path className="tp-wave" d={WAVE} fill="url(#tp-sea)" transform="translate(0 20)" />
      </Layer>
      <Layer className="tp-rain">
        {RAIN.map((d, i) => (
          <line key={i} className="tp-drop" style={{ "--d": `${d.d}s` } as CSSProperties} x1={d.x} y1={d.y} x2={d.x - d.l * 0.4} y2={d.y + d.l} stroke="#bcd4e0" strokeWidth="0.5" opacity="0.6" />
        ))}
      </Layer>
      <Layer className="tp-live">
        <path className="tp-bolt" d="M52 0 L44 16 L52 16 L40 36 L58 12 L50 12 L58 0 Z" fill="#fffbe0" />
        <path className="tp-bolt tp-bolt2" d="M170 0 L164 12 L170 12 L160 30 L176 10 L169 10 L176 0 Z" fill="#fffbe0" />
      </Layer>
      <i className="tp-flash" />
      <div className="tp-name fr-line" style={{ fontSize: fit(card.name, 1.15, 14) }}>
        {card.name}
      </div>
      <div className="tp-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · quart {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const TP_MASK = frameMask(WIN);
