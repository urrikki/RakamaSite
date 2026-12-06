import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect } from "./kit";
import "./tresormap.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Carte au tresor » (id timbre) : un parchemin de pirate.
// Bord brule, cadre de corde a noeuds, rose des vents dont l'aiguille
// cherche le nord, chemin en pointilles qui se trace jusqu'au X,
// sceau de cire du rang.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(30, 40, 160, 174, 3);

/** Bord brule irregulier du parchemin (fixe) */
const BURN = (() => {
  const r = rng(29);
  const pts: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const j = (r() - 0.5) * 5;
      const x = x0 + (x1 - x0) * t + (y1 === y0 ? 0 : j);
      const y = y0 + (y1 - y0) * t + (x1 === x0 ? 0 : j);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
  };
  edge(6, 6, 214, 6, 26);
  edge(214, 6, 214, 301, 34);
  edge(214, 301, 6, 301, 26);
  edge(6, 301, 6, 6, 34);
  return "M" + pts.join(" L").replace(/,/g, " ") + " Z";
})();

/** Corde : torsades le long d'un rectangle */
function Rope({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill="none" stroke="#5a3a1a" strokeWidth="4.6" />
      <rect x={x} y={y} width={w} height={h} rx="3" fill="none" stroke="url(#tm-rope)" strokeWidth="3.4" strokeDasharray="3 2" />
      {[
        [x, y],
        [x + w, y],
        [x, y + h],
        [x + w, y + h],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="5" fill="url(#tm-rope)" stroke="#3a2410" strokeWidth="0.8" />
          <path d={`M${cx - 3} ${cy - 2} Q${cx} ${cy + 2} ${cx + 3} ${cy - 2}`} fill="none" stroke="#3a2410" strokeWidth="0.7" />
        </g>
      ))}
    </g>
  );
}

export function TresorMapDefs(): ReactElement {
  return (
    <>
      <radialGradient id="tm-parch" cx="50%" cy="45%" r="70%">
        <Stops s={[[0, "#f4e4bc"], [0.6, "#e2c88e"], [0.88, "#b88c4e"], [1, "#6a4420"]]} />
      </radialGradient>
      <linearGradient id="tm-rope" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#8a6a3a"], [0.5, "#d8b47a"], [1, "#7a5a2e"]]} />
      </linearGradient>
      <radialGradient id="tm-wax" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#e85a4a"], [0.6, "#a8160e"], [1, "#5a0604"]]} />
      </radialGradient>
      <Mat id="tm-brass" s={[[0, "#5a3a10"], [0.2, "#c9963a"], [0.34, "#fbe3a0"], [0.5, "#a8762a"], [0.7, "#e6c070"], [1, "#7a5418"]]} />
      <clipPath id="tm-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="tm-map" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="#2a1a0c" />
        <path d={`${BURN} ${WIN}`} fillRule="evenodd" fill="url(#tm-parch)" />
        <path d={`${BURN} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.22" />
        <path d={BURN} fill="none" stroke="#3a1e08" strokeWidth="2.2" opacity="0.8" />
        {/* Taches et lignes de latitude */}
        <ellipse cx="190" cy="250" rx="16" ry="10" fill="#8a5a2a" opacity="0.18" />
        <ellipse cx="24" cy="230" rx="10" ry="14" fill="#8a5a2a" opacity="0.15" />
        <path d="M12 120 H208 M12 180 H208 M80 10 V300 M150 10 V300" stroke="#6a4420" strokeWidth="0.4" opacity="0.35" strokeDasharray="2 3" />
        {/* Rose des vents (coin haut gauche) */}
        <g transform="translate(24 24)">
          <circle r="15" fill="none" stroke="#3a2410" strokeWidth="0.8" />
          <circle r="11" fill="none" stroke="#3a2410" strokeWidth="0.5" />
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M0 -15 L3 -3 L0 0 L-3 -3 Z" fill={a === 0 ? "#a8160e" : "#3a2410"} transform={`rotate(${a})`} />
          ))}
          {[45, 135, 225, 315].map((a) => (
            <path key={a} d="M0 -10 L2 -2 L0 0 L-2 -2 Z" fill="#6a4420" transform={`rotate(${a})`} />
          ))}
        </g>
        {/* Image collee, entouree de corde */}
        <InnerShadow d={WIN} clip="tm-clip" />
        <Rope x={30} y={40} w={160} h={174} />
        {/* Bandeau du nom en parchemin enroule */}
        <path d="M32 232 H188 Q196 232 196 246 Q196 260 188 260 H32 Q24 260 24 246 Q24 232 32 232 Z" fill="#f0dcae" stroke="#6a4420" strokeWidth="1.2" />
        <ellipse cx="26" cy="246" rx="5" ry="14" fill="#d8b47a" stroke="#6a4420" strokeWidth="0.8" />
        <ellipse cx="194" cy="246" rx="5" ry="14" fill="#d8b47a" stroke="#6a4420" strokeWidth="0.8" />
        {/* Sceau de cire */}
        <circle cx="186" cy="282" r="13" fill="url(#tm-wax)" stroke="#5a0604" strokeWidth="0.8" />
        <circle cx="186" cy="282" r="9.4" fill="none" stroke="#f4b0a0" strokeWidth="0.5" opacity="0.6" />
      </symbol>
    </>
  );
}

/** Chemin vers le tresor, dans la marge de droite et du bas (hors visage) */
const PATH = "M205 40 C214 70 196 96 206 120 C214 150 198 170 204 196 C210 222 190 226 176 230";

export function TresorMap({ card, day }: P) {
  return (
    <div className="sk sk-map" style={{ "--fr-mask": TM_MASK } as CSSProperties}>
      <Win x={30} y={40} w={160} h={174} r={3} className="tm-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="tm-frame">
        <use href="#tm-map" />
      </Layer>
      <Layer className="tm-live">
        <path className="tm-path" pathLength={1} d={PATH} fill="none" stroke="#a8160e" strokeWidth="1.4" strokeLinecap="round" />
        <g className="tm-x">
          <path d="M168 222 L180 234 M180 222 L168 234" stroke="#a8160e" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <path className="tm-needle" d="M24 9 L26.6 24 L24 26 L21.4 24 Z" fill="#a8160e" />
      </Layer>
      <div className="tm-name fr-line" style={{ fontSize: fit(card.name, 1.3, 15) }}>
        {card.name}
      </div>
      <div className="tm-meta fr-line">
        {card.anime} · jour {day}
      </div>
      <div className="tm-rank fr-line">{rankTxt(card.rank)}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const TM_MASK = frameMask(WIN);
