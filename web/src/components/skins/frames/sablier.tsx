import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, Mirror, makeLuxe, ogiveWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Sablier » (id wanted), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Nuit du desert, ambre et or : fenetre en ogive,
// filets de sable qui coulent le long des montants, dunes au pied,
// sablier en embleme et grains de sable pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SAND = "#f0c070";
const STREAM = "M14 54 V236";

function Hourglass({ m, s = 1 }: { m: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <rect x="-7" y="-10" width="14" height="2" rx="0.6" fill={m} />
      <rect x="-7" y="8" width="14" height="2" rx="0.6" fill={m} />
      <path d="M-5.5 -8 C-5.5 -2 -1 -1 -1 0 C-1 1 -5.5 2 -5.5 8 H5.5 C5.5 2 1 1 1 0 C1 -1 5.5 -2 5.5 -8 Z" fill="#1a1006" stroke={m} strokeWidth="0.8" />
      <path d="M-3.4 -3.4 H3.4 L0 0 Z M-4.6 7.6 C-4 4.6 4 4.6 4.6 7.6 Z" fill={SAND} />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yh",
  pal: { top: "#2a1a0a", bot: "#040201", glow: "#f0a040", glowAt: ["50%", "100%"], metal: GOLD, ink: "#fff0d0", plate: "#1c1006" },
  win: ogiveWin(26, 194, 118, 30, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: "M14 236 V118 C14 72 62 28 110 17 C158 28 206 72 206 118 V236",
  particle: "spark",
  font: "Cinzel",
  dayWord: "jour",
  deco: (m) => (
    <>
      {/* Dunes au pied de la carte */}
      <path d="M4 296 Q30 284 54 292 L54 303 H4 Z M166 292 Q190 284 216 296 V303 H166 Z" fill="#3a2410" opacity="0.9" />
      <path d="M4 296 Q30 284 54 292 M166 292 Q190 284 216 296" fill="none" stroke={m} strokeWidth="0.6" />
      <Mirror>
        <path d={STREAM} stroke={SAND} strokeWidth="0.8" strokeDasharray="0.6 3" opacity="0.45" />
        {[60, 236].map((y) => (
          <path key={y} d={`M8 ${y} H20`} stroke={m} strokeWidth="1.2" />
        ))}
      </Mirror>
      <g transform="translate(110 16) rotate(90) scale(0.7)">
        <Hourglass m={m} />
      </g>
    </>
  ),
  emblem: (m) => <Hourglass m={m} />,
  pip: (on, m) => (on ? <circle r="3.6" fill={SAND} stroke="#fff4d8" strokeWidth="0.5" /> : <circle r="3.4" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />),
  live: () => (
    <Mirror>
      {[0, 1, 2].map((i) => (
        <path key={i} className="lx-fx lx-run" style={{ "--i": i } as CSSProperties} d={STREAM} stroke={SAND} strokeWidth="1.4" strokeLinecap="round" pathLength={1} strokeDasharray="0.03 0.97" />
      ))}
    </Mirror>
  ),
};

const X = makeLuxe(THEME);

export function SablierDefs(): ReactElement {
  return <X.Defs />;
}

export function Sablier({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
