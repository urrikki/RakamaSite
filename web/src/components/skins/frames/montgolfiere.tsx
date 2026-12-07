import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, Mirror, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Montgolfiere » (id vinyle), refaite en cadre luxe le
// 2026-12-07 (avis 2/5 et 2/5). Crepuscule violet et or : la fenetre a
// la forme de l'enveloppe du ballon, cordages vers une nacelle, nuages
// au trait, petits ballons lointains qui flottent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M26 116 A84 84 0 0 1 194 116 C194 162 176 200 152 232 H68 C44 200 26 162 26 116 Z";

function Balloon({ s = 1, fill, m }: { s?: number; fill: string; m: string }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 -10 C7 -10 9 -4 9 0 C9 5 4 8 2 10 H-2 C-4 8 -9 5 -9 0 C-9 -4 -7 -10 0 -10 Z" fill={fill} stroke={m} strokeWidth="0.6" />
      <path d="M0 -10 C-3 -6 -3 6 -1.4 10 M0 -10 C3 -6 3 6 1.4 10" fill="none" stroke={m} strokeWidth="0.4" />
      <path d="M-2 10 L-1.6 13 M2 10 L1.6 13" stroke={m} strokeWidth="0.4" />
      <rect x="-2" y="13" width="4" height="3" rx="0.5" fill={m} />
    </g>
  );
}

const CLOUD = "M0 0 C0 -5 6 -6 8 -3 C10 -7 18 -6 18 -1 C22 -1 23 4 19 5 H1 C-3 5 -3 0 0 0 Z";
const FAR = [[14, 120, 0.55], [206, 168, 0.45], [12, 214, 0.4]];

const THEME: LuxeTheme = {
  id: "yi",
  pal: { top: "#2a1650", bot: "#08040e", glow: "#ff9a5a", glowAt: ["50%", "100%"], metal: GOLD, ink: "#fff0dc", plate: "#1c0e34" },
  win: WIN,
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: "M14 236 V116 A96 96 0 0 1 206 116 V236",
  particle: "star",
  font: "Playfair Display",
  dayWord: "etape",
  deco: (m) => (
    <>
      {/* Cordages vers la nacelle, sous l'enveloppe */}
      <path d="M68 232 L96 238 M152 232 L124 238" stroke={m} strokeWidth="0.6" />
      <Mirror>
        <g transform="translate(6 70)" fill="none" stroke={m} strokeWidth="0.6" opacity="0.7">
          <path d={CLOUD} />
        </g>
        <g transform="translate(4 260) scale(0.8)" fill="none" stroke={m} strokeWidth="0.6" opacity="0.6">
          <path d={CLOUD} />
        </g>
      </Mirror>
    </>
  ),
  emblem: (m) => <Balloon fill="#c8142a" m={m} s={0.85} />,
  pip: (on, m) => (on ? <Balloon fill="#ff7a4a" m={m} s={0.45} /> : <g opacity="0.5"><Balloon fill="#000" m={m} s={0.45} /></g>),
  live: (m) => (
    <>
      {FAR.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="lx-fx lx-bob" style={{ "--i": i } as CSSProperties}>
            <Balloon fill={["#c8142a", "#2a8ac8", "#e8a020"][i]} m={m} s={s} />
          </g>
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function MontgolfiereDefs(): ReactElement {
  return <X.Defs />;
}

export function Montgolfiere({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
