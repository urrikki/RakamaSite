import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect, starPts } from "./kit";
import "./medaille.css";

// ─────────────────────────────────────────────────────────────
// Fete « 14 juillet » : une medaille commemorative dans son ecrin.
// Ecrin de velours bleu nuit, ruban tricolore plisse en cimier, medaillon
// de bronze dore a branches de chene et de laurier, anneau d'email bleu
// seme d'etoiles, banderole tricolore pour le nom.
// Animation : le ruban ondule, l'eclat passe sur le bronze, les etoiles
// s'allument.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 56, 152, 182, 68);

/** Branche de feuilles le long d'un arc (cote gauche ; on la retourne pour la droite) */
const BRANCH = Array.from({ length: 9 }, (_, i) => {
  const t = i / 8;
  const a = Math.PI * (0.58 + t * 0.78);
  return { x: 110 + 94 * Math.cos(a), y: 147 + 108 * Math.sin(a), r: (a * 180) / Math.PI - 90, oak: i % 2 === 0 };
});
const LAUREL = "M0 0 C3 -3 9 -3 12 0 C9 3 3 3 0 0 Z";
const OAKLEAF = "M0 0 C2 -3 4 -1 5 -3 C7 -4 8 -1 9 -2 C11 -2 12 0 12 0 C12 0 11 2 9 2 C8 1 7 4 5 3 C4 1 2 3 0 0 Z";

export function MedailleDefs(): ReactElement {
  return (
    <>
      <radialGradient id="md-velvet" cx="50%" cy="40%" r="75%">
        <Stops s={[[0, "#1a2a6a"], [0.6, "#0e1640"], [1, "#060a20"]]} />
      </radialGradient>
      <Mat id="md-bronze" s={[[0, "#5a3a08"], [0.18, "#c89a3a"], [0.3, "#fff0b0"], [0.46, "#b08428"], [0.64, "#f0d070"], [0.82, "#7a5410"], [1, "#d8aa44"]]} />
      <linearGradient id="md-enamel" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#4a7aff"], [0.5, "#1a3abf"], [1, "#0a1a6a"]]} />
      </linearGradient>
      <linearGradient id="md-tricolor" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#1f3fbf"], [0.333, "#1f3fbf"], [0.333, "#f4f1ea"], [0.666, "#f4f1ea"], [0.666, "#e1262d"], [1, "#e1262d"]]} />
      </linearGradient>
      <clipPath id="md-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="md-case" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#md-velvet)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.2" />
        {/* Ecrin : bord satine */}
        <path d={rrect(5, 5, 210, 297, 10)} fill="none" stroke="#3a4a8a" strokeWidth="1" />
        {/* Medaillon : anneau d'email puis bronze */}
        <path d={`${rrect(20, 42, 180, 210, 82)} ${WIN}`} fillRule="evenodd" fill="url(#md-bronze)" />
        <path d={`${rrect(27, 49, 166, 196, 76)} ${WIN}`} fillRule="evenodd" fill="url(#md-enamel)" />
        <path d={rrect(20, 42, 180, 210, 82)} fill="none" stroke="#3a2600" strokeWidth="0.8" />
        <InnerShadow d={WIN} clip="md-clip" />
        <path d={WIN} fill="none" stroke="url(#md-bronze)" strokeWidth="2.4" />
        {/* Branches de chene et de laurier */}
        {BRANCH.map((b, i) => (
          <g key={i}>
            <path d={b.oak ? OAKLEAF : LAUREL} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`} fill="url(#md-bronze)" stroke="#3a2600" strokeWidth="0.4" />
            <path d={b.oak ? OAKLEAF : LAUREL} transform={`translate(${220 - b.x} ${b.y}) rotate(${180 - b.r}) scale(1 -1)`} fill="url(#md-bronze)" stroke="#3a2600" strokeWidth="0.4" />
          </g>
        ))}
        {/* Belere : anneau qui retient le medaillon */}
        <rect x="100" y="32" width="20" height="14" rx="4" fill="url(#md-bronze)" stroke="#3a2600" strokeWidth="0.6" />
        {/* Banderole */}
        <path d="M10 262 H34 L28 272 L34 282 H10 Z M210 262 H186 L192 272 L186 282 H210 Z" fill="#a8141a" />
        <path d="M26 256 H194 V290 H26 Z" fill="url(#md-tricolor)" stroke="#3a2600" strokeWidth="0.6" />
        <path d="M40 260 H180 V286 H40 Z" fill="#0e1640" stroke="url(#md-bronze)" strokeWidth="1.2" />
      </symbol>
    </>
  );
}

export function Medaille({ card, day }: P) {
  return (
    <div className="sk sk-medaille" style={{ "--fr-mask": MD_MASK } as CSSProperties}>
      <Win x={34} y={56} w={152} h={182} r={68} className="md-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="md-frame">
        <use href="#md-case" />
      </Layer>
      <i className="md-shine" />
      <Layer className="md-live">
        {/* Ruban plisse */}
        <g className="md-ribbon">
          <path d="M80 2 H140 L136 34 H84 Z" fill="url(#md-tricolor)" stroke="#3a2600" strokeWidth="0.6" />
          <path d="M84 12 H136 M84 23 H136" stroke="#000" strokeWidth="0.4" opacity="0.25" />
        </g>
        {/* Etoiles de l'anneau d'email */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          return <polygon key={i} className="md-star" style={{ "--i": i } as CSSProperties} points={starPts(110 + 79 * Math.cos(a), 147 + 94 * Math.sin(a), 5, 3, 1.2)} fill="#fff3c0" />;
        })}
      </Layer>
      <div className="md-name fr-line" style={{ fontSize: fit(card.name, 1.05, 13) }}>
        {card.name}
      </div>
      <div className="md-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · promotion {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const MD_MASK = frameMask(WIN);
