import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./venise.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Carnaval de Venise » (id billet) : un ecrin de bal masque.
// Damas bordeaux et or, bande d'arlequin, masque dore a plumes en cimier,
// rubans, perles, cartouche en losanges pour le nom.
// Animation : les plumes ondulent, des paillettes brillent sur le masque,
// les rubans flottent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(32, 58, 156, 168, 6);

/** Fleuron de damas (motif repete) */
const DAMASK = "M10 0 C14 6 18 8 20 10 C18 12 14 14 10 20 C6 14 2 12 0 10 C2 8 6 6 10 0 Z M10 5 C12 8 13 9 15 10 C13 11 12 12 10 15 C8 12 7 11 5 10 C7 9 8 8 10 5 Z";

export function VeniseDefs(): ReactElement {
  return (
    <>
      <pattern id="cv-damask" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="#5a0e1e" />
        <path d={DAMASK} fill="#7a1a2e" fillRule="evenodd" />
      </pattern>
      <pattern id="cv-harlequin" width="12" height="16" patternUnits="userSpaceOnUse">
        <rect width="12" height="16" fill="#1a1a2a" />
        <path d="M6 0 L12 8 L6 16 L0 8 Z" fill="#b0141a" />
        <path d="M0 0 L6 0 L0 8 Z M12 0 L6 0 L12 8 Z M0 16 L6 16 L0 8 Z M12 16 L6 16 L12 8 Z" fill="#e8c063" />
      </pattern>
      <Mat id="cv-gold" s={[[0, "#6b4300"], [0.18, "#e0a92e"], [0.3, "#fff3c0"], [0.46, "#c8912b"], [0.64, "#ffe9a0"], [0.82, "#8a5a10"], [1, "#e8c063"]]} />
      <linearGradient id="cv-feather" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#3a0a4a"], [0.5, "#8a2a9a"], [1, "#e8a0ff"]]} />
      </linearGradient>
      <linearGradient id="cv-feather2" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#0a3a3a"], [0.5, "#1a8a8a"], [1, "#a0ffe8"]]} />
      </linearGradient>
      <radialGradient id="cv-pearl" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ffffff"], [0.6, "#ece4dc"], [1, "#9a8e8e"]]} />
      </radialGradient>
      <clipPath id="cv-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="cv-case" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#cv-damask)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.16" />
        {/* Bandes d'arlequin sur les cotes */}
        <rect x="8" y="54" width="14" height="176" fill="url(#cv-harlequin)" stroke="url(#cv-gold)" strokeWidth="1.2" />
        <rect x="198" y="54" width="14" height="176" fill="url(#cv-harlequin)" stroke="url(#cv-gold)" strokeWidth="1.2" />
        {/* Cadre dore et rang de perles */}
        <InnerShadow d={WIN} clip="cv-clip" />
        <path d={rrect(27, 53, 166, 178, 9)} fill="none" stroke="url(#cv-gold)" strokeWidth="5" />
        <path d={rrect(27, 53, 166, 178, 9)} fill="none" stroke="#3a2600" strokeWidth="0.5" />
        {Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={34 + i * 5.2} cy="234" r="1.8" fill="url(#cv-pearl)" />
        ))}
        <path d={WIN} fill="none" stroke="#3a2600" strokeWidth="0.8" />
        {/* Cartouche en losange */}
        <path d="M110 238 L198 266 L110 294 L22 266 Z" fill="url(#cv-gold)" stroke="#3a2600" strokeWidth="0.8" />
        <path d="M110 243 L184 266 L110 289 L36 266 Z" fill="#1a1a2a" stroke="#3a2600" strokeWidth="0.6" />
      </symbol>
    </>
  );
}

export function Venise({ card, day }: P) {
  return (
    <div className="sk sk-venise" style={{ "--fr-mask": CV_MASK } as CSSProperties}>
      <Win x={32} y={58} w={156} h={168} r={6} className="cv-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="cv-frame">
        <use href="#cv-case" />
      </Layer>
      <Layer className="cv-live">
        {/* Plumes (derriere le masque) */}
        {[-34, -18, 0, 18, 34].map((r, i) => (
          <g key={i} className="cv-plume" style={{ "--i": i, transformOrigin: "50% 13%" } as CSSProperties}>
            <path d={`M110 40 C104 28 106 10 110 0 C114 10 116 28 110 40 Z`} transform={`rotate(${r} 110 40)`} fill={i % 2 ? "url(#cv-feather2)" : "url(#cv-feather)"} stroke="#1a0a1a" strokeWidth="0.4" />
          </g>
        ))}
        {/* Masque colombine */}
        <path d="M70 34 C74 26 90 24 104 30 C108 32 112 32 116 30 C130 24 146 26 150 34 C152 44 144 52 132 52 C122 52 116 46 110 42 C104 46 98 52 88 52 C76 52 68 44 70 34 Z M80 38 C84 34 92 34 98 38 C94 42 86 43 80 38 Z M122 38 C128 34 136 34 140 38 C134 43 126 42 122 38 Z" fill="url(#cv-gold)" fillRule="evenodd" stroke="#3a2600" strokeWidth="0.6" />
        <path d="M74 44 C70 50 66 52 62 50 M146 44 C150 50 154 52 158 50" fill="none" stroke="#b0141a" strokeWidth="1.2" />
        {[[90, 30], [130, 30], [110, 36], [78, 46], [142, 46]].map(([x, y], i) => (
          <path key={i} className="cv-glint" style={{ "--i": i } as CSSProperties} d={`M${x} ${y - 3} L${x + 0.8} ${y} L${x} ${y + 3} L${x - 0.8} ${y} Z M${x - 3} ${y} L${x} ${y - 0.8} L${x + 3} ${y} L${x} ${y + 0.8} Z`} fill="#fff" />
        ))}
        {/* Rubans */}
        <path className="cv-ribbon" d="M62 50 C50 60 56 72 44 84 C38 90 40 96 34 100" fill="none" stroke="#b0141a" strokeWidth="2.4" strokeLinecap="round" />
        <path className="cv-ribbon cv-ribbon2" d="M158 50 C170 60 164 72 176 84 C182 90 180 96 186 100" fill="none" stroke="#1a8a8a" strokeWidth="2.4" strokeLinecap="round" />
      </Layer>
      <div className="cv-name fr-line" style={{ fontSize: fit(card.name, 1.15, 12) }}>
        {card.name}
      </div>
      <div className="cv-meta fr-line">
        {rankTxt(card.rank)} · bal {day}
      </div>
      <div className="cv-anime fr-line">{card.anime}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const CV_MASK = frameMask(WIN);
