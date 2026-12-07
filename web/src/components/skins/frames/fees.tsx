import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { GOLD, Mirror, makeLuxe, ogiveWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Bois des fees » (id origami), refaite en cadre luxe le
// 2026-12-07 (avis 1/5 et 1/5). Sous-bois violet nuit et or : ogive de
// branches entrelacees, champignons et feuilles au trait, lucioles qui
// s'allument tour a tour, papillon en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const GLOW = "#d8ff7a";
const FIREFLIES = [[12, 70], [208, 92], [16, 128], [204, 160], [10, 196], [210, 214], [40, 22], [180, 24]];
const BRANCH = "M14 300 C6 260 22 230 12 196 C4 168 20 140 14 110 C10 84 22 62 40 44";

function Butterfly({ fill, m, s = 1 }: { fill: string; m: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 0 C-4 -9 -11 -9 -10 -3 C-9 1 -4 1 0 0 Z M0 0 C4 -9 11 -9 10 -3 C9 1 4 1 0 0 Z" fill={fill} stroke={m} strokeWidth="0.5" />
      <path d="M0 0 C-3 3 -8 7 -6 9 C-3 9 -1 4 0 0 Z M0 0 C3 3 8 7 6 9 C3 9 1 4 0 0 Z" fill={fill} stroke={m} strokeWidth="0.5" opacity="0.85" />
      <path d="M0 -4 V6" stroke={m} strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

function Mushroom({ m }: { m: string }) {
  return (
    <g>
      <path d="M-1.6 0 H1.6 L1.2 -6 H-1.2 Z" fill="#f0e6d0" stroke={m} strokeWidth="0.4" />
      <path d="M-7 -6 C-7 -12 7 -12 7 -6 Z" fill="#b8142a" stroke={m} strokeWidth="0.5" />
      <circle cx="-3" cy="-8.4" r="0.9" fill="#fff" />
      <circle cx="2" cy="-9.4" r="0.8" fill="#fff" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yy",
  pal: { top: "#1e1036", bot: "#030208", glow: "#7ae0a0", glowAt: ["50%", "100%"], metal: GOLD, ink: "#f6f0ff", plate: "#140a26" },
  win: ogiveWin(26, 194, 124, 30, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  particle: "spark",
  font: "IM Fell English SC",
  dayWord: "lune",
  deco: (m) => (
    <>
      <Mirror>
        <path d={BRANCH} fill="none" stroke="#3a2a1a" strokeWidth="2.6" strokeLinecap="round" />
        <path d={BRANCH} fill="none" stroke={m} strokeWidth="0.6" strokeLinecap="round" />
        {[[16, 230, -30], [10, 170, 30], [18, 120, -20]].map(([x, y, a]) => (
          <path key={y} d="M0 0 C-3 -3 -3 -8 0 -10 C3 -8 3 -3 0 0 Z" fill="#2f6a4a" stroke={m} strokeWidth="0.4" transform={`translate(${x} ${y}) rotate(${a})`} />
        ))}
        <g transform="translate(36 300)">
          <Mushroom m={m} />
        </g>
      </Mirror>
    </>
  ),
  emblem: (m) => <Butterfly fill="#9a6aff" m={m} />,
  pip: (on, m) => (on ? <g><circle r="5" fill={GLOW} opacity="0.2" /><circle r="2.6" fill={GLOW} /></g> : <circle r="2.6" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />),
  live: () => (
    <>
      {FIREFLIES.map(([x, y], i) => (
        <circle key={i} className="lx-fx lx-blink" style={{ "--i": i, filter: `drop-shadow(0 0 2px ${GLOW})` } as CSSProperties} cx={x} cy={y} r="1.6" fill={GLOW} />
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function FeesDefs(): ReactElement {
  return <X.Defs />;
}

export function Fees({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
