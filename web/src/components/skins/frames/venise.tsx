import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, Mirror, makeLuxe, pipDiamond, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Carnaval de Venise » (id billet), refaite en cadre luxe le
// 2026-12-07 (avis 1/5 et 1/5). Bleu lagune nuit, or et magenta : arc
// en accolade venitien, plumes qui ondulent sur les montants, filet de
// losanges d'arlequin, masque en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Arc en accolade : courbes en S qui se rejoignent en pointe */
const WIN = "M26 234 V112 C26 76 60 70 82 56 C98 46 104 40 110 26 C116 40 122 46 138 56 C160 70 194 76 194 112 V234 Z";
const MAGENTA = "#e0287a";
const FEATHER = "M0 0 C-3 -12 -2 -26 4 -38 C6 -26 5 -12 0 0 Z";

function Mask({ m }: { m: string }) {
  return (
    <g>
      <path d="M-11 -2 C-10 -7 -4 -6 0 -4 C4 -6 10 -7 11 -2 C10 4 4 5 0 2 C-4 5 -10 4 -11 -2 Z" fill={MAGENTA} stroke={m} strokeWidth="0.8" />
      <path d="M-7 -2 C-6 -4 -3 -4 -2.6 -2 C-3 0 -6 0 -7 -2 Z M7 -2 C6 -4 3 -4 2.6 -2 C3 0 6 0 7 -2 Z" fill="#0a1424" />
      <path d="M8 -6 C10 -12 14 -14 16 -12" fill="none" stroke={m} strokeWidth="0.8" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "qa",
  pal: { top: "#062a3a", bot: "#010508", glow: MAGENTA, glowAt: ["50%", "104%"], metal: GOLD, ink: "#fff0e0", plate: "#04202c" },
  win: WIN,
  box: { x: 26, y: 26, w: 168, h: 208 },
  particle: "spark",
  font: "Bodoni Moda",
  dayWord: "bal",
  deco: (m) => (
    <>
      <Mirror>
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M14 ${118 + i * 13} l4 6.5 l-4 6.5 l-4 -6.5 Z`} fill={i % 2 ? MAGENTA : "#0a1424"} stroke={m} strokeWidth="0.4" opacity="0.85" />
        ))}
        <path d="M8 118 V236 M20 118 V236" stroke={m} strokeWidth="0.4" opacity="0.6" />
      </Mirror>
    </>
  ),
  emblem: (m) => <Mask m={m} />,
  pip: (on, m) => pipDiamond(on, m),
  live: (m) => (
    <>
      {[
        [12, 108, -6],
        [208, 108, 6],
      ].map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <g className="lx-fx lx-sway" style={{ "--i": i, transformOrigin: "bottom center" } as CSSProperties}>
            <path d={FEATHER} fill={i ? MAGENTA : "#2a8ac8"} stroke={m} strokeWidth="0.5" />
            <path d="M0 0 C1 -14 2 -26 4 -38" fill="none" stroke={m} strokeWidth="0.5" />
          </g>
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function VeniseDefs(): ReactElement {
  return <X.Defs />;
}

export function Venise({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
