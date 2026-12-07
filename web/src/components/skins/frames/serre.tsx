import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops } from "./kit";
import { BRASS, Mirror, makeLuxe, ogiveWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Serre botanique » (id aquarelle), refaite en cadre luxe le
// 2026-12-07 (avis 2/5 et 1/5). Nuit emeraude et laiton : fenetre en ogive
// de verriere, nervures de fer forge, fougeres qui ondulent, rosee.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const RING = "M14 236 V120 C14 74 62 26 110 15 C158 26 206 74 206 120 V236";
const FROND_STEM = "M0 0 C-2 -18 3 -36 0 -56";
/** Folioles de la fougere : position sur la tige et longueur */
const LEAFLETS = Array.from({ length: 8 }, (_, i) => ({ y: -6 - i * 6.4, l: 9 - i * 0.9 }));

function Frond({ m }: { m: string }) {
  return (
    <g>
      <path d={FROND_STEM} fill="none" stroke={m} strokeWidth="0.9" />
      {LEAFLETS.map((f, i) => (
        <g key={i}>
          <path d={`M0 ${f.y} q${-f.l * 0.6} -2 ${-f.l} -5 q${f.l * 0.5} 4 ${f.l} 5 Z`} fill="url(#yb-leaf)" />
          <path d={`M0 ${f.y} q${f.l * 0.6} -2 ${f.l} -5 q${-f.l * 0.5} 4 ${-f.l} 5 Z`} fill="url(#yb-leaf)" />
        </g>
      ))}
    </g>
  );
}

const Leaf = ({ s = 1, fill }: { s?: number; fill: string }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 9 C-8 2 -6 -8 0 -10 C6 -8 8 2 0 9 Z" fill={fill} />
    <path d="M0 8 V-8 M0 -2 L-3 -5 M0 2 L3 -1 M0 -5 L3 -7" stroke="#0a2a16" strokeWidth="0.6" fill="none" />
  </g>
);

const THEME: LuxeTheme = {
  id: "yb",
  pal: { top: "#0c3424", bot: "#010806", glow: "#7ae0a0", glowAt: ["50%", "8%"], metal: BRASS, ink: "#eef8e6", plate: "#062016" },
  win: ogiveWin(26, 194, 120, 28, 234),
  box: { x: 26, y: 28, w: 168, h: 206 },
  ring: RING,
  particle: "spark",
  font: "Playfair Display",
  dayWord: "jour",
  defs: () => (
    <linearGradient id="yb-leaf" x1="0" y1="0" x2="1" y2="1">
      <Stops s={[[0, "#9ae0a8"], [0.5, "#2f8a4c"], [1, "#0c3a1c"]]} />
    </linearGradient>
  ),
  deco: (m) => (
    <>
      {/* Nervures de la verriere : arcs de fer forge et rosaces */}
      <path d="M8 236 V124 C8 70 60 18 110 8" fill="none" stroke={m} strokeWidth="0.5" opacity="0.6" />
      <path d="M212 236 V124 C212 70 160 18 110 8" fill="none" stroke={m} strokeWidth="0.5" opacity="0.6" />
      <Mirror>
        {[150, 196].map((y) => (
          <g key={y} transform={`translate(14 ${y})`} fill="none" stroke={m} strokeWidth="0.55">
            <circle r="4.5" />
            <path d="M0 -4.5 V4.5 M-4.5 0 H4.5" opacity="0.7" />
          </g>
        ))}
        <g transform="translate(26 300) rotate(-28)">
          <Leaf s={1.1} fill="url(#yb-leaf)" />
        </g>
      </Mirror>
    </>
  ),
  emblem: () => <Leaf fill="url(#yb-leaf)" />,
  pip: (on, m) => (on ? <Leaf s={0.6} fill="url(#yb-leaf)" /> : <g opacity="0.5"><path d="M0 5.4 C-4.8 1.2 -3.6 -4.8 0 -6 C3.6 -4.8 4.8 1.2 0 5.4 Z" fill="#000" stroke={m} strokeWidth="0.6" /></g>),
  live: (m) => (
    <>
      {[
        [16, 286, -8],
        [204, 286, 8],
      ].map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <g className="lx-fx lx-sway" style={{ "--i": i, transformOrigin: "bottom center" } as CSSProperties}>
            <Frond m={m} />
          </g>
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function SerreDefs(): ReactElement {
  return <X.Defs />;
}

export function Serre({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
