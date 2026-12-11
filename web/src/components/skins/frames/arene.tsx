import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "./kit";
import "./arene.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Arene » (id versus), version du 2026-12-08, amelioree le
// 2026-12-11 (« le VS n'a pas de sens avec une seule image, la zone rouge
// est vide »).
// L'ecran de selection d'un jeu de combat : l'image coupee en diagonale,
// un trait de lumiere sur la coupe, des lignes de vitesse en bas. En haut,
// la barre de vie du joueur (avec le rang) et le chrono qui donne le jour.
// Sous la coupe : la grille des combattants, penchee comme la coupe, ou le
// perso est la case choisie (curseur 1P qui clignote, les autres cases
// sont des silhouettes verrouillees) ; a gauche, sa fiche (puissance,
// vitesse, technique, tirees de la graine) ; en bas, le nom et l'anime.
// A l'apparition, le portrait entre en glissant et l'ecran flashe, comme
// quand on valide son choix.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Coupe : de (0, 240) a (220, 178) */
const CUT = { y0: 240, y1: 178 };
const SLOPE = (CUT.y1 - CUT.y0) / 220;

/** Grille des combattants : 4 x 2 cases penchees comme la coupe ; la case 1 est le perso */
const SLOT = { w: 22, h: 17.5, x0: 119, y0: 216, dx: 24.4, dy: 20 };
const SLOTS = Array.from({ length: 8 }, (_, i) => {
  const c = i % 4, r = Math.floor(i / 4);
  return { x: SLOT.x0 + c * SLOT.dx, y: SLOT.y0 + c * SLOT.dx * SLOPE + r * SLOT.dy };
});
const PICK = 1;
const slotPath = (x: number, y: number, w = SLOT.w, h = SLOT.h) => `M${x + 3} ${y} H${x + w} L${x + w - 3} ${y + h} H${x} Z`;
/** Silhouette d'un combattant verrouille */
const SIL = "M11 4.2 C13.6 4.2 15 6.2 14.6 8.6 C14.4 10 13.6 11 12.8 11.6 C16.4 12.2 18.6 14.2 19.4 17.5 H2.6 C3.4 14.2 5.6 12.2 9.2 11.6 C8.4 11 7.6 10 7.4 8.6 C7 6.2 8.4 4.2 11 4.2 Z";
/** Fiche : trois barres paralleles a la coupe */
const STATS = ["PUI", "VIT", "TEC"].map((label, i) => ({ label, x: 12, y: 251 + i * 9.6 }));

export function AreneDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kq-bottom" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#7a0a1a"], [0.5, "#3a0410"], [1, "#12040a"]]} />
      </linearGradient>
      <linearGradient id="kq-hp" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff6a0"], [0.5, "#f8d020"], [1, "#c89000"]]} />
      </linearGradient>
      <linearGradient id="kq-super" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3ad0ff"], [1, "#a060ff"]]} />
      </linearGradient>
      <filter id="kq-glow" x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
      <symbol id="kq-hud" viewBox="0 0 220 307">
        <path d={`M0 ${CUT.y0} L220 ${CUT.y1} V307 H0 Z`} fill="url(#kq-bottom)" />
        {/* Barre de vie */}
        <path d="M8 8 H176 L170 22 H2 Z" fill="#1a0a10" stroke="#fff" strokeWidth="0.8" />
        <path d="M11 11 H170 L166 19 H7 Z" fill="url(#kq-hp)" />
        <path d="M140 11 H170 L166 19 H136 Z" fill="#d41e1e" />
        {/* Chrono */}
        <path d="M184 4 H216 V32 H184 Z" fill="#1a0a10" stroke="#fff" strokeWidth="0.8" />
        {/* Grille des combattants */}
        {SLOTS.map((s, i) => (
          <g key={i}>
            <path d={slotPath(s.x, s.y)} fill={i === PICK ? "#12040a" : "#26070f"} stroke="#e8c0c8" strokeWidth="0.5" strokeOpacity="0.6" />
            {i !== PICK && <path d={SIL} transform={`translate(${s.x} ${s.y})`} fill="#12030a" opacity="0.9" />}
          </g>
        ))}
        {/* Fiche : rails des barres */}
        {STATS.map((s) => (
          <g key={s.label} transform={`translate(${s.x} ${s.y}) rotate(${(Math.atan(SLOPE) * 180) / Math.PI})`}>
            <path d="M15 -2.6 H95 L93.8 2.6 H13.8 Z" fill="#0a0410" stroke="#fff" strokeWidth="0.4" strokeOpacity="0.5" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function Arene({ card, day, seed }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  const stat = (k: number) => 4 + ((Math.abs(seed || 1) >> (k * 3)) % 7);
  const pick = SLOTS[PICK];
  return (
    <div className="sk sk-kq">
      <Win x={0} y={0} w={220} h={307} className="kq-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="kq-speed" />
      <Layer>
        <use href="#kq-hud" />
      </Layer>
      {/* Le perso dans sa case de la grille */}
      <div
        className="kq-pick"
        style={{
          left: `${(pick.x / 220) * 100}%`,
          top: `${(pick.y / 307) * 100}%`,
          width: `${(SLOT.w / 220) * 100}%`,
          height: `${(SLOT.h / 307) * 100}%`,
        }}
      >
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
      <Layer className="kq-live">
        {/* Trait de lumiere sur la coupe */}
        <path className="kq-slash" d={`M-4 ${CUT.y0 + 1} L224 ${CUT.y1 - 1}`} stroke="#ffe860" strokeWidth="5" filter="url(#kq-glow)" />
        <path d={`M-4 ${CUT.y0 + 1} L224 ${CUT.y1 - 1}`} stroke="#fff" strokeWidth="1.6" />
        {/* Curseur 1P sur la case choisie */}
        <g className="kq-cursor">
          <path d={slotPath(pick.x - 1.3, pick.y - 1.3, SLOT.w + 2.6, SLOT.h + 2.6)} fill="none" stroke="#ffe040" strokeWidth="1.4" />
          <path d={`M${pick.x + 2} ${pick.y - 1.2} l3 -5 h9 l-3 5 Z`} fill="#ffe040" />
          <text x={pick.x + 7.6} y={pick.y - 2.3} textAnchor="middle" fontSize="4.4" className="kq-1p">
            1P
          </text>
        </g>
        {/* Fiche : barres remplies */}
        {STATS.map((s, k) => (
          <g key={s.label} transform={`translate(${s.x} ${s.y}) rotate(${(Math.atan(SLOPE) * 180) / Math.PI})`}>
            <text x="0" y="1.9" fontSize="5.4" className="kq-stat">
              {s.label}
            </text>
            {Array.from({ length: 10 }, (_, j) => (
              <path key={j} className={j < stat(k) ? "kq-seg on" : "kq-seg"} d={`M${16.2 + j * 7.8} -1.7 h6.4 l-0.8 3.4 h-6.4 Z`} fill={j < stat(k) ? "url(#kq-super)" : "#2a1a30"} style={{ animationDelay: `${0.5 + k * 0.15 + j * 0.04}s` }} />
            ))}
          </g>
        ))}
      </Layer>
      <i className="kq-flash" />
      <div className="kq-rank">P1 {rankTxt(card.rank)}</div>
      <div className="kq-timer">
        <small>Jour</small>
        {String(d).padStart(2, "0")}
      </div>
      <div className="kq-name fr-line" style={{ fontSize: fit(card.name, 2, 12, 1.1) }}>
        {card.name}
      </div>
      <div className="kq-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
