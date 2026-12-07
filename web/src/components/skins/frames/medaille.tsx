import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { starPts } from "./kit";
import { GOLD, archWin, arcPts, makeLuxe, pipStar, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Fete « Medaille » (id 14-juillet), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Bleu de minuit, or et ruban tricolore : couronne de
// laurier le long de l'arche, etoiles, et des feux d'artifice au trait
// qui eclatent dans les coins du ciel.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const LAUREL = arcPts(110, 112, 96, 184, 356, 16);
const LEAF = "M0 0 C-2 -2.6 -1.6 -6 0 -7.6 C1.6 -6 2 -2.6 0 0 Z";
const BURSTS = [
  { x: 14, y: 70, c: "#ff5a6a" },
  { x: 206, y: 96, c: "#7ab8ff" },
  { x: 12, y: 220, c: "#ffffff" },
  { x: 208, y: 250, c: "#ffd36b" },
];
const RAYS = Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5);

const THEME: LuxeTheme = {
  id: "ym",
  pal: { top: "#0c1a44", bot: "#01030a", glow: "#c8142a", glowAt: ["50%", "104%"], metal: GOLD, ink: "#fff3d0", plate: "#0a1434" },
  win: archWin(26, 194, 112, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  particle: "star",
  font: "Cinzel",
  dayWord: "jour",
  deco: (m) => (
    <>
      {LAUREL.filter((p) => Math.abs(p.x - 110) > 14).map((p, i) => (
        <g key={i} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${(p.deg + (p.x < 110 ? 120 : 60)).toFixed(1)})`}>
          <path d={LEAF} fill={m} />
          <path d={LEAF} fill={m} transform="rotate(-40) translate(0 2)" opacity="0.8" />
        </g>
      ))}
      {/* Ruban tricolore au sommet */}
      <g transform="translate(110 12)">
        <path d="M-12 -4 H-4 V12 L-8 9 L-12 12 Z" fill="#1a3aa8" />
        <path d="M-4 -4 H4 V12 L0 9 L-4 12 Z" fill="#f4f4f0" />
        <path d="M4 -4 H12 V12 L8 9 L4 12 Z" fill="#c8142a" />
        <rect x="-12" y="-5" width="24" height="2" fill={m} />
      </g>
    </>
  ),
  emblem: (m) => <polygon points={starPts(0, 0, 5, 10, 4)} fill={m} />,
  pip: (on, m) => pipStar(on, m),
  live: () => (
    <>
      {BURSTS.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y})`} stroke={b.c} strokeWidth="0.8" strokeLinecap="round">
          {RAYS.map((a, k) => (
            <path key={k} className="lx-fx lx-draw" style={{ "--i": i } as CSSProperties} pathLength={1} d={`M${(2 * Math.cos(a)).toFixed(2)} ${(2 * Math.sin(a)).toFixed(2)} L${(9 * Math.cos(a)).toFixed(2)} ${(9 * Math.sin(a)).toFixed(2)}`} />
          ))}
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function MedailleDefs(): ReactElement {
  return <X.Defs />;
}

export function Medaille({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
