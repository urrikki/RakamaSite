import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { ARCH_RING, Mirror, SILVER, archWin, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Tempete » (id synthwave), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 2/5). Nuit d'orage indigo et argent : pluie fine gravee,
// nuages au trait, eclairs qui zebrent les montants par surprise.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const BOLT = "M16 64 L8 98 L15 98 L6 140 L20 92 L13 92 L22 64 Z";
const BOLT2 = "M210 150 L202 180 L209 180 L200 220 L214 176 L207 176 L216 150 Z";
const VOLT = "#c8e8ff";

const THEME: LuxeTheme = {
  id: "yk",
  pal: { top: "#1a1e44", bot: "#02030a", glow: "#7a8aff", glowAt: ["50%", "0%"], metal: SILVER, ink: "#eef4ff", plate: "#0c0f2a" },
  win: archWin(26, 194, 112, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: ARCH_RING,
  particle: "spark",
  font: "Bodoni Moda",
  dayWord: "nuit",
  deco: (m) => (
    <>
      {/* Pluie fine en diagonale sur les montants */}
      <Mirror>
        <g stroke={m} strokeWidth="0.4" opacity="0.35">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M${6 + (i % 3) * 5} ${150 + i * 9} l-3 7`} />
          ))}
        </g>
        <path d="M2 288 C8 280 18 282 20 288 C26 284 36 286 36 294 C42 294 44 302 38 303 H2 Z" fill="#14183a" stroke={m} strokeWidth="0.6" />
      </Mirror>
      <path d={BOLT} fill="none" stroke={m} strokeWidth="0.5" opacity="0.5" />
      <path d={BOLT2} fill="none" stroke={m} strokeWidth="0.5" opacity="0.5" />
    </>
  ),
  emblem: () => <path d="M3 -11 L-6 2 L0 2 L-3 11 L7 -3 L1 -3 Z" fill={VOLT} stroke="#5a7aff" strokeWidth="0.6" />,
  pip: (on, m) => <path d="M0 -6 C2.6 -2 3.8 0.6 3.8 2.2 A3.8 3.8 0 0 1 -3.8 2.2 C-3.8 0.6 -2.6 -2 0 -6 Z" fill={on ? VOLT : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="0.5" />,
  live: () => (
    <>
      {[BOLT, BOLT2].map((d, i) => (
        <path key={i} className="lx-fx lx-flash" style={{ "--i": i, filter: "drop-shadow(0 0 2px #9ab8ff)" } as CSSProperties} d={d} fill={VOLT} />
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function TempeteDefs(): ReactElement {
  return <X.Defs />;
}

export function Tempete({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
