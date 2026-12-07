import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops } from "./kit";
import { COPPER, archWin, arcPts, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Fete « Foret d'automne » (id thanksgiving), refaite en cadre luxe le
// 2026-12-07 (avis 2/5 et 2/5). Brun bordeaux et cuivre : guirlande de
// feuilles de chene et de glands le long de l'arche, feuilles qui
// tombent sur les montants, feuille d'erable en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const OAK = "M0 0 C-2 -2 -4 -2 -3 -4 C-5 -5 -5 -7 -3 -7 C-5 -9 -3 -11 -1 -10 C-1 -12 1 -12 1 -10 C3 -11 5 -9 3 -7 C5 -7 5 -5 3 -4 C4 -2 2 -2 0 0 Z";
const MAPLE = "M0 9 V3 L-6 5 L-5 2 L-10 -2 L-7 -3 L-8 -8 L-4 -6 L-3 -9 L-1 -6 L0 -11 L1 -6 L3 -9 L4 -6 L8 -8 L7 -3 L10 -2 L5 2 L6 5 L0 3";
const GARLAND = arcPts(110, 112, 96, 184, 356, 15);
const FALL = [[12, 50], [208, 64], [10, 120], [210, 140], [14, 186]];
const LEAF_COL = ["#d8641a", "#b8281a", "#e8a020", "#8a3a10"];

function Acorn() {
  return (
    <g>
      <ellipse cy="1.4" rx="2" ry="2.6" fill="#a8702a" />
      <path d="M-2.6 -0.4 C-2.6 -3 2.6 -3 2.6 -0.4 Z" fill="#5a3a1a" />
      <path d="M0 -2.6 V-4" stroke="#5a3a1a" strokeWidth="0.6" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "qd",
  pal: { top: "#3a140a", bot: "#060201", glow: "#ff8a2a", glowAt: ["50%", "100%"], metal: COPPER, ink: "#fff0dc", plate: "#240a06" },
  win: archWin(26, 194, 112, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  particle: "spark",
  font: "Playfair Display",
  dayWord: "jour",
  defs: () => (
    <linearGradient id="qd-leaf" x1="0" y1="0" x2="1" y2="1">
      <Stops s={[[0, "#ffb050"], [0.5, "#d8501a"], [1, "#6a1a08"]]} />
    </linearGradient>
  ),
  deco: (m) => (
    <>
      {GARLAND.map((p, i) => (
        <g key={i} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${(p.deg + 90).toFixed(1)})`}>
          {i % 3 === 1 ? <Acorn /> : <path d={OAK} fill={LEAF_COL[i % 4]} stroke={m} strokeWidth="0.35" transform={`scale(1.15) rotate(${i % 2 ? 30 : -30})`} />}
        </g>
      ))}
    </>
  ),
  emblem: () => <path d={MAPLE} fill="url(#qd-leaf)" stroke="#ffd2a0" strokeWidth="0.5" strokeLinejoin="round" />,
  pip: (on, m) => <path d={MAPLE} transform="scale(0.5)" fill={on ? "url(#qd-leaf)" : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="1" strokeLinejoin="round" />,
  live: () => (
    <>
      {FALL.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className="lx-fx lx-fall" style={{ "--i": i } as CSSProperties} d={OAK} fill={LEAF_COL[i % 4]} />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function AutomneDefs(): ReactElement {
  return <X.Defs />;
}

export function Automne({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
