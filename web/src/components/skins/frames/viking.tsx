import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Mirror, SILVER, makeLuxe, ogiveWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Viking » (id cassette), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Ardoise de nuit, fer et ambre : fenetre en ogive,
// un seul entrelacs le long des montants, proue de drakkar au fronton,
// torches qui vacillent, haches croisees en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const AMBER = "#ffb040";
/** Entrelacs : deux sinusoides croisees le long du montant */
const KNOT_A = Array.from({ length: 12 }, (_, i) => `${i ? "S" : "M"}${i % 2 ? 20 : 8} ${70 + i * 14} ${14} ${77 + i * 14}`).join(" ");
const KNOT_B = Array.from({ length: 12 }, (_, i) => `${i ? "S" : "M"}${i % 2 ? 8 : 20} ${70 + i * 14} ${14} ${77 + i * 14}`).join(" ");
const FLAME = "M0 0 C-3 -2 -3 -6 -1 -9 C-1 -6 1 -6 0 -10 C3 -7 4 -3 0 0 Z";

function Axes({ m }: { m: string }) {
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`rotate(${s * 35})`}>
          <rect x="-0.8" y="-10" width="1.6" height="20" fill="#5a3a20" />
          <path d={`M0.8 -9 C${s * 0 + 7} -10 7 -2 0.8 -3 Z`} fill={m} transform={s < 0 ? "scale(-1 1)" : undefined} />
        </g>
      ))}
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yt",
  pal: { top: "#1a2430", bot: "#020305", glow: AMBER, glowAt: ["50%", "104%"], metal: SILVER, ink: "#f0ecdf", plate: "#0e141c" },
  win: ogiveWin(26, 194, 122, 32, 234),
  box: { x: 26, y: 32, w: 168, h: 202 },
  particle: "ember",
  font: "Cinzel",
  dayWord: "saga",
  deco: (m) => (
    <>
      <Mirror>
        <path d={KNOT_A} fill="none" stroke={m} strokeWidth="1.1" />
        <path d={KNOT_B} fill="none" stroke={m} strokeWidth="1.1" opacity="0.6" />
        <path d="M14 248 V286" stroke="#5a3a20" strokeWidth="2.2" />
        <path d="M10 248 H18 L16 252 H12 Z" fill={m} />
      </Mirror>
      {/* Proue de drakkar au fronton */}
      <path d="M86 24 C96 26 104 24 110 18 C114 12 112 6 106 6 C102 6 102 10 106 11 C104 14 98 16 90 16" fill="none" stroke={m} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M70 26 Q110 30 150 26" fill="none" stroke={m} strokeWidth="1" />
    </>
  ),
  emblem: (m) => <Axes m={m} />,
  pip: (on, m) => (
    <g>
      <circle r="4.8" fill={on ? "#7a1a14" : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="0.8" />
      {on && <circle r="1.4" fill={m} />}
    </g>
  ),
  live: () => (
    <Mirror>
      <g transform="translate(14 247)">
        <path className="lx-fx lx-flick" style={{ "--i": 1, filter: `drop-shadow(0 0 2px ${AMBER})` } as CSSProperties} d={FLAME} fill={AMBER} />
      </g>
    </Mirror>
  ),
};

const X = makeLuxe(THEME);

export function VikingDefs(): ReactElement {
  return <X.Defs />;
}

export function Viking({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
