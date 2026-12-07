import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { chamfer, starPts } from "./kit";
import { BRASS, Mirror, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Carte au tresor » (id timbre), refaite en cadre luxe le
// 2026-12-07 (avis 1/5 et 3/5). Encre de nuit et laiton : meridiens
// graves, rose des vents au fronton, route en pointilles qui se trace
// jusqu'a la croix, ancre en embleme, pieces d'or pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ROUTE = "M16 60 C6 90 22 110 12 136 C4 160 22 176 14 200 C8 222 20 240 30 290";

function Anchor({ m }: { m: string }) {
  return (
    <g fill="none" stroke={m} strokeWidth="1.3" strokeLinecap="round">
      <circle cx="0" cy="-7.5" r="2" />
      <path d="M0 -5.5 V8 M-5 -2.5 H5 M-7 3 C-6 8 -2 9 0 8.5 C2 9 6 8 7 3" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yc",
  pal: { top: "#0e1e34", bot: "#02050b", glow: "#d8a850", glowAt: ["80%", "90%"], metal: BRASS, ink: "#f6e6c0", plate: "#081426" },
  win: chamfer(26, 32, 168, 202, 16),
  box: { x: 26, y: 32, w: 168, h: 202 },
  particle: "spark",
  font: "IM Fell English SC",
  dayWord: "escale",
  deco: (m) => (
    <>
      {/* Meridiens et paralleles, tres discrets */}
      <g fill="none" stroke={m} strokeWidth="0.35" opacity="0.28">
        {[60, 100, 140, 180, 220, 260].map((y) => (
          <path key={y} d={`M4 ${y} Q12 ${y - 3} 22 ${y} M198 ${y} Q208 ${y - 3} 216 ${y}`} />
        ))}
      </g>
      {/* Rose des vents au fronton */}
      <g transform="translate(110 16)">
        <circle r="10" fill="none" stroke={m} strokeWidth="0.5" />
        <polygon points={starPts(0, 0, 4, 10, 2)} fill={m} />
        <polygon points={starPts(0, 0, 4, 6, 1.6, -Math.PI / 4)} fill={m} opacity="0.6" />
      </g>
      <Mirror>
        <path d="M44 16 H92 M44 19 H92" stroke={m} strokeWidth="0.5" opacity="0.7" />
      </Mirror>
      {/* Croix du tresor au bas de la route */}
      <g transform="translate(34 294)" stroke="#d8342a" strokeWidth="2" strokeLinecap="round">
        <path d="M-4 -4 L4 4 M4 -4 L-4 4" />
      </g>
      <path d={ROUTE} fill="none" stroke={m} strokeWidth="0.8" strokeDasharray="2 2.4" opacity="0.45" />
    </>
  ),
  emblem: (m) => <Anchor m={m} />,
  pip: (on, m) =>
    on ? (
      <g>
        <circle r="5" fill={m} />
        <circle r="3.3" fill="none" stroke="#6a4614" strokeWidth="0.5" />
      </g>
    ) : (
      <circle r="5" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />
    ),
  live: (m) => <path className="lx-fx lx-run" d={ROUTE} fill="none" stroke={m} strokeWidth="1.6" strokeLinecap="round" pathLength={1} strokeDasharray="0.06 0.94" />,
};

const X = makeLuxe(THEME);

export function TresorMapDefs(): ReactElement {
  return <X.Defs />;
}

export function TresorMap({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
