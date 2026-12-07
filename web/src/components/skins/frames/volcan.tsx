import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { ARCH_RING, COPPER, Mirror, archWin, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Volcan » (id thermique), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Basalte noir et cuivre : failles de lave qui
// respirent sur les montants, braises qui montent, flamme en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const LAVA = "#ff6a1a";
const CRACKS = [
  "M6 70 L14 92 L9 110 L17 136 L11 158",
  "M18 176 L10 198 L16 222 L8 246 L14 270 L6 296",
  "M44 300 L58 292 L72 298",
];
const FLAME = "M0 10 C-7 8 -8 0 -4 -5 C-3 -1 -1 0 -1 -2 C-2 -6 1 -10 3 -12 C3 -7 8 -4 7 2 C6 7 3 10 0 10 Z";

const THEME: LuxeTheme = {
  id: "yd",
  pal: { top: "#2a0e08", bot: "#030101", glow: "#ff4a10", glowAt: ["50%", "104%"], metal: COPPER, ink: "#ffe2c8", plate: "#1a0604" },
  win: archWin(26, 194, 112, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: ARCH_RING,
  particle: "ember",
  font: "Cinzel",
  dayWord: "jour",
  deco: () => (
    <Mirror>
      {CRACKS.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#5a1404" strokeWidth="2.4" strokeLinejoin="round" />
      ))}
    </Mirror>
  ),
  emblem: () => <path d={FLAME} fill={LAVA} stroke="#ffd2a0" strokeWidth="0.6" />,
  pip: (on, m) => <path d="M0 -6 C3 -2 4.4 1 4.4 2.6 A4.4 4.4 0 0 1 -4.4 2.6 C-4.4 1 -3 -2 0 -6 Z" fill={on ? LAVA : "#000"} opacity={on ? 1 : 0.5} stroke={on ? "#ffd2a0" : m} strokeWidth="0.5" />,
  live: () => (
    <Mirror>
      {CRACKS.map((d, i) => (
        <path key={i} className="lx-fx lx-glow" style={{ "--i": i } as CSSProperties} d={d} fill="none" stroke={LAVA} strokeWidth="1" strokeLinejoin="round" />
      ))}
    </Mirror>
  ),
};

const X = makeLuxe(THEME);

export function VolcanDefs(): ReactElement {
  return <X.Defs />;
}

export function Volcan({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
