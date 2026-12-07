import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, Mirror, archWin, arcPts, makeLuxe, pipDiamond, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Byzance » (id riso), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Sarcelle profonde et or : arche surhaussee bordee
// de quelques tesselles d'or (pas une mosaique pleine), silhouette de
// coupoles au trait sur les montants, coupole en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const TESSERAE = arcPts(110, 104, 96, 182, 358, 23);
const DOME = "M-9 6 V2 C-9 -5 -4 -8 0 -9 C4 -8 9 -5 9 2 V6 Z";

function Dome({ m, s = 1 }: { m: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d={DOME} fill="#0a2a2c" stroke={m} strokeWidth="0.9" />
      <path d="M0 -9 V-13 M-1.6 -11.6 H1.6" stroke={m} strokeWidth="0.8" />
      <path d="M-9 2 H9 M-4.5 2 V6 M0 2 V6 M4.5 2 V6" stroke={m} strokeWidth="0.5" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yr",
  pal: { top: "#063032", bot: "#010606", glow: "#e8b040", glowAt: ["50%", "0%"], metal: GOLD, ink: "#fff3d0", plate: "#042224" },
  win: archWin(26, 194, 104, 234),
  box: { x: 26, y: 22, w: 168, h: 212 },
  particle: "spark",
  font: "Cinzel",
  dayWord: "jour",
  deco: (m) => (
    <>
      {TESSERAE.map((t, i) => (
        <rect key={i} x={(t.x - 2.4).toFixed(2)} y={(t.y - 2.4).toFixed(2)} width="4.8" height="4.8" fill={i % 3 === 1 ? "#1a8a8a" : m} transform={`rotate(${(t.deg + 45).toFixed(1)} ${t.x.toFixed(2)} ${t.y.toFixed(2)})`} />
      ))}
      <Mirror>
        <g transform="translate(14 212)">
          <Dome m={m} />
        </g>
        <g transform="translate(14 176) scale(0.7)">
          <Dome m={m} />
        </g>
        <path d="M6 230 H22" stroke={m} strokeWidth="0.8" />
        {[120, 136, 152].map((y) => (
          <circle key={y} cx="14" cy={y} r="1.3" fill={m} />
        ))}
      </Mirror>
    </>
  ),
  emblem: (m) => <Dome m={m} />,
  pip: (on, m) => pipDiamond(on, m),
  live: () => (
    <>
      {TESSERAE.filter((_, i) => i % 5 === 2).map((t, i) => (
        <g key={i} transform={`translate(${t.x.toFixed(2)} ${t.y.toFixed(2)})`}>
          <path className="lx-fx lx-pop" style={{ "--i": i * 2 } as CSSProperties} d="M0 -3.6 Q0.5 -0.5 3.6 0 Q0.5 0.5 0 3.6 Q-0.5 0.5 -3.6 0 Q-0.5 -0.5 0 -3.6 Z" fill="#fff6d0" />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function ByzanceDefs(): ReactElement {
  return <X.Defs />;
}

export function Byzance({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
