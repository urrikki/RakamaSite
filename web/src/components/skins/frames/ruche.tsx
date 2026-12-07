import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Ruche » (id tableau), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Noir et miel : fenetre a pans hexagonaux, quelques
// alveoles au trait dans les coins (pas de nid d'abeille plein), deux
// abeilles qui butinent, alveoles pleines de miel pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HONEY = "#f2a81a";
const WIN = "M26 234 V96 L66 34 H154 L194 96 V234 Z";
const hex = (r: number) => Array.from({ length: 6 }, (_, i) => `${(r * Math.cos((i * Math.PI) / 3)).toFixed(2)},${(r * Math.sin((i * Math.PI) / 3)).toFixed(2)}`).join(" ");
/** Alveoles des coins (centres) */
const CELLS = [[10, 60], [20, 66], [10, 72], [210, 230], [200, 236], [210, 242], [200, 224], [14, 270], [24, 276]];

function Bee() {
  return (
    <g>
      <ellipse cx="-1.4" cy="-3.2" rx="2.6" ry="1.6" fill="#e8f4ff" opacity="0.8" transform="rotate(-25)" />
      <ellipse cx="1.4" cy="-3.2" rx="2.6" ry="1.6" fill="#e8f4ff" opacity="0.8" transform="rotate(25)" />
      <ellipse rx="4" ry="2.6" fill={HONEY} />
      <path d="M-1.2 -2.4 V2.4 M1.2 -2.4 V2.4" stroke="#1a1006" strokeWidth="0.9" />
      <circle cx="4.2" cy="0" r="1.6" fill="#1a1006" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yu",
  pal: { top: "#2a1a04", bot: "#030201", glow: HONEY, glowAt: ["50%", "104%"], metal: GOLD, ink: "#fff3d0", plate: "#1a1004" },
  win: WIN,
  box: { x: 26, y: 34, w: 168, h: 200 },
  ring: "M14 236 V92 L60 22 H160 L206 92 V236",
  particle: "spark",
  font: "Playfair Display",
  dayWord: "jour",
  deco: (m) => (
    <>
      {CELLS.map(([x, y], i) => (
        <polygon key={i} points={hex(5.4)} transform={`translate(${x} ${y})`} fill={i % 3 === 0 ? HONEY : "none"} fillOpacity="0.55" stroke={m} strokeWidth="0.6" />
      ))}
      {/* Goutte de miel au sommet */}
      <path d="M104 34 H116 C116 40 114 42 112 44 C112 48 108 48 108 44 C106 42 104 40 104 34 Z" fill={HONEY} stroke={m} strokeWidth="0.5" />
    </>
  ),
  emblem: () => (
    <g transform="scale(1.6)">
      <Bee />
    </g>
  ),
  pip: (on, m) => <polygon points={hex(5)} transform="rotate(30)" fill={on ? HONEY : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="0.6" />,
  live: () => (
    <>
      {[
        [14, 140],
        [206, 120],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="lx-fx lx-bob" style={{ "--i": i * 2, animationDuration: "1.6s" } as CSSProperties}>
            <Bee />
          </g>
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function RucheDefs(): ReactElement {
  return <X.Defs />;
}

export function Ruche({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
