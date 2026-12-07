import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, Mirror, makeLuxe, trefoilWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Enluminure » (id journal), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Outremer et feuille d'or : fenetre trilobee, rinceaux
// de vigne au trait poncues de pastilles d'or qui s'allument tour a tour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const VINE = "M14 288 C2 268 24 256 14 236 C4 216 24 204 14 184 C4 164 24 152 14 132 C6 116 18 100 14 86";
/** Vrilles qui partent de la tige, et leurs pastilles d'or */
const CURLS = [
  [14, 262, 1], [14, 210, -1], [14, 158, 1], [14, 108, -1],
] as const;

function Quatrefoil({ r, fill, stroke }: { r: number; fill: string; stroke: string }) {
  return (
    <g fill={fill} stroke={stroke} strokeWidth="0.5">
      {[0, 90, 180, 270].map((a) => (
        <circle key={a} cx={r * 0.48} cy="0" r={r * 0.5} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.36} fill={stroke} stroke="none" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "ye",
  pal: { top: "#10225a", bot: "#02040e", glow: "#c8142a", glowAt: ["50%", "100%"], metal: GOLD, ink: "#fff2cc", plate: "#0a1640" },
  win: trefoilWin(26, 194, 124, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  particle: "spark",
  font: "Alegreya SC",
  dayWord: "folio",
  deco: (m) => (
    <>
      <Mirror>
        <path d={VINE} fill="none" stroke={m} strokeWidth="1.1" />
        {CURLS.map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s} 1)`}>
            <path d="M0 0 C4 -2 7 -6 5 -10 C3 -13 -1 -11 1 -8" fill="none" stroke={m} strokeWidth="0.7" />
            <path d="M0 0 C-3 3 -6 2 -6 -1" fill="none" stroke={m} strokeWidth="0.6" />
            <path d="M-6 -1 C-9 -2 -9 -6 -6 -6 C-4 -5 -4 -2 -6 -1 Z" fill="#2a5ac8" stroke={m} strokeWidth="0.4" />
          </g>
        ))}
      </Mirror>
      {/* Bandeau au fronton : quadrilobes rouges et bleus */}
      {[60, 85, 110, 135, 160].map((x, i) => (
        <g key={x} transform={`translate(${x} 15)`}>
          <Quatrefoil r={4.4} fill={i % 2 ? "#2a5ac8" : "#c8142a"} stroke="#e8c060" />
        </g>
      ))}
    </>
  ),
  emblem: () => <Quatrefoil r={9} fill="#c8142a" stroke="#f2d27a" />,
  pip: (on) => (on ? <Quatrefoil r={5} fill="#2a5ac8" stroke="#f2d27a" /> : <g opacity="0.45"><Quatrefoil r={5} fill="#0a0f2a" stroke="#6a5a30" /></g>),
  live: () => (
    <Mirror>
      {CURLS.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + 5 * s} ${y - 10})`}>
          <path className="lx-fx lx-pop" style={{ "--i": i * 2 } as CSSProperties} d="M0 -4 Q0.6 -0.6 4 0 Q0.6 0.6 0 4 Q-0.6 0.6 -4 0 Q-0.6 -0.6 0 -4 Z" fill="#fff6d0" />
        </g>
      ))}
    </Mirror>
  ),
};

const X = makeLuxe(THEME);

export function EnluminureDefs(): ReactElement {
  return <X.Defs />;
}

export function Enluminure({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
