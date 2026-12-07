import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, Mirror, makeLuxe, ovalWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Chine imperiale » (id encre), refaite en cadre luxe le
// 2026-12-07 (avis 1/5 et 1/5). Laque rouge imperial et or : porte de
// lune ronde, nuages porte-bonheur au trait, lanternes rouges qui se
// balancent, sapeque (piece trouee) en embleme et pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CLOUD = "M0 0 C-2 -5 4 -8 7 -5 C8 -9 15 -9 16 -4 C20 -6 24 -2 21 1 C24 3 21 7 17 5 C15 8 9 8 8 5 C5 7 0 5 2 2 C-1 3 -3 1 0 0 Z";

function Coin({ r, m, on = true }: { r: number; m: string; on?: boolean }) {
  return (
    <g opacity={on ? 1 : 0.5}>
      <circle r={r} fill={on ? m : "#000"} stroke={m} strokeWidth="0.6" />
      <rect x={-r * 0.3} y={-r * 0.3} width={r * 0.6} height={r * 0.6} fill="#3a0606" />
      <circle r={r * 0.78} fill="none" stroke="#7a4a10" strokeWidth="0.4" />
    </g>
  );
}

function RedLantern({ m }: { m: string }) {
  return (
    <g>
      <path d="M0 -14 V-9" stroke={m} strokeWidth="0.6" />
      <rect x="-3.6" y="-9.6" width="7.2" height="1.6" fill={m} />
      <ellipse rx="6.4" ry="7.6" fill="#d8141e" stroke={m} strokeWidth="0.6" />
      <path d="M0 -7.6 V7.6 M-3.4 -6.6 C-5 -2 -5 2 -3.4 6.6 M3.4 -6.6 C5 -2 5 2 3.4 6.6" stroke="#ffb040" strokeWidth="0.4" fill="none" />
      <rect x="-3.6" y="7.4" width="7.2" height="1.6" fill={m} />
      <path d="M-1 9 V14 M0 9 V15 M1 9 V14" stroke="#ffb040" strokeWidth="0.4" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yw",
  pal: { top: "#4a0608", bot: "#0a0101", glow: "#ffb040", glowAt: ["50%", "50%"], metal: GOLD, ink: "#fff0c8", plate: "#300406" },
  win: ovalWin(110, 128, 90, 98),
  box: { x: 20, y: 30, w: 180, h: 196 },
  particle: "spark",
  font: "Shippori Mincho",
  dayWord: "jour",
  deco: (m) => (
    <>
      <Mirror>
        <g transform="translate(4 250)" fill="none" stroke={m} strokeWidth="0.8">
          <path d={CLOUD} />
        </g>
        <g transform="translate(6 40) scale(0.7)" fill="none" stroke={m} strokeWidth="0.9">
          <path d={CLOUD} />
        </g>
      </Mirror>
      <g transform="translate(110 236)">
        <Coin r={6} m={m} />
      </g>
    </>
  ),
  emblem: (m) => <Coin r={9.5} m={m} />,
  pip: (on, m) => <Coin r={4.6} m={m} on={on} />,
  live: (m) => (
    <>
      {[
        [14, 150],
        [206, 150],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="lx-fx lx-sway" style={{ "--i": i * 2 } as CSSProperties}>
            <RedLantern m={m} />
          </g>
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function ChineDefs(): ReactElement {
  return <X.Defs />;
}

export function Chine({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
