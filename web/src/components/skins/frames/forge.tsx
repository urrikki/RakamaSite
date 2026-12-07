import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { rrect } from "./kit";
import { Mirror, STEEL, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Forge » (id graffiti), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Acier noir et braise : pentures de fer rivetees
// sur les montants, enclume et marteau au fronton d'ou jaillissent des
// etincelles, lingots rougeoyants pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EMBER = "#ff7a1a";
const STRAPS = [76, 150, 224];
const SPARKS = [[-14, -6], [12, -8], [-6, -14], [18, -2], [-20, 0], [6, -16]];

function Anvil({ m }: { m: string }) {
  return (
    <g>
      <path d="M-14 -3 H10 C14 -3 16 -5 18 -6 C16 -1 13 1 8 1 L6 4 H10 V7 H-10 V4 H-6 L-8 1 C-12 1 -14 0 -14 -3 Z" fill={m} stroke="#000" strokeWidth="0.4" />
    </g>
  );
}

function Hammer({ m }: { m: string }) {
  return (
    <g transform="rotate(-35)">
      <rect x="-1.2" y="-2" width="2.4" height="14" rx="0.8" fill="#6a4020" />
      <rect x="-6" y="-7" width="12" height="5.4" rx="0.8" fill={m} />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yp",
  pal: { top: "#1c1a1a", bot: "#020202", glow: EMBER, glowAt: ["50%", "0%"], metal: STEEL, ink: "#ffe6cc", plate: "#100c0a" },
  win: rrect(26, 34, 168, 200, 4),
  box: { x: 26, y: 34, w: 168, h: 200 },
  particle: "ember",
  font: "Cinzel",
  dayWord: "coulee",
  deco: (m) => (
    <>
      {/* Pentures rivetees qui mordent sur l'image */}
      <Mirror>
        {STRAPS.map((y) => (
          <g key={y}>
            <path d={`M4 ${y - 4} H34 L40 ${y} L34 ${y + 4} H4 Z`} fill="#16181a" stroke={m} strokeWidth="0.8" />
            {[10, 22].map((x) => (
              <g key={x}>
                <circle cx={x} cy={y} r="1.6" fill={m} />
                <circle cx={x - 0.4} cy={y - 0.4} r="0.5" fill="#fff" opacity="0.7" />
              </g>
            ))}
          </g>
        ))}
      </Mirror>
      <g transform="translate(110 22)">
        <Anvil m={m} />
      </g>
    </>
  ),
  emblem: (m) => <Hammer m={m} />,
  pip: (on, m) => <path d="M-5 3 L-3.4 -3 H3.4 L5 3 Z" fill={on ? EMBER : "#000"} opacity={on ? 1 : 0.5} stroke={on ? "#ffd2a0" : m} strokeWidth="0.5" />,
  live: () => (
    <g transform="translate(112 18)">
      {SPARKS.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className="lx-fx lx-pop" style={{ "--i": i } as CSSProperties} d="M0 -3 Q0.4 -0.4 3 0 Q0.4 0.4 0 3 Q-0.4 0.4 -3 0 Q-0.4 -0.4 0 -3 Z" fill="#ffd27a" />
        </g>
      ))}
    </g>
  ),
};

const X = makeLuxe(THEME);

export function ForgeDefs(): ReactElement {
  return <X.Defs />;
}

export function Forge({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
