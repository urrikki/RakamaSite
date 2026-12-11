import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./medaille-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete du 14 juillet, version du 2026-12-08.
// Le bal du 14 juillet sur les toits de Paris : une guirlande de
// guinguette pend en travers du haut, une echarpe tricolore barre le coin,
// la silhouette de la tour Eiffel et des toits en bas, des feux bleu blanc
// rouge qui eclatent derriere. Le rang dans une cocarde, le jour au bas.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Guirlande : chainette entre deux points, ampoules le long */
const GARLAND = "M-4 24 Q55 58 110 34 Q165 58 224 24";
const BULBS = Array.from({ length: 11 }, (_, i) => {
  const t = i / 10;
  // Deux arcs de Bezier quadratiques, echantillonnes
  const seg = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const [x0, y0, cx, cy, x1, y1] = t < 0.5 ? [-4, 24, 55, 58, 110, 34] : [110, 34, 165, 58, 224, 24];
  const x = (1 - seg) ** 2 * x0 + 2 * (1 - seg) * seg * cx + seg ** 2 * x1;
  const y = (1 - seg) ** 2 * y0 + 2 * (1 - seg) * seg * cy + seg ** 2 * y1;
  return [x, y + 3] as [number, number];
});
const BULB_COLORS = ["#ff4a4a", "#fff3c4", "#4a7aff"];
const SKYLINE =
  "M0 307 V262 H10 V254 H18 V262 H28 V250 L34 244 L40 250 V262 H50 V256 H62 V266 H70 V258 H80 V266 H92 V254 H102 V262 " +
  "H112 V250 L118 244 L124 250 V262 H136 V256 H146 V266 H158 L166 266 L171 232 L173 200 L174 182 H175 L175 168 L178 150 L181 168 L181 182 H182 L183 200 L185 232 L190 266 " +
  "H196 V256 H204 V264 H212 V258 H220 V307 Z";
const FW: [number, number, string, number][] = [
  [60, 120, "#4a7aff", 0],
  [170, 96, "#ff4a4a", 1],
  [150, 170, "#ffffff", 2],
];
const RAYS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  return `M${(Math.cos(a) * 5).toFixed(1)} ${(Math.sin(a) * 5).toFixed(1)} L${(Math.cos(a) * 20).toFixed(1)} ${(Math.sin(a) * 20).toFixed(1)}`;
}).join(" ");

export function MedailleDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kg-dusk" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(10,16,60,0.55)"], [0.4, "rgba(10,16,60,0.1)"], [0.75, "rgba(10,16,60,0.25)"], [1, "rgba(6,8,30,0.85)"]]} />
      </linearGradient>
      <symbol id="kg-paris" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#kg-dusk)" />
        {/* Echarpe tricolore en travers du coin haut gauche */}
        <g transform="rotate(-45 0 0)">
          <rect x="-60" y="44" width="160" height="10" fill="#1f3fbf" />
          <rect x="-60" y="54" width="160" height="10" fill="#f4f2ee" />
          <rect x="-60" y="64" width="160" height="10" fill="#d42a2a" />
          <path d="M-60 44 H100 M-60 74 H100" stroke="#c8a040" strokeWidth="1" />
        </g>
        {/* Toits et tour Eiffel */}
        <path d={SKYLINE} fill="#05081e" />
        <path d="M171 232 H185 M173 200 H183 M174 182 H182" stroke="#1a2050" strokeWidth="1.2" />
        <path d="M166 266 Q178 244 190 266" fill="#0a1030" />
      </symbol>
    </>
  );
}

export function Medaille({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-kg">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        {FW.map(([x, y, c, i]) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className="kg-fw" style={{ "--i": i } as CSSProperties}>
              <path d={RAYS} stroke={c} strokeWidth="1.4" strokeLinecap="round" />
            </g>
          </g>
        ))}
        <use href="#kg-paris" />
      </Layer>
      <Layer className="kg-live">
        <path d={GARLAND} fill="none" stroke="#2a2a2a" strokeWidth="0.9" />
        {BULBS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <path d="M0 -4 V-1" stroke="#2a2a2a" strokeWidth="1" />
            <circle className="kg-bulb" style={{ "--i": i } as CSSProperties} r="3.2" fill={BULB_COLORS[i % 3]} />
          </g>
        ))}
        {/* La tour scintille, comme a chaque heure */}
        <path className="kg-sparkle" d="M166 266 L171 232 L173 200 L174 182 L175 168 L178 150 L181 168 L182 182 L183 200 L185 232 L190 266 M171 232 H185 M173 200 H183" fill="none" stroke="#ffe08a" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="0.1 3.2" />
        <circle cx="178" cy="149" r="1.6" fill="#fff6d0" />
        {/* Cocarde */}
        <g transform="translate(190 76)">
          <circle r="22" fill="#d42a2a" />
          <circle r="15" fill="#f4f2ee" />
          <circle r="9.5" fill="#1f3fbf" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d="M0 -22 V-17" stroke="#a81e1e" strokeWidth="0.6" transform={`rotate(${i * 15})`} />
          ))}
        </g>
      </Layer>
      <div className="kg-rank">{rankTxt(card.rank)}</div>
      <div className="kg-name fr-line" style={{ fontSize: fit(card.name, 1.35, 13, 0.85) }}>
        {card.name}
      </div>
      <div className="kg-anime fr-line">{card.anime || "—"}</div>
      <div className="kg-day">
        {d} <small>/ 7</small>
      </div>
      <i className="fr-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}
