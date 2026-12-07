import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { ARCH_RING, GOLD, Mirror, archWin, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Casino Belle Epoque » (id carte-a-jouer), refaite en cadre
// luxe le 2026-12-07 (avis 2/5 et 1/5). Velours bordeaux et or : les
// quatre couleurs du jeu au trait sur les montants, roue de
// roulette qui tourne au fronton, jetons pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SUITS = {
  spade: "M0 -6 C4 -2 7 0 4 3.4 C2.4 4.6 0.8 3.6 0.4 2.4 L1.4 6 H-1.4 L-0.4 2.4 C-0.8 3.6 -2.4 4.6 -4 3.4 C-7 0 -4 -2 0 -6 Z",
  heart: "M0 5.6 C-6.4 1 -5.2 -5.4 0 -2.6 C5.2 -5.4 6.4 1 0 5.6 Z",
  diamond: "M0 -6 L4.4 0 L0 6 L-4.4 0 Z",
  club: "M0 -6 A2.6 2.6 0 1 1 -0.1 -6 Z M-3 -1.4 A2.6 2.6 0 1 0 -3 -1.41 Z M3 -1.4 A2.6 2.6 0 1 1 3 -1.41 Z M-0.8 1 L-1.6 6 H1.6 L0.8 1 Z",
};
const RED = "#d8203a";

function Wheel({ m }: { m: string }) {
  return (
    <g>
      <circle r="10" fill="#14080a" stroke={m} strokeWidth="1" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 0 L-2.6 -9.6 A10 10 0 0 1 2.6 -9.6 Z" fill={i % 2 ? RED : "#0a0a0a"} transform={`rotate(${i * 30})`} />
      ))}
      <circle r="4" fill={m} />
      <path d="M0 -3 V3 M-3 0 H3" stroke="#3a1a04" strokeWidth="0.6" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yn",
  pal: { top: "#3a0612", bot: "#080103", glow: "#ffb040", glowAt: ["50%", "0%"], metal: GOLD, ink: "#fff0d0", plate: "#24040c" },
  win: archWin(26, 194, 112, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: ARCH_RING,
  particle: "spark",
  font: "Playfair Display",
  dayWord: "tour",
  deco: (m) => (
    <>
      <Mirror>
        {([["spade", 132], ["heart", 162], ["diamond", 192], ["club", 222]] as const).map(([k, y], i) => (
          <g key={k} transform={`translate(14 ${y})`}>
            <path d={SUITS[k]} fill={i % 3 ? RED : m} />
          </g>
        ))}
      </Mirror>
    </>
  ),
  emblem: (m) => <path d={SUITS.spade} fill={m} transform="scale(1.6)" />,
  pip: (on, m) =>
    on ? (
      <g>
        <circle r="5.2" fill={RED} stroke={m} strokeWidth="0.8" />
        <circle r="5.2" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="1.6 2.5" />
        <circle r="2.6" fill="none" stroke={m} strokeWidth="0.5" />
      </g>
    ) : (
      <circle r="5" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />
    ),
  live: (m) => (
    <g transform="translate(110 15) scale(0.95)">
      <g className="lx-fx lx-spin" style={{ animationDuration: "14s" }}>
        <Wheel m={m} />
      </g>
    </g>
  ),
};

const X = makeLuxe(THEME);

export function CasinoDefs(): ReactElement {
  return <X.Defs />;
}

export function Casino({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
