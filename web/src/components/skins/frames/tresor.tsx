import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops } from "./kit";
import { makeLuxe, type LuxeTheme } from "./luxe";
import "./tresor.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tresor des rois » (id epiphanie), refaite apres les avis du
// 2026-12-07 (2/5 et 1/5). Cadre luxe : pourpre royal et or, fenetre en
// ogive, couronne au sommet, cabochons sertis le long de l'anneau,
// fleurs de lys sur les montants. Les pierres lancent des eclats.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M26 234 V124 Q26 54 110 30 Q194 54 194 124 V234 Z";
/** Anneau gradue, interrompu sous la couronne */
const RING = "M14 236 V122 Q14 52 84 22 M136 22 Q206 52 206 122 V236";
const GEMS: { x: number; y: number; c: string }[] = [
  { x: 14, y: 156, c: "r" },
  { x: 14, y: 204, c: "b" },
  { x: 206, y: 156, c: "r" },
  { x: 206, y: 204, c: "b" },
  { x: 20, y: 92, c: "g" },
  { x: 200, y: 92, c: "g" },
  { x: 50, y: 46, c: "b" },
  { x: 170, y: 46, c: "b" },
];
const LYS = "M0 -9 C3.4 -6 3.4 -2 0 1.5 C-3.4 -2 -3.4 -6 0 -9 Z";
const LYS_CURL = "M0 1.5 C3 -3.5 8.5 -3 8 1.5 C7.6 4.6 4 4.4 3 2.4 M0 1.5 C-3 -3.5 -8.5 -3 -8 1.5 C-7.6 4.6 -4 4.4 -3 2.4";

function Gem({ x, y, c, r = 4.2 }: { x: number; y: number; c: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 1.6} fill="url(#xt-metal)" />
      <circle r={r} fill={`url(#xt-gem-${c})`} />
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.38} ry={r * 0.24} fill="#fff" opacity="0.75" />
    </g>
  );
}

function Crown({ m }: { m: string }) {
  return (
    <g>
      <path d="M-17 6 L-19 -7 L-9.5 -0.5 L0 -11 L9.5 -0.5 L19 -7 L17 6 Z" fill={m} stroke="#3a1a04" strokeWidth="0.6" />
      <rect x="-17.5" y="4.5" width="35" height="5" rx="1" fill={m} stroke="#3a1a04" strokeWidth="0.6" />
      {[-19, 0, 19].map((x, i) => (
        <circle key={x} cx={x} cy={i === 1 ? -11 : -7} r="1.8" fill={m} stroke="#3a1a04" strokeWidth="0.4" />
      ))}
      <circle cx="0" cy="7" r="1.6" fill="url(#xt-gem-r)" />
      <circle cx="-9" cy="7" r="1.2" fill="url(#xt-gem-b)" />
      <circle cx="9" cy="7" r="1.2" fill="url(#xt-gem-b)" />
    </g>
  );
}

const GEM_COL: Record<string, [string, string, string]> = {
  r: ["#ff8a9a", "#c8102e", "#4a0410"],
  b: ["#9ac8ff", "#1a4ec8", "#06143a"],
  g: ["#a8f0b8", "#169a4a", "#03301a"],
};

const THEME: LuxeTheme = {
  id: "xt",
  pal: {
    top: "#3a0a3c",
    bot: "#0a020c",
    glow: "#ffb83a",
    glowAt: ["50%", "12%"],
    metal: [[0, "#6b4a10"], [0.2, "#d9a93a"], [0.34, "#fff3b8"], [0.5, "#b8862a"], [0.7, "#f2d27a"], [0.86, "#7a5414"], [1, "#e0b860"]],
    ink: "#ffe9b0",
    plate: "#24062a",
  },
  win: WIN,
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: RING,
  particle: "spark",
  font: "Cinzel",
  dayWord: "jour",
  defs: () => (
    <>
      {Object.entries(GEM_COL).map(([k, [a, b, c]]) => (
        <radialGradient key={k} id={`xt-gem-${k}`} cx="38%" cy="34%" r="70%">
          <Stops s={[[0, a], [0.45, b], [1, c]]} />
        </radialGradient>
      ))}
    </>
  ),
  deco: (m) => (
    <>
      {/* Damas grave sur le fond : losanges tres discrets */}
      <g stroke={m} strokeWidth="0.35" opacity="0.18" fill="none">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M4 ${44 + i * 40} L${16} ${64 + i * 40} L4 ${84 + i * 40} M216 ${44 + i * 40} L${204} ${64 + i * 40} L216 ${84 + i * 40}`} />
        ))}
      </g>
      {/* Fleurs de lys sur les montants */}
      {[1, -1].map((s) => (
        <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined}>
          <g transform="translate(14 180)">
            <path d={LYS} fill={m} />
            <path d={LYS_CURL} fill="none" stroke={m} strokeWidth="1" strokeLinecap="round" />
            <rect x="-5" y="3.6" width="10" height="1.6" fill={m} />
          </g>
        </g>
      ))}
      {GEMS.map((g, i) => (
        <Gem key={i} {...g} />
      ))}
      {/* Couronne au sommet de l'ogive */}
      <g transform="translate(110 15) scale(0.92)">
        <Crown m={m} />
      </g>
    </>
  ),
  emblem: (m) => (
    <g transform="translate(0 1) scale(0.5)">
      <Crown m={m} />
    </g>
  ),
  pip: (on, m) =>
    on ? (
      <g>
        <path d="M0 -6 L5 -1.5 L0 6 L-5 -1.5 Z" fill="url(#xt-gem-r)" stroke={m} strokeWidth="0.8" />
        <path d="M-5 -1.5 H5 M-2 -1.5 L0 -6 L2 -1.5 L0 6 Z" fill="none" stroke="#ffd0d8" strokeWidth="0.35" opacity="0.7" />
      </g>
    ) : (
      <path d="M0 -6 L5 -1.5 L0 6 L-5 -1.5 Z" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />
    ),
  live: () => (
    <>
      {GEMS.map((g, i) => (
        <g key={i} transform={`translate(${g.x - 1.5} ${g.y - 1.8})`}>
          <path className="lx-fx xt-glint" style={{ "--i": i } as CSSProperties} d="M0 -5 Q0.6 -0.6 5 0 Q0.6 0.6 0 5 Q-0.6 0.6 -5 0 Q-0.6 -0.6 0 -5 Z" fill="#fff" />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function TresorDefs(): ReactElement {
  return <X.Defs />;
}

export function Tresor({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
