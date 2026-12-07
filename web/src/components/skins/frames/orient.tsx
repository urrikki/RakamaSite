import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { rrect } from "./kit";
import { GOLD, Mirror, makeLuxe, pipDiamond, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Orient-Express » (id annees-folles), refaite en cadre luxe le
// 2026-12-07 (avis 2/5 et 1/5). Art deco noir et or champagne : fenetre
// de wagon aux angles arrondis, eventail de rayons au fronton qui
// s'allument, filets paralleles sur les montants, roue de train en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const RAYS = Array.from({ length: 9 }, (_, i) => -160 + i * 17.5);

function Wheel({ m }: { m: string }) {
  return (
    <g>
      <circle r="9" fill="none" stroke={m} strokeWidth="1.4" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M0 0 V-8" stroke={m} strokeWidth="0.8" transform={`rotate(${i * 45})`} />
      ))}
      <circle r="2.4" fill={m} />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "qc",
  pal: { top: "#1a160e", bot: "#020201", glow: "#f2d27a", glowAt: ["50%", "0%"], metal: GOLD, ink: "#fff6dc", plate: "#100c06" },
  win: rrect(28, 34, 164, 200, 26),
  box: { x: 28, y: 34, w: 164, h: 200 },
  particle: "spark",
  font: "Limelight",
  dayWord: "gare",
  plate: "M18 240 H202 V282 H18 Z",
  deco: (m) => (
    <>
      {/* Filets paralleles Art deco */}
      <Mirror>
        {[7, 11, 15].map((x) => (
          <path key={x} d={`M${x} 60 V236`} stroke={m} strokeWidth="0.5" opacity="0.7" />
        ))}
        <path d="M5 58 H17 L11 50 Z" fill={m} />
        <path d="M18 240 L10 248 V274 L18 282" fill="none" stroke={m} strokeWidth="0.8" />
      </Mirror>
      <path d="M50 30 H170" stroke={m} strokeWidth="0.6" />
    </>
  ),
  emblem: (m) => <Wheel m={m} />,
  pip: (on, m) => pipDiamond(on, m),
  live: (m) => (
    <g transform="translate(110 28)">
      {RAYS.map((a, i) => (
        <path key={i} className="lx-fx lx-glow" style={{ "--i": Math.abs(i - 4) } as CSSProperties} d="M0 0 L0 -22" stroke={m} strokeWidth="1.2" transform={`rotate(${a + 90})`} />
      ))}
    </g>
  ),
};

const X = makeLuxe(THEME);

export function OrientDefs(): ReactElement {
  return <X.Defs />;
}

export function Orient({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
