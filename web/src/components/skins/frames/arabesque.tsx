import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { starPts } from "./kit";
import { GOLD, Mirror, horseshoeWin, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Arabesque » (id metro), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 2/5). Indigo et or : arc outrepasse en fer a cheval,
// rosaces a huit branches sur les montants, lanternes ajourees qui se
// balancent, etoile a huit branches en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const STAR8 = (r: number) => starPts(0, 0, 8, r, r * 0.62);

function Lantern({ m }: { m: string }) {
  return (
    <g>
      <path d="M0 -14 V-8" stroke={m} strokeWidth="0.6" />
      <path d="M-3 -8 H3 L5 -4 L4 6 H-4 L-5 -4 Z" fill="#2a1406" stroke={m} strokeWidth="0.8" />
      <path d="M-2.4 -3 H2.4 V4 H-2.4 Z" fill="#ffc84a" opacity="0.9" />
      <path d="M0 -3 V4 M-2.4 0.5 H2.4" stroke={m} strokeWidth="0.4" />
      <path d="M-4 6 L0 10 L4 6" fill={m} />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yv",
  pal: { top: "#12124a", bot: "#02020a", glow: "#ffc84a", glowAt: ["50%", "0%"], metal: GOLD, ink: "#fff3d0", plate: "#0c0c34" },
  win: horseshoeWin(30, 190, 150, 234),
  box: { x: 22, y: 25, w: 176, h: 209 },
  particle: "spark",
  font: "Marcellus SC",
  dayWord: "nuit",
  deco: (m) => (
    <>
      <Mirror>
        {[172, 214].map((y) => (
          <g key={y} transform={`translate(13 ${y})`}>
            <polygon points={STAR8(7.4)} fill="none" stroke={m} strokeWidth="0.8" />
            <polygon points={STAR8(3.6)} fill={m} />
          </g>
        ))}
        <path d="M6 240 V286 M20 240 V286" stroke={m} strokeWidth="0.5" opacity="0.7" />
      </Mirror>
    </>
  ),
  emblem: (m) => <polygon points={STAR8(10)} fill={m} />,
  pip: (on, m) => <polygon points={STAR8(5.4)} fill={on ? m : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="0.5" />,
  live: (m) => (
    <>
      {[
        [13, 68],
        [207, 68],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="lx-fx lx-sway" style={{ "--i": i } as CSSProperties}>
            <Lantern m={m} />
          </g>
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function ArabesqueDefs(): ReactElement {
  return <X.Defs />;
}

export function Arabesque({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
