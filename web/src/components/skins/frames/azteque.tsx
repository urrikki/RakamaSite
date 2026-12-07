import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops, starPts } from "./kit";
import { GOLD, Mirror, makeLuxe, stepWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Azteque » (id broderie), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Obsidienne, jade et or : fenetre a gradins de
// pyramide, une seule grecque en escalier sur les montants, pierre du
// soleil qui tourne au fronton, jades pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const JADE = "#2ac08a";
/** Grecque en escalier (un motif, repete le long du montant) */
const FRET = Array.from({ length: 8 }, (_, i) => {
  const y = 60 + i * 22;
  return `M8 ${y} H18 V${y + 8} H12 V${y + 4} H15`;
}).join(" ");

function SunStone({ m }: { m: string }) {
  return (
    <g>
      <polygon points={starPts(0, 0, 8, 11, 7.6)} fill={m} />
      <circle r="7.6" fill="#0a1a14" stroke={m} strokeWidth="0.7" />
      <circle r="4.6" fill="none" stroke={m} strokeWidth="0.6" />
      <circle r="2" fill={JADE} />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "qb",
  pal: { top: "#0a2a22", bot: "#010403", glow: "#e8b040", glowAt: ["50%", "0%"], metal: GOLD, ink: "#fff0c8", plate: "#06201a" },
  win: stepWin(26, 194, 100, 234, 4, 13, 16),
  box: { x: 26, y: 36, w: 168, h: 198 },
  particle: "spark",
  font: "Cinzel",
  dayWord: "soleil",
  defs: () => (
    <radialGradient id="qb-jade" cx="36%" cy="32%" r="70%">
      <Stops s={[[0, "#b0ffd8"], [0.5, JADE], [1, "#04402a"]]} />
    </radialGradient>
  ),
  deco: (m) => (
    <Mirror>
      <path d={FRET} fill="none" stroke={m} strokeWidth="1" />
      <circle cx="13" cy="250" r="3.4" fill="url(#qb-jade)" stroke={m} strokeWidth="0.6" />
    </Mirror>
  ),
  emblem: (m) => <SunStone m={m} />,
  pip: (on, m) => (on ? <circle r="4.4" fill="url(#qb-jade)" stroke={m} strokeWidth="0.8" /> : <circle r="4.2" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />),
  live: (m) => (
    <g transform="translate(110 18) scale(1.1)">
      <g className="lx-fx lx-spin" style={{ "--i": 0, animationDuration: "40s" } as CSSProperties}>
        <SunStone m={m} />
      </g>
    </g>
  ),
};

const X = makeLuxe(THEME);

export function AztequeDefs(): ReactElement {
  return <X.Defs />;
}

export function Azteque({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
