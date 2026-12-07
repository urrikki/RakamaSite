import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { makeLuxe, type LuxeTheme } from "./luxe";
import "./arcade.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Borne d'arcade » (id pixel), refaite apres les avis du 2026-12-07
// (1/5 et 3/5). Cadre luxe : nuit violette, chrome neon rose et cyan,
// ecran bombe, rangees d'ampoules qui chassent sur les montants,
// manette et boutons au trait, vies en coeurs de pixels pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M40 34 Q110 25 180 34 Q194 36 194 50 V220 Q194 232 180 234 Q110 241 40 234 Q26 232 26 220 V50 Q26 36 40 34 Z";
/** Ampoules des montants */
const BULBS = Array.from({ length: 11 }, (_, i) => 58 + i * 17);
/** Coeur en pixels (grille de 1.4 u) */
const HEART_PX = [
  [-2, -2], [-1, -2], [1, -2], [2, -2],
  [-3, -1], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [3, -1],
  [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0],
  [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1],
  [-1, 2], [0, 2], [1, 2],
  [0, 3],
];
/** Etoile en pixels */
const STAR_PX = [
  [0, -4], [0, -3], [-1, -2], [0, -2], [1, -2],
  [-4, -1], [-3, -1], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [3, -1], [4, -1],
  [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
  [-2, 1], [-1, 1], [1, 1], [2, 1],
  [-3, 2], [-2, 2], [2, 2], [3, 2],
];

function Px({ cells, s, fill }: { cells: number[][]; s: number; fill: string }) {
  return (
    <g fill={fill}>
      {cells.map(([x, y], i) => (
        <rect key={i} x={x * s - s / 2} y={y * s - s / 2} width={s + 0.05} height={s + 0.05} />
      ))}
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "xa",
  pal: {
    top: "#24084a",
    bot: "#04010a",
    glow: "#ff2fd8",
    glowAt: ["50%", "96%"],
    metal: [[0, "#5a1a8a"], [0.2, "#ff7af0"], [0.36, "#fff0ff"], [0.52, "#b24ae0"], [0.7, "#7af4ff"], [0.86, "#3a1a7a"], [1, "#e08aff"]],
    ink: "#fde6ff",
    plate: "#12042a",
  },
  win: WIN,
  box: { x: 26, y: 26, w: 168, h: 214 },
  particle: "pixel",
  font: "Orbitron",
  dayWord: "niveau",
  deco: (m, p) => (
    <>
      {/* Sol en perspective sous l'ecran, de chaque cote */}
      <g stroke="#ff4fe0" strokeWidth="0.45" opacity="0.55">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M8 ${288 + i * 4.2} H50 M170 ${288 + i * 4.2} H212`} />
        ))}
        {[-3, -1, 1, 3].map((k) => (
          <path key={k} d={`M${29 + k * 3} 287 L${29 + k * 7} 303 M${191 + k * 3} 287 L${191 + k * 7} 303`} />
        ))}
      </g>
      {/* Bandeau du fronton entre les medaillons */}
      <path d="M48 9 H172 L166 20 H54 Z" fill={p.plate} stroke={m} strokeWidth="0.9" />
      <text x="110" y="17.4" textAnchor="middle" fontFamily="'Press Start 2P', monospace" fontSize="5.6" fill={p.ink} letterSpacing="0.6">
        INSERT COIN
      </text>
      {/* Gorges des rangees d'ampoules */}
      {[13, 207].map((x) => (
        <rect key={x} x={x - 4.5} y="50" width="9" height="188" rx="4.5" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />
      ))}
    </>
  ),
  emblem: (m) => <Px cells={STAR_PX} s={2} fill={m} />,
  pip: (on) => (on ? <Px cells={HEART_PX} s={1.4} fill="#ff3fb0" /> : <g opacity="0.55"><Px cells={HEART_PX} s={1.4} fill="#3a1a4a" /></g>),
  live: () => (
    <>
      {[13, 207].map((x, side) =>
        BULBS.map((y, i) => (
          <circle key={`${x}-${y}`} className="lx-fx xa-bulb" style={{ "--i": side ? i : BULBS.length - 1 - i } as CSSProperties} cx={x} cy={y} r="2.6" />
        )),
      )}
    </>
  ),
};

const X = makeLuxe(THEME);

export function ArcadeDefs(): ReactElement {
  return <X.Defs />;
}

export function Arcade({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
