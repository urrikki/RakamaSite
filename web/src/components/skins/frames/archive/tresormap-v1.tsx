import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./tresormap-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Carte au tresor » (id timbre), version du 2026-12-08.
// Un vieux parchemin aux bords brules (les braises rougeoient encore) :
// le portrait colle de travers, une rose des vents dont l'aiguille hesite,
// un petit bateau qui tangue sur la mer dessinee, le nom sur une banderole.
// Le jour : le chemin en pointilles rouges avance vers la croix, atteinte
// au 7e jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Bord brule : contour irregulier a l'interieur de la carte */
const BURN = (() => {
  const r = rng(4242);
  const pts: string[] = [];
  const m = 7;
  const j = () => (r() - 0.5) * 7;
  for (let x = m; x <= 220 - m; x += 10) pts.push(`${(x + j() / 2).toFixed(1)},${(m + j()).toFixed(1)}`);
  for (let y = m + 10; y <= 307 - m; y += 10) pts.push(`${(220 - m + j()).toFixed(1)},${(y + j() / 2).toFixed(1)}`);
  for (let x = 220 - m - 10; x >= m; x -= 10) pts.push(`${(x + j() / 2).toFixed(1)},${(307 - m + j()).toFixed(1)}`);
  for (let y = 307 - m - 10; y > m; y -= 10) pts.push(`${(m + j()).toFixed(1)},${(y + j() / 2).toFixed(1)}`);
  return `M${pts.join(" L")} Z`;
})();

/** Chemin vers le tresor, echantillonne en points reguliers */
const ROUTE: [number, number][] = [
  [20, 296],
  [48, 284],
  [78, 297],
  [108, 285],
  [136, 296],
  [164, 283],
  [190, 291],
];
const DOTS = (() => {
  const seg = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const n = 28;
  return Array.from({ length: n }, (_, k) => {
    let t = (k / (n - 1)) * total;
    let i = 0;
    while (i < seg.length - 1 && t > seg[i]) t -= seg[i++];
    const f = Math.min(1, t / seg[i]);
    return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * f, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * f];
  });
})();
const X = { x: 200, y: 289 };
const COMPASS = { x: 190, y: 40 };

export function TresorMapDefs(): ReactElement {
  return (
    <>
      <radialGradient id="kr-parch" cx="50%" cy="45%" r="70%">
        <Stops s={[[0, "#f4e2b4"], [0.7, "#e2c486"], [1, "#b88a48"]]} />
      </radialGradient>
      <filter id="kr-rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="5" />
        <feDisplacementMap in="SourceGraphic" scale="5" />
      </filter>
      <symbol id="kr-map" viewBox="0 0 220 307">
        <path d={FULL} fill="#1a0c04" />
        <path d={BURN} fill="url(#kr-parch)" filter="url(#kr-rough)" />
        {/* Quadrillage de navigation */}
        <g stroke="#8a6436" strokeWidth="0.3" opacity="0.5">
          {[60, 120, 180, 240].map((y) => (
            <path key={y} d={`M10 ${y} H210`} strokeDasharray="2 3" />
          ))}
          {[55, 110, 165].map((x) => (
            <path key={x} d={`M${x} 10 V297`} strokeDasharray="2 3" />
          ))}
        </g>
        {/* Mer dessinee entre le portrait et la banderole */}
        <g fill="none" stroke="#5a7a8a" strokeWidth="0.7" strokeLinecap="round">
          {[
            [24, 208],
            [62, 216],
            [104, 206],
            [140, 218],
            [30, 226],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} q3 -3 6 0 q3 3 6 0 q3 -3 6 0`} />
          ))}
        </g>
        {/* Rose des vents */}
        <g transform={`translate(${COMPASS.x} ${COMPASS.y})`}>
          <circle r="19" fill="#f4e2b4" stroke="#5a3a1a" strokeWidth="0.8" />
          <circle r="15" fill="none" stroke="#5a3a1a" strokeWidth="0.4" />
          <path d="M0 -18 L3 -3 L18 0 L3 3 L0 18 L-3 3 L-18 0 L-3 -3 Z" fill="#5a3a1a" opacity="0.85" />
          <path d="M0 -18 L3 -3 L0 0 Z M18 0 L3 3 L0 0 Z M0 18 L-3 3 L0 0 Z M-18 0 L-3 -3 L0 0 Z" fill="#f4e2b4" />
        </g>
        {/* Banderole du nom */}
        <path d="M6 236 L22 236 L18 245 L22 254 L6 254 L12 245 Z" fill="#a8341c" />
        <path d="M214 236 L198 236 L202 245 L198 254 L214 254 L208 245 Z" fill="#a8341c" />
        <path d="M18 232 Q110 226 202 232 V258 Q110 252 18 258 Z" fill="#c8482a" stroke="#5a1a0a" strokeWidth="0.7" />
        <path d="M22 236 Q110 230 198 236" fill="none" stroke="#f4d0a0" strokeWidth="0.4" opacity="0.7" />
        <path d="M22 254 Q110 248 198 254" fill="none" stroke="#f4d0a0" strokeWidth="0.4" opacity="0.7" />
        {/* Croix */}
        <path d={`M${X.x - 6} ${X.y - 6} L${X.x + 6} ${X.y + 6} M${X.x + 6} ${X.y - 6} L${X.x - 6} ${X.y + 6}`} stroke="#b4140c" strokeWidth="2.6" strokeLinecap="round" />
      </symbol>
    </>
  );
}

export function TresorMap({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const reached = Math.round((d / 7) * DOTS.length);
  return (
    <div className="sk sk-kr">
      <Layer>
        <use href="#kr-map" />
      </Layer>
      <Win x={24} y={26} w={148} h={168} className="kr-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="kr-live">
        {/* Braises sur le bord brule */}
        <path className="kr-ember" d={BURN} fill="none" stroke="#ff7a20" strokeWidth="1.4" filter="url(#kr-rough)" />
        {/* Aiguille de la boussole */}
        <g className="kr-needle">
          <path d={`M${COMPASS.x} ${COMPASS.y - 13} L${COMPASS.x + 2.2} ${COMPASS.y} L${COMPASS.x} ${COMPASS.y + 13} L${COMPASS.x - 2.2} ${COMPASS.y} Z`} fill="#b4140c" />
          <circle cx={COMPASS.x} cy={COMPASS.y} r="1.6" fill="#2a1a0a" />
        </g>
        {/* Petit bateau */}
        <g className="kr-boat">
          <path d="M150 214 H172 L167 221 H155 Z" fill="#5a3a1a" />
          <path d="M161 213 V196 L172 210 Z" fill="#f8ecd0" stroke="#5a3a1a" strokeWidth="0.5" />
          <path d="M160 213 V200 L152 211 Z" fill="#f8ecd0" stroke="#5a3a1a" strokeWidth="0.5" />
        </g>
        {/* Chemin du jour */}
        {DOTS.map(([x, y], i) => (
          <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={i < reached ? 1.5 : 0.9} fill={i < reached ? "#b4140c" : "#8a6436"} opacity={i < reached ? 1 : 0.6} />
        ))}
        {d === 7 && <circle className="kr-found" cx={X.x} cy={X.y} r="10" fill="none" stroke="#ffd040" strokeWidth="1.2" />}
      </Layer>
      <div className="kr-rank">{rankTxt(card.rank)}</div>
      <div className="kr-name fr-line" style={{ fontSize: fit(card.name, 1.3, 15, 0.8) }}>
        {card.name}
      </div>
      <div className="kr-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
