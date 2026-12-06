import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, fit, frameMask, rankTxt } from "./kit";
import "./lutherie.css";

// ─────────────────────────────────────────────────────────────
// Fete « Fete de la musique » : l'etabli d'un luthier, un violon ouvert.
// Erable ondé verni, filet d'incrustation noir-blanc-noir, ouies en f,
// volute et chevilles en cimier, chevalet et quatre cordes en bas,
// cordier d'ebene pour le nom.
// Animation : les cordes vibrent, des notes s'echappent des ouies.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Fenetre : contour de la table du violon (epaules, taille, fesses) */
const WIN = "M110 38 C142 38 182 40 186 64 C190 86 170 98 170 118 C170 138 194 148 194 182 C194 216 160 230 110 230 C60 230 26 216 26 182 C26 148 50 138 50 118 C50 98 30 86 34 64 C38 40 78 38 110 38 Z";

/** Ouie en f (centree en 0,0, hauteur 40) */
const FHOLE = "M-3 -18 C-8 -18 -8 -12 -3 -12 C1 -6 -2 6 2 12 C7 12 7 18 2 18 M-4 -1 H2";

const NOTES = [
  { x: 28, d: 0 },
  { x: 188, d: 1.1 },
  { x: 32, d: 2.2 },
  { x: 184, d: 3.3 },
];

export function LutherieDefs(): ReactElement {
  return (
    <>
      {/* Erable onde : bandes claires et sombres en biais */}
      <pattern id="lu-flame" width="8" height="220" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <rect width="8" height="220" fill="#b8641e" />
        <rect width="4" height="220" fill="#d8862e" />
      </pattern>
      <radialGradient id="lu-varnish" cx="45%" cy="35%" r="80%">
        <Stops s={[[0, "#ffd08a80"], [0.5, "#8a3a0a30"], [1, "#2a0e0290"]]} />
      </radialGradient>
      <Mat id="lu-ebony" s={[[0, "#0a0806"], [0.3, "#2a2420"], [0.5, "#120e0a"], [0.7, "#2e2822"], [1, "#0a0806"]]} />
      <linearGradient id="lu-gut" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#c8c0b0"], [0.5, "#fffaf0"], [1, "#a8a090"]]} />
      </linearGradient>
      <clipPath id="lu-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="lu-violin" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#lu-flame)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#lu-varnish)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.2" />
        {/* Filet d'incrustation autour de la table */}
        <InnerShadow d={WIN} clip="lu-clip" />
        <path d={WIN} fill="none" stroke="#1a0a04" strokeWidth="5" />
        <path d={WIN} fill="none" stroke="#f2e2c0" strokeWidth="1.6" />
        <path d={WIN} fill="none" stroke="#1a0a04" strokeWidth="0.5" />
        {/* Ouies en f de part et d'autre */}
        <path d={FHOLE} transform="translate(30 122) scale(1.1)" fill="none" stroke="#1a0a04" strokeWidth="2.4" strokeLinecap="round" />
        <path d={FHOLE} transform="translate(190 122) scale(-1.1 1.1)" fill="none" stroke="#1a0a04" strokeWidth="2.4" strokeLinecap="round" />
        {/* Volute et chevilles */}
        <path d="M110 4 C124 4 128 16 120 22 C114 26 106 22 108 16 C110 12 116 14 114 18" fill="none" stroke="url(#lu-ebony)" strokeWidth="3" strokeLinecap="round" />
        <path d="M104 22 H116 V36 H104 Z" fill="url(#lu-ebony)" />
        {[[94, 26], [126, 26], [92, 34], [128, 34]].map(([x, y], i) => (
          <g key={i}>
            <line x1={x < 110 ? 104 : 116} y1={y} x2={x} y2={y} stroke="url(#lu-ebony)" strokeWidth="2" />
            <ellipse cx={x + (x < 110 ? -4 : 4)} cy={y} rx="5" ry="3" fill="url(#lu-ebony)" />
            <circle cx={x + (x < 110 ? -4 : 4)} cy={y} r="1" fill="#f2e2c0" />
          </g>
        ))}
        {/* Chevalet et cordier d'ebene */}
        <path d="M80 238 C84 232 136 232 140 238 L136 244 H126 C122 240 98 240 94 244 H84 Z" fill="#e8d0a0" stroke="#5a3a1a" strokeWidth="0.6" />
        <path d="M72 262 C72 254 148 254 148 262 L156 296 C150 302 70 302 64 296 Z" fill="url(#lu-ebony)" stroke="#000" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Lutherie({ card, day }: P) {
  return (
    <div className="sk sk-lutherie" style={{ "--fr-mask": LU_MASK } as CSSProperties}>
      <div className="fr-win lu-win" style={{ left: "11.8%", top: "12.4%", width: "76.4%", height: "62.5%" }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
      <Layer className="lu-frame">
        <use href="#lu-violin" />
      </Layer>
      <Layer className="lu-live">
        {/* Quatre cordes du chevalet au cordier */}
        {[96, 105, 115, 124].map((x, i) => (
          <line key={x} className="lu-string" style={{ "--i": i } as CSSProperties} x1={x} y1="236" x2={x + (x - 110) * 0.1} y2="258" stroke="url(#lu-gut)" strokeWidth={1.3 - i * 0.2} />
        ))}
        {NOTES.map((n, i) => (
          <g key={i} className="lu-note" style={{ "--d": `${n.d}s` } as CSSProperties}>
            <path d={`M${n.x} 112 V100 L${n.x + 6} 98 V110`} fill="none" stroke="#1a0a04" strokeWidth="1" />
            <ellipse cx={n.x - 1.6} cy="112" rx="2.2" ry="1.6" fill="#1a0a04" />
            <ellipse cx={n.x + 4.4} cy="110" rx="2.2" ry="1.6" fill="#1a0a04" />
          </g>
        ))}
      </Layer>
      <div className="lu-name fr-line" style={{ fontSize: fit(card.name, 1.1, 13) }}>
        {card.name}
      </div>
      <div className="lu-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · opus {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const LU_MASK = frameMask(WIN);
