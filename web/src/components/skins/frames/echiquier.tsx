import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { ARCH_RING, Mirror, SILVER, archWin, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Echiquier » (id rpg), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Ebene et argent, sans damier plein : un seul filet
// de cases le long du bord, roi et reine en silhouette sur les montants,
// couronne du roi en embleme, pions pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const KING = "M-5 12 H5 L4 8 H-4 Z M-3.4 8 L-2.4 -2 H2.4 L3.4 8 Z M-4 -2 H4 L3 -5 H-3 Z M-1 -5 V-9 M-2.4 -7.4 H2.4";
const QUEEN = "M-5 12 H5 L4 8 H-4 Z M-3.4 8 L-2.4 -2 H2.4 L3.4 8 Z M-4 -2 H4 L5 -8 L2.4 -5 L0 -9 L-2.4 -5 L-5 -8 Z";
const PAWN = "M-4 6 H4 L3 3 H-3 Z M-2.2 3 L-1.4 -1 H1.4 L2.2 3 Z M0 -1.4 A2.4 2.4 0 1 0 0 -6.2 A2.4 2.4 0 1 0 0 -1.4 Z";

const THEME: LuxeTheme = {
  id: "ys",
  pal: { top: "#1a1a1e", bot: "#020203", glow: "#c8d2dc", glowAt: ["50%", "0%"], metal: SILVER, ink: "#f4f4f6", plate: "#0c0c10" },
  win: archWin(26, 194, 112, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: ARCH_RING,
  particle: "star",
  font: "Bodoni Moda",
  dayWord: "coup",
  deco: (m) => (
    <>
      {/* Un seul filet de cases sur le bord */}
      <g>
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x="11" y={46 + i * 6.4} width="3" height="3.2" fill={i % 2 ? "#f4f4f6" : "#000"} opacity="0.5" />
        ))}
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x="206" y={46 + i * 6.4} width="3" height="3.2" fill={i % 2 ? "#000" : "#f4f4f6"} opacity="0.5" />
        ))}
      </g>
      <Mirror>
        <path d="M6 44 V238 M17 44 V238" stroke={m} strokeWidth="0.4" opacity="0.7" />
      </Mirror>
      <g transform="translate(14 274)">
        <path d={KING} fill="#f4f4f6" stroke={m} strokeWidth="0.5" fillRule="evenodd" />
      </g>
      <g transform="translate(206 274)">
        <path d={QUEEN} fill="#14141a" stroke={m} strokeWidth="0.7" fillRule="evenodd" />
      </g>
    </>
  ),
  emblem: (m) => (
    <g transform="translate(0 -1)">
      <path d={KING} fill={m} fillRule="evenodd" />
      <path d="M0 -5 V-9 M-2.4 -7.4 H2.4" stroke={m} strokeWidth="1.2" />
    </g>
  ),
  pip: (on, m) => <path d={PAWN} fill={on ? "#f4f4f6" : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="0.5" />,
  live: () => (
    <>
      {[
        [14, 262],
        [206, 262],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className="lx-fx lx-pop" style={{ "--i": i * 4 } as CSSProperties} d="M0 -3.6 Q0.5 -0.5 3.6 0 Q0.5 0.5 0 3.6 Q-0.5 0.5 -3.6 0 Q-0.5 -0.5 0 -3.6 Z" fill="#fff" />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function EchiquierDefs(): ReactElement {
  return <X.Defs />;
}

export function Echiquier({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
