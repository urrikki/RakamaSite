import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, starPts } from "./kit";
import "./arabesque.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Arabesque » (id metro) : un arc de palais andalou.
// Zellige d'etoiles a huit branches, arc outrepasse a claveaux rouges et
// blancs, frise de stuc ajoure, lanterne de cuivre suspendue.
// Animation : les rosaces tournent lentement, la lanterne se balance.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Arc outrepasse (en fer a cheval) */
const WIN = "M48 226 V140 A69 69 0 1 1 172 140 V226 Z";
const ACX = 110;
const ACY = 110;

/** Zellige : etoiles a 8 branches en quinconce */
const TILES = (() => {
  const out: [number, number][] = [];
  for (let y = 0; y <= 240; y += 20) for (let x = (y / 20) % 2 ? 10 : 0; x <= 220; x += 20) out.push([x, y]);
  return out;
})();

export function ArabesqueDefs(): ReactElement {
  return (
    <>
      <pattern id="ab-zellige" width="220" height="307" patternUnits="userSpaceOnUse">
        <rect width="220" height="307" fill="#f2ead8" />
        {TILES.map(([x, y], i) => (
          <g key={i}>
            <polygon points={starPts(x, y, 8, 8, 4.4, 0)} fill={["#1a6a7a", "#1a3a8a", "#2a7a4a"][i % 3]} />
            <polygon points={starPts(x, y, 8, 3, 1.8, Math.PI / 8)} fill="#e8b030" />
          </g>
        ))}
      </pattern>
      <Mat id="ab-copper" s={[[0, "#5a2a0a"], [0.2, "#c87a3a"], [0.34, "#ffd0a0"], [0.5, "#a85a24"], [0.7, "#e8a060"], [0.88, "#6a320e"], [1, "#c87a3a"]]} />
      <linearGradient id="ab-stucco" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffaf0"], [0.5, "#efe4cc"], [1, "#d8c8a4"]]} />
      </linearGradient>
      <radialGradient id="ab-light" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "#fff6c8"], [0.4, "#ffb04a"], [1, "#ffb04a00"]]} />
      </radialGradient>
      <clipPath id="ab-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ab-arch" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ab-zellige)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.12" />
        {/* Alfiz : cadre rectangulaire de stuc autour de l'arc */}
        <path d="M24 30 H196 V232 H24 Z M34 40 V226 H186 V40 Z" fillRule="evenodd" fill="url(#ab-stucco)" stroke="#8a6a3a" strokeWidth="0.6" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${30 + i * 12.6} 35 l3 -3 l3 3 l-3 3 Z`} fill="none" stroke="#8a6a3a" strokeWidth="0.6" />
        ))}
        {/* Claveaux rouges et blancs */}
        {Array.from({ length: 19 }, (_, i) => {
          const a0 = Math.PI * (0.76 + (i / 19) * 1.48);
          const a1 = Math.PI * (0.76 + ((i + 1) / 19) * 1.48);
          const p = (a: number, r: number) => `${(ACX + r * Math.cos(a)).toFixed(1)} ${(ACY + r * Math.sin(a)).toFixed(1)}`;
          return <path key={i} d={`M${p(a0, 69)} L${p(a0, 84)} A84 84 0 0 1 ${p(a1, 84)} L${p(a1, 69)} A69 69 0 0 0 ${p(a0, 69)} Z`} fill={i % 2 ? "#f6efe0" : "#b0281a"} stroke="#6a1a0a" strokeWidth="0.5" />;
        })}
        <InnerShadow d={WIN} clip="ab-clip" />
        <path d={WIN} fill="none" stroke="#6a1a0a" strokeWidth="1.2" />
        {/* Colonnettes */}
        {[42, 178].map((x) => (
          <g key={x}>
            <rect x={x - 4} y="140" width="8" height="86" fill="url(#ab-stucco)" stroke="#8a6a3a" strokeWidth="0.5" />
            <rect x={x - 6} y="134" width="12" height="7" rx="1" fill="url(#ab-copper)" />
          </g>
        ))}
        {/* Frise de stuc et inscription ornementale */}
        <path d="M10 240 H210 V298 H10 Z" fill="url(#ab-stucco)" stroke="#8a6a3a" strokeWidth="0.8" />
        <path d="M16 246 H204 V292 H16 Z" fill="#1a3a8a" stroke="#e8b030" strokeWidth="1" />
      </symbol>
    </>
  );
}

export function Arabesque({ card, day }: P) {
  return (
    <div className="sk sk-arabesque" style={{ "--fr-mask": AB_MASK } as CSSProperties}>
      <Win x={41} y={41} w={138} h={185} className="ab-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ab-frame">
        <use href="#ab-arch" />
      </Layer>
      <Layer className="ab-live">
        {/* Rosaces aux ecoincons */}
        {[[16, 16], [204, 16], [16, 236], [204, 236]].map(([x, y], i) => (
          <g key={i} className="ab-rose" style={{ "--i": i } as CSSProperties}>
            <polygon points={starPts(x, y, 8, 13, 7, 0)} fill="url(#ab-copper)" stroke="#5a2a0a" strokeWidth="0.6" />
            <polygon points={starPts(x, y, 8, 7, 4, Math.PI / 8)} fill="#1a6a7a" stroke="#5a2a0a" strokeWidth="0.4" />
            <circle cx={x} cy={y} r="2" fill="#e8b030" />
          </g>
        ))}
        {/* Lanterne de cuivre */}
        <g className="ab-lantern">
          <line x1="110" y1="0" x2="110" y2="12" stroke="#5a2a0a" strokeWidth="0.8" />
          <circle cx="110" cy="22" r="14" fill="url(#ab-light)" className="ab-glow" />
          <path d="M104 12 H116 L120 18 L116 30 H104 L100 18 Z" fill="url(#ab-copper)" stroke="#5a2a0a" strokeWidth="0.6" />
          <path d="M106 16 H114 L116 19 L113 27 H107 L104 19 Z" fill="#ffd890" opacity="0.9" />
          <path d="M107 30 L110 36 L113 30" fill="url(#ab-copper)" />
        </g>
      </Layer>
      <div className="ab-name fr-line" style={{ fontSize: fit(card.name, 1.2, 15) }}>
        {card.name}
      </div>
      <div className="ab-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · nuit {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const AB_MASK = frameMask(WIN);
