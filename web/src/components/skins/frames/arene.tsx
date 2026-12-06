import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt } from "./kit";
import "./arene.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Arene » (id versus) : la porte d'une arene antique.
// Arc de pierre appareillee a cle de voute, braseros qui brulent,
// bannieres pourpres, sable de la piste, bouclier de bronze du nom.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M34 226 V118 A76 76 0 0 1 186 118 V226 Z";

/** Claveaux de l'arc (voussoirs) */
const VOUSSOIRS = Array.from({ length: 13 }, (_, i) => {
  const a0 = Math.PI + (i / 13) * Math.PI;
  const a1 = Math.PI + ((i + 1) / 13) * Math.PI;
  const p = (r: number, a: number) => `${(110 + r * Math.cos(a)).toFixed(1)} ${(118 + r * Math.sin(a)).toFixed(1)}`;
  return `M${p(76, a0)} L${p(98, a0)} A98 98 0 0 1 ${p(98, a1)} L${p(76, a1)} A76 76 0 0 0 ${p(76, a0)} Z`;
});

/** Assises de pierre des piedroits */
const BLOCKS = (() => {
  const out: string[] = [];
  for (let y = 118; y < 228; y += 14) {
    const off = ((y - 118) / 14) % 2 ? 6 : 0;
    out.push(`M12 ${y} H34 M186 ${y} H208 M${22 + off} ${y} V${y + 14} M${196 - off} ${y} V${y + 14}`);
  }
  return out.join(" ");
})();

function Banner({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 1} y="18" width="2" height="6" fill="#2a1a0a" />
      <path d={`M${x - 10} 22 H${x + 10} V86 L${x} 78 L${x - 10} 86 Z`} fill="url(#ar2-purple)" stroke="#2a0a1a" strokeWidth="0.7" />
      <path d={`M${x - 10} 24 H${x + 10}`} stroke="url(#ar2-bronze)" strokeWidth="2" />
      <circle cx={x} cy="46" r="6" fill="none" stroke="url(#ar2-bronze)" strokeWidth="1.4" />
      <path d={`M${x - 3.6} 46 L${x} 41 L${x + 3.6} 46 L${x} 51 Z`} fill="url(#ar2-bronze)" />
    </g>
  );
}

export function AreneDefs(): ReactElement {
  return (
    <>
      <Mat id="ar2-stone" s={[[0, "#6a5a48"], [0.2, "#a8957a"], [0.34, "#d6c4a4"], [0.5, "#8a7860"], [0.68, "#bca88a"], [0.86, "#5a4a3a"], [1, "#9a876c"]]} />
      <Mat id="ar2-bronze" s={[[0, "#4a2a10"], [0.2, "#b0703a"], [0.32, "#f0c08a"], [0.48, "#8a5428"], [0.66, "#d09858"], [0.84, "#5a3418"], [1, "#c08850"]]} />
      <linearGradient id="ar2-purple" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#7a1a4a"], [0.5, "#5a0e34"], [1, "#2a0418"]]} />
      </linearGradient>
      <linearGradient id="ar2-sand" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#e8c890"], [0.5, "#c8a066"], [1, "#8a6a3e"]]} />
      </linearGradient>
      <linearGradient id="ar2-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a2a4a"], [1, "#8a5a4a"]]} />
      </linearGradient>
      <clipPath id="ar2-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="ar2-gate" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#ar2-sky)" />
        {/* Mur de pierre appareillee */}
        <path d={`M0 30 H220 V236 H0 Z ${WIN}`} fillRule="evenodd" fill="url(#ar2-stone)" />
        <path d={`M0 30 H220 V236 H0 Z ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.25" />
        <path d={BLOCKS} stroke="#3a2e22" strokeWidth="0.9" opacity="0.7" />
        {VOUSSOIRS.map((d, i) => (
          <path key={i} d={d} fill="url(#ar2-stone)" stroke="#3a2e22" strokeWidth="0.9" />
        ))}
        <path d="M100 20 L120 20 L117 44 H103 Z" fill="url(#ar2-stone)" stroke="#3a2e22" strokeWidth="1" />
        <path d="M0 30 H220" stroke="#3a2e22" strokeWidth="1.4" />
        {/* Corniche et creneaux */}
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x={i * 20 + 2} y="14" width="14" height="16" fill="url(#ar2-stone)" stroke="#3a2e22" strokeWidth="0.8" />
        ))}
        <Banner x={20} />
        <Banner x={200} />
        <InnerShadow d={WIN} clip="ar2-clip" />
        {/* Braseros de bronze */}
        {[16, 204].map((x, i) => (
          <g key={`b${i}`}>
            <path d={`M${x - 10} 196 H${x + 10} L${x + 6} 208 H${x - 6} Z`} fill="url(#ar2-bronze)" stroke="#2a1404" strokeWidth="0.7" />
            <rect x={x - 2} y="208" width="4" height="20" fill="url(#ar2-bronze)" />
            <path d={`M${x - 6} 228 H${x + 6}`} stroke="url(#ar2-bronze)" strokeWidth="2.4" />
          </g>
        ))}
        {/* Sable de la piste et bouclier du nom */}
        <path d="M0 236 H220 V307 H0 Z" fill="url(#ar2-sand)" />
        <path d="M0 236 H220 V307 H0 Z" fill="url(#gth-grain)" opacity="0.3" />
        <path d="M0 236 H220" stroke="#5a4a3a" strokeWidth="1.4" />
        <ellipse cx="110" cy="262" rx="88" ry="20" fill="#2a1404" opacity="0.4" transform="translate(0 1.6)" />
        <ellipse cx="110" cy="262" rx="88" ry="20" fill="url(#ar2-bronze)" stroke="#2a1404" strokeWidth="1.2" />
        <ellipse cx="110" cy="262" rx="82" ry="16" fill="none" stroke="#2a1404" strokeWidth="0.6" opacity="0.7" />
      </symbol>
    </>
  );
}

export function Arene({ card, day }: P) {
  return (
    <div className="sk sk-arene" style={{ "--fr-mask": AR2_MASK } as CSSProperties}>
      <Win x={34} y={42} w={152} h={184} className="ar2-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="ar2-frame">
        <use href="#ar2-gate" />
      </Layer>
      <i className="ar2-fire l" />
      <i className="ar2-fire r" />
      <div className="ar2-name fr-line" style={{ fontSize: fit(card.name, 1.25, 15) }}>
        {card.name}
      </div>
      <div className="ar2-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · manche {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const AR2_MASK = frameMask(WIN);
