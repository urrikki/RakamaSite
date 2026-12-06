import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect, starPts } from "./kit";
import "./tresor.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tresor des rois » (id epiphanie) : un reliquaire d'orfevre.
// Or martele, fenetre en plein cintre doublee de velours pourpre,
// cabochons sertis le long du cadre, perles, couronne au sommet,
// plaque gravee pour le nom.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M20 230 V130 A90 90 0 0 1 200 130 V230 Z";
const VELVET = "M12 238 V130 A98 98 0 0 1 208 130 V238 Z";

/** Cabochons le long de l'arc et des montants (positions dans le repere) */
const STONES = (() => {
  const pts: { x: number; y: number; k: number }[] = [];
  const R = 104;
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i * Math.PI) / 6;
    pts.push({ x: 110 + R * Math.cos(a), y: 130 + R * Math.sin(a), k: i % 3 });
  }
  for (const y of [166, 202]) {
    pts.push({ x: 6, y, k: 1 }, { x: 214, y, k: 2 });
  }
  return pts.filter((p) => !(p.y < 40 && Math.abs(p.x - 110) < 2));
})();
const STONE_FILL = ["url(#tr-ruby)", "url(#tr-emerald)", "url(#tr-sapphire)"];

/** Perles entre les cabochons, sur l'arc */
const PEARLS = Array.from({ length: 24 }, (_, i) => {
  const a = Math.PI + ((i + 0.5) * Math.PI) / 24;
  return { x: 110 + 104 * Math.cos(a), y: 130 + 104 * Math.sin(a) };
});

function Crown() {
  return (
    <g>
      <path d="M84 30 L80 10 L94 20 L102 4 L110 18 L118 4 L126 20 L140 10 L136 30 Z" fill="url(#tr-gold)" stroke="#4a2e08" strokeWidth="0.8" strokeLinejoin="round" />
      <rect x="82" y="29" width="56" height="8" rx="1.6" fill="url(#tr-gold)" stroke="#4a2e08" strokeWidth="0.8" />
      <path d="M84 31 H136" stroke="#fff6d0" strokeWidth="0.6" opacity="0.8" />
      {[80, 102, 118, 140].map((x, i) => (
        <circle key={i} cx={x} cy={i === 0 || i === 3 ? 10 : 4} r="2.2" fill="#fff4dc" stroke="#4a2e08" strokeWidth="0.4" />
      ))}
      {[
        [94, "url(#tr-ruby)"],
        [110, "url(#tr-sapphire)"],
        [126, "url(#tr-emerald)"],
      ].map(([x, f], i) => (
        <g key={i}>
          <ellipse cx={x as number} cy="33" rx="3.6" ry="2.6" fill={f as string} stroke="#4a2e08" strokeWidth="0.4" />
          <circle cx={(x as number) - 1} cy="32.2" r="0.8" fill="#fff" opacity="0.85" />
        </g>
      ))}
    </g>
  );
}

export function TresorDefs(): ReactElement {
  return (
    <>
      <Mat id="tr-gold" s={[[0, "#4a2e08"], [0.12, "#a8761f"], [0.24, "#f6dc8a"], [0.28, "#fff6d6"], [0.4, "#c9952f"], [0.55, "#7a5212"], [0.7, "#e8c063"], [0.76, "#fff0bf"], [0.88, "#9c6a1a"], [1, "#4a2e08"]]} />
      <radialGradient id="tr-velvet" cx="50%" cy="40%" r="75%">
        <Stops s={[[0, "#6a2a8e"], [0.6, "#3a0f56"], [1, "#1a0428"]]} />
      </radialGradient>
      <radialGradient id="tr-ruby" cx="35%" cy="30%" r="75%">
        <Stops s={[[0, "#ffb0b8"], [0.35, "#e0103a"], [0.8, "#6a0016"], [1, "#3a000c"]]} />
      </radialGradient>
      <radialGradient id="tr-emerald" cx="35%" cy="30%" r="75%">
        <Stops s={[[0, "#b8ffd8"], [0.35, "#12a85a"], [0.8, "#064a26"], [1, "#022814"]]} />
      </radialGradient>
      <radialGradient id="tr-sapphire" cx="35%" cy="30%" r="75%">
        <Stops s={[[0, "#bfe0ff"], [0.35, "#1e5ad6"], [0.8, "#0a2470"], [1, "#04123c"]]} />
      </radialGradient>
      <radialGradient id="tr-dimple" cx="35%" cy="30%" r="70%">
        <stop offset="0" stopColor="#fff6d0" stopOpacity="0.55" />
        <stop offset="0.6" stopColor="#fff6d0" stopOpacity="0" />
        <stop offset="1" stopColor="#4a2e08" stopOpacity="0.35" />
      </radialGradient>
      {/* Or martele : petites cupules qui accrochent la lumiere */}
      <pattern id="tr-hammer" width="9" height="8" patternUnits="userSpaceOnUse">
        <circle cx="2.4" cy="2.2" r="2.3" fill="url(#tr-dimple)" />
        <circle cx="6.8" cy="6" r="2.1" fill="url(#tr-dimple)" />
      </pattern>
      <clipPath id="tr-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="tr-reliquary" viewBox="0 0 220 307">
        {/* Or martele perce, double filet du bord */}
        <path d={`${FULL} ${VELVET}`} fillRule="evenodd" fill="url(#tr-gold)" />
        <path d={`${FULL} ${VELVET}`} fillRule="evenodd" fill="url(#tr-hammer)" />
        <rect x="3" y="3" width="214" height="301" rx="8" fill="none" stroke="#4a2e08" strokeWidth="1.4" />
        <rect x="5.4" y="5.4" width="209.2" height="296.2" rx="6.4" fill="none" stroke="#fff6d0" strokeWidth="0.6" opacity="0.7" />
        {/* Velours pourpre entre l'or et l'image */}
        <path d={`${VELVET} ${WIN}`} fillRule="evenodd" fill="url(#tr-velvet)" />
        <path d={VELVET} fill="none" stroke="#4a2e08" strokeWidth="1.6" />
        <path d={VELVET} fill="none" stroke="#fff0bf" strokeWidth="0.5" opacity="0.6" transform="translate(0 0.9)" />
        {/* Filet d'or et ombre interieure de la fenetre */}
        <InnerShadow d={WIN} clip="tr-clip" />
        <path d={WIN} fill="none" stroke="url(#tr-gold)" strokeWidth="2.2" />
        {/* Perles et cabochons sertis */}
        {PEARLS.map((p, i) => (
          <g key={`p${i}`}>
            <circle cx={p.x + 0.3} cy={p.y + 0.5} r="1.6" fill="#000" opacity="0.4" />
            <circle cx={p.x} cy={p.y} r="1.6" fill="#fff8ec" />
            <circle cx={p.x - 0.5} cy={p.y - 0.5} r="0.55" fill="#fff" />
          </g>
        ))}
        {STONES.map((s, i) => (
          <g key={`s${i}`}>
            <circle cx={s.x} cy={s.y + 0.8} r="6.4" fill="#000" opacity="0.4" />
            <circle cx={s.x} cy={s.y} r="6.2" fill="url(#tr-gold)" stroke="#4a2e08" strokeWidth="0.6" />
            {Array.from({ length: 8 }, (_, k) => {
              const a = (k / 8) * Math.PI * 2;
              return <circle key={k} cx={s.x + Math.cos(a) * 5.4} cy={s.y + Math.sin(a) * 5.4} r="0.7" fill="#fff0bf" />;
            })}
            <ellipse cx={s.x} cy={s.y} rx="4.2" ry="4.6" fill={STONE_FILL[s.k]} stroke="#2a1804" strokeWidth="0.4" />
            <ellipse cx={s.x - 1.3} cy={s.y - 1.6} rx="1.4" ry="1" fill="#fff" opacity="0.85" />
          </g>
        ))}
        <Crown />
        {/* Plaque gravee du nom */}
        <path d={rrect(22, 244, 176, 28, 3)} fill="#2a1804" opacity="0.5" transform="translate(0 1.4)" />
        <path d={rrect(22, 244, 176, 28, 3)} fill="url(#tr-gold)" stroke="#4a2e08" strokeWidth="1" />
        <path d={rrect(26, 247.4, 168, 21.2, 2)} fill="none" stroke="#4a2e08" strokeWidth="0.7" opacity="0.7" />
        <path d="M27 246.4 H193" stroke="#fff6d0" strokeWidth="0.6" opacity="0.8" />
        {/* Fleurons d'angle */}
        {[
          [16, 290],
          [204, 290],
        ].map(([x, y], i) => (
          <polygon key={`f${i}`} points={starPts(x, y, 8, 7, 2.6)} fill="url(#tr-gold)" stroke="#4a2e08" strokeWidth="0.5" />
        ))}
      </symbol>
    </>
  );
}

export function Tresor({ card, day }: P) {
  return (
    <div className="sk sk-tresor" style={{ "--fr-mask": TR_MASK } as CSSProperties}>
      <Win x={20} y={40} w={180} h={190} className="tr-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="tr-frame">
        <use href="#tr-reliquary" />
      </Layer>
      <i className="tr-glint" />
      <Layer className="tr-sparks">
        {STONES.map((s, i) => (
          <polygon key={i} className="tr-spark" style={{ "--i": i } as CSSProperties} points={starPts(s.x - 1.6, s.y - 2, 4, 3.6, 0.7)} fill="#fff" />
        ))}
      </Layer>
      <div className="tr-name fr-line" style={{ fontSize: fit(card.name, 1.3, 16) }}>
        {card.name}
      </div>
      <div className="tr-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · {day === 1 ? "1re" : `${day}e`} part
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const TR_MASK = frameMask(WIN);
