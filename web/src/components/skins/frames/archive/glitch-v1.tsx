import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./glitch-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Glitch » (id bureau), version du 2026-12-11.
// Remplace le Robot en fer-blanc (archive dans frames/archive/).
// Le perso comme un fichier video qui se corrompt : l'image est recomposee
// a partir de sa couche rouge et de sa couche cyan (alignees, elles
// redonnent l'image exacte ; decalees, elles font l'aberration
// chromatique, qui suit la souris). Lignes de balayage et bande qui roule.
// Toutes les 4,5 s, une rafale : des tranches de l'image sautent de cote,
// des blocs de compression apparaissent, le nom se dedouble en rouge et
// cyan. Le rang s'affiche en adresse hexadecimale, l'anime en source.
// Animation : a l'apparition, l'image demarre tres corrompue et se cale.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Tranches qui sautent pendant les rafales : haut et bas en % de la carte */
const SLICES = [
  [12, 19],
  [33, 37],
  [52, 61],
  [70, 74],
];

export function GlitchDefs(): ReactElement {
  return (
    <>
      <filter id="gl-red" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
      </filter>
      <filter id="gl-cyan" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
      </filter>
    </>
  );
}

export function Glitch({ card }: P) {
  const n = card.rank && card.rank > 0 ? card.rank : 5000;
  const hex = `0x${n.toString(16).toUpperCase().padStart(4, "0")}`;
  return (
    <div className="sk sk-gl">
      <div className="gl-rgb">
        <Win x={0} y={0} w={220} h={307} className="gl-r">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Win x={0} y={0} w={220} h={307} className="gl-c">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      {SLICES.map(([a, b], i) => (
        <Win
          key={i}
          x={0}
          y={0}
          w={220}
          h={307}
          className={`gl-slice gl-s${i + 1}`}
          style={{ clipPath: `inset(${a}% 0 ${100 - b}% 0)` }}
        >
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      ))}
      <i className="gl-blocks" />
      <i className="gl-scan" />
      <div className="gl-addr">
        <b>{rankTxt(card.rank)}</b>
        <span>{hex}</span>
      </div>
      <div className="gl-title">
        <div className="gl-anime fr-line">SRC: {card.anime || "—"}</div>
        <div className="gl-name fr-line" data-text={card.name} style={{ fontSize: fit(card.name, 1.9, 11, 1.05) }}>
          {card.name}
        </div>
      </div>
    </div>
  );
}
