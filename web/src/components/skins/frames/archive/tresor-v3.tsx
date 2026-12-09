import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./tresor-v3.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tresor des rois » (id epiphanie), version 3 du 2026-12-07.
// Mise en page a part : armoiries. L'image dans un ecu (bouclier) borde
// d'or, une grande couronne posee dessus, des lambrequins rouges et or
// qui s'enroulent sur les cotes, le nom sur une banderole cramoisie
// sous la pointe de l'ecu. Fond de velours bleu roi seme de lys.
// Le jour se lit aux perles allumees des sept fleurons de la couronne.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SHIELD = "M32 58 H188 V146 C188 198 152 226 110 238 C68 226 32 198 32 146 Z";
const CROWN = "M46 52 L46 22 L56 36 L67 14 L77 34 L88 10 L99 32 L110 6 L121 32 L132 10 L143 34 L153 14 L164 36 L174 22 L174 52 Z";
const TIPS: [number, number][] = [[46, 22], [67, 14], [88, 10], [110, 6], [132, 10], [153, 14], [174, 22]];
const BAND_GEMS: [number, string][] = [[62, "#c8102e"], [86, "#1a8a4a"], [110, "#2a4ad8"], [134, "#1a8a4a"], [158, "#c8102e"]];
const RIBBON = "M14 250 L34 244 Q110 262 186 244 L206 250 L198 262 L206 274 L186 272 Q110 290 34 272 L14 274 L22 262 Z";
const FLEUR =
  "M0 -6 C2.4 -3.4 2.4 -0.6 0 1.4 C-2.4 -0.6 -2.4 -3.4 0 -6 Z M-1 1.4 C-3 -1 -6 -1 -5.4 1.6 C-4.6 3 -3 2 -2 1.6 Z M1 1.4 C3 -1 6 -1 5.4 1.6 C4.6 3 3 2 2 1.6 Z M-3 2.6 H3 V3.6 H-3 Z M-0.8 3.6 H0.8 L0 6 Z";
/** Lambrequin : volute qui descend le long de l'ecu (cote gauche, miroir a droite) */
const MANTLE =
  "M46 48 C20 52 8 72 14 96 C18 112 30 110 30 100 C30 90 20 92 22 84 C26 70 36 74 32 88 C40 76 38 64 46 60 Z M14 104 C4 128 6 158 18 178 C26 190 36 184 32 172 C28 162 20 168 18 158 C16 140 28 136 30 150 C34 132 26 118 14 104 Z M20 188 C14 206 20 224 34 234 C42 238 46 230 40 224 C34 218 30 224 28 216 C26 206 34 204 38 212 C38 198 30 192 20 188 Z";

export function TresorDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ze-velvet" cx="50%" cy="45%" r="75%">
        <Stops s={[[0, "#1f3a9a"], [0.6, "#10205e"], [1, "#050b26"]]} />
      </radialGradient>
      <linearGradient id="ze-gold" x1="0" y1="0" x2="0.4" y2="1">
        <Stops s={[[0, "#fff4c2"], [0.25, "#f0c75a"], [0.5, "#9a6614"], [0.72, "#f7d77c"], [1, "#7a4a0c"]]} />
      </linearGradient>
      <linearGradient id="ze-red" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#d8263a"], [0.5, "#9a0e1e"], [1, "#5a0410"]]} />
      </linearGradient>
      <pattern id="ze-lys" width="22" height="24" patternUnits="userSpaceOnUse">
        <path d={FLEUR} transform="translate(11 12) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(0 0) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(22 0) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(0 24) scale(0.9)" fill="#f0c75a" />
        <path d={FLEUR} transform="translate(22 24) scale(0.9)" fill="#f0c75a" />
      </pattern>
      <clipPath id="ze-clip">
        <path d={SHIELD} />
      </clipPath>
      <symbol id="ze-arms" viewBox="0 0 220 307">
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-velvet)" />
        <path d={`${FULL} ${SHIELD}`} fillRule="evenodd" fill="url(#ze-lys)" opacity="0.13" />
        {/* Lambrequins */}
        {[false, true].map((flip) => (
          <g key={String(flip)} transform={flip ? "translate(220 0) scale(-1 1)" : undefined}>
            <path d={MANTLE} fill="url(#ze-red)" stroke="url(#ze-gold)" strokeWidth="1.3" strokeLinejoin="round" />
          </g>
        ))}
        {/* Ombre interieure de l'ecu */}
        <g clipPath="url(#ze-clip)" fill="none" stroke="#000">
          <path d={SHIELD} strokeWidth="12" opacity="0.2" />
          <path d={SHIELD} strokeWidth="4" opacity="0.3" />
        </g>
        {/* Bordure d'or de l'ecu, double */}
        <path d={SHIELD} fill="none" stroke="#2a1804" strokeWidth="7" />
        <path d={SHIELD} fill="none" stroke="url(#ze-gold)" strokeWidth="5" />
        <path d={SHIELD} fill="none" stroke="#fff4c2" strokeWidth="0.6" opacity="0.7" />
        {/* Couronne */}
        <path d={CROWN} fill="#000" opacity="0.4" transform="translate(1.5 3)" />
        <path d={CROWN} fill="url(#ze-gold)" stroke="#4a2a06" strokeWidth="0.8" strokeLinejoin="round" />
        <rect x="44" y="44" width="132" height="14" rx="2" fill="url(#ze-gold)" stroke="#4a2a06" strokeWidth="0.8" />
        <path d="M46 47 H174 M46 55 H174" stroke="#4a2a06" strokeWidth="0.4" opacity="0.6" />
        {BAND_GEMS.map(([x, c]) => (
          <g key={x}>
            <ellipse cx={x} cy="51" rx="4.4" ry="3.4" fill={c} stroke="#4a2a06" strokeWidth="0.6" />
            <ellipse cx={x - 1.2} cy="50" rx="1.4" ry="0.9" fill="#fff" opacity="0.7" />
          </g>
        ))}
        {/* Banderole du nom */}
        <path d={RIBBON} fill="#000" opacity="0.4" transform="translate(1.5 3)" />
        <path d={RIBBON} fill="url(#ze-red)" stroke="url(#ze-gold)" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M34 244 L40 256 M186 244 L180 256 M34 272 L40 262 M186 272 L180 262" stroke="#3a0208" strokeWidth="0.8" opacity="0.6" />
      </symbol>
    </>
  );
}

export function Tresor({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ze">
      <Win x={32} y={58} w={156} h={180} className="ze-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#ze-arms" />
      </Layer>
      <Layer className="ze-live">
        {/* Perles des fleurons : les d premieres brillent */}
        {TIPS.map(([x, y], i) => (
          <g key={i} className={i < d ? "ze-pearl on" : "ze-pearl"} style={{ "--i": i } as CSSProperties}>
            <circle cx={x} cy={y} r="3.6" fill={i < d ? "#fffbe8" : "#5a4a3a"} stroke="#4a2a06" strokeWidth="0.6" />
            {i < d && <circle cx={x - 1} cy={y - 1} r="1.1" fill="#fff" />}
          </g>
        ))}
        {BAND_GEMS.map(([x], i) => (
          <path key={x} className="ze-glint" style={{ "--i": i } as CSSProperties} transform={`translate(${x + 2} 49)`} d="M0 -5 Q0.5 -0.5 5 0 Q0.5 0.5 0 5 Q-0.5 0.5 -5 0 Q-0.5 -0.5 0 -5 Z" fill="#fff" />
        ))}
      </Layer>
      <div className="ze-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="ze-anime fr-line">{card.anime || "—"}</div>
      <div className="ze-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
