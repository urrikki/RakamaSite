import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rrect } from "../kit";
import "./grimoire-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Grimoire » (id polaroid), version du 2026-12-08.
// La couverture d'un livre de sorts : cuir brun repousse, coins de laiton
// rivetes, une sangle a fermoir qui passe sur le bord droit. L'image est
// enchassee dans le cuir, cousue tout autour ; des runes d'ambre montent
// et s'eteignent dans les marges. Le titre est dore a chaud en bas.
// Le jour = numero du chapitre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
const WIN = rrect(30, 34, 160, 192, 4);
const LABEL = rrect(30, 240, 160, 48, 6);
/** Runes (traits simples) */
const RUNES = ["M0 -6 V6 M0 -6 L4 -2", "M-3 -6 V6 M-3 0 L3 -6 M-3 0 L3 6", "M0 -6 V6 M-4 -2 L0 2 L4 -2", "M-3 6 V-6 L3 0 L-3 6", "M0 -6 V6 M-4 -6 L4 6", "M-4 -6 L0 6 L4 -6", "M0 -6 V6 M-4 -2 H4 M-4 2 H4"];
const RISE: [number, number, number][] = [[14, 0, 0], [206, 1, 1], [14, 2, 2], [206, 3, 3], [14, 4, 4], [206, 5, 5]];

export function GrimoireDefs(): ReactElement {
  return (
    <>
      <radialGradient id="kj-leather" cx="45%" cy="40%" r="80%">
        <Stops s={[[0, "#6a3a1e"], [0.6, "#4a2410"], [1, "#24100a"]]} />
      </radialGradient>
      <filter id="kj-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      <linearGradient id="kj-brass" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0b8"], [0.35, "#d8a840"], [0.7, "#8a5a14"], [1, "#e8c870"]]} />
      </linearGradient>
      <symbol id="kj-cover" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#kj-leather)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="#fff" filter="url(#kj-grain)" opacity="0.5" />
        {/* Filets repousses */}
        <path d={rrect(10, 10, 200, 287, 4)} fill="none" stroke="#2a1006" strokeWidth="1.6" />
        <path d={rrect(11, 11, 198, 285, 4)} fill="none" stroke="#8a5a30" strokeWidth="0.6" opacity="0.7" />
        <path d={rrect(16, 16, 188, 275, 3)} fill="none" stroke="#c89a50" strokeWidth="0.5" opacity="0.6" />
        {/* Couture autour de l'image */}
        <path d={rrect(24, 28, 172, 204, 7)} fill="none" stroke="#e8d0a0" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.8" />
        <path d={WIN} fill="none" stroke="#1a0804" strokeWidth="2.4" />
        <path d={WIN} fill="none" stroke="url(#kj-brass)" strokeWidth="0.8" />
        {/* Etiquette du titre, enfoncee dans le cuir */}
        <path d={LABEL} fill="#2a1208" />
        <path d={LABEL} fill="none" stroke="url(#kj-brass)" strokeWidth="1" />
        <path d={rrect(34, 244, 152, 40, 4)} fill="none" stroke="url(#kj-brass)" strokeWidth="0.4" />
        {/* Coins de laiton rivetes */}
        {[[0, 0, 0], [220, 0, 90], [220, 307, 180], [0, 307, 270]].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
            <path d="M0 0 H30 C22 6 10 14 8 22 L0 30 Z" fill="#000" opacity="0.35" transform="translate(1 1.5)" />
            <path d="M0 0 H30 C22 6 10 14 8 22 L0 30 Z" fill="url(#kj-brass)" stroke="#5a3a10" strokeWidth="0.6" />
            <circle cx="9" cy="9" r="1.8" fill="#5a3a10" />
            <circle cx="8.4" cy="8.4" r="0.7" fill="#fff6d0" />
          </g>
        ))}
        {/* Sangle et fermoir sur le bord droit */}
        <rect x="176" y="112" width="44" height="22" fill="#3a1a0c" stroke="#1a0804" strokeWidth="0.8" />
        <path d="M176 115 H220 M176 131 H220" stroke="#c89a50" strokeWidth="0.4" strokeDasharray="2 1.5" />
        <rect x="170" y="106" width="22" height="34" rx="3" fill="url(#kj-brass)" stroke="#5a3a10" strokeWidth="0.8" />
        <rect x="175" y="115" width="12" height="16" rx="2" fill="#2a1a08" />
        <circle cx="181" cy="121" r="1.6" fill="#d8a840" />
        <path d="M181 122 V127" stroke="#d8a840" strokeWidth="1.2" />
      </symbol>
    </>
  );
}

export function Grimoire({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kj">
      <Win x={30} y={34} w={160} h={192} r={4}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#kj-cover" />
      </Layer>
      <Layer className="kj-live">
        {RISE.map(([x, r, i]) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <path className="kj-rune" style={{ "--i": i } as CSSProperties} d={RUNES[r]} fill="none" stroke="#ffb84a" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        ))}
        <circle className="kj-gem" cx="181" cy="121" r="2.4" fill="#ff8a2a" />
      </Layer>
      <div className="kj-rank">N° {rankTxt(card.rank).replace("#", "")}</div>
      <div className="kj-chap">Chapitre {ROMAN[d - 1]}</div>
      <div className="kj-name fr-line" style={{ fontSize: fit(card.name, 1.3, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="kj-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
