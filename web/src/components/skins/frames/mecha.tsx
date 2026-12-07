import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { chamfer } from "./kit";
import { makeLuxe, type LuxeTheme } from "./luxe";
import "./mecha.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Mecha » (id neon), refaite apres les avis du 2026-12-07
// (1/5 et 2/5). Cadre luxe : acier sombre et acier poli, accents orange
// de cockpit. Fenetre octogonale, crochets de visee aux angles, lignes
// de panneaux et rivets, bandes de danger, cellules d'energie pour le jour.
// Signature : un balayage radar descend le long des montants.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = chamfer(26, 30, 168, 204, 22);
const RING = "M14 236 V50 M206 50 V236";
const ORANGE = "#ff8a1e";
/** Rivets le long du bord */
const RIVETS = [60, 96, 132, 168, 204].flatMap((y) => [[9, y], [211, y]]);

const THEME: LuxeTheme = {
  id: "xm",
  pal: {
    top: "#1a2330",
    bot: "#020305",
    glow: "#ff6a10",
    glowAt: ["50%", "104%"],
    metal: [[0, "#2a323c"], [0.2, "#9aa8b6"], [0.36, "#eef4fa"], [0.52, "#5e6a78"], [0.7, "#c4d0dc"], [0.86, "#323a44"], [1, "#8894a2"]],
    ink: "#ffd9a8",
    plate: "#0b0f15",
  },
  win: WIN,
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: RING,
  particle: "ember",
  font: "Orbitron",
  dayWord: "mission",
  plate: "M22 240 H198 L204 248 V274 L198 282 H22 L16 274 V248 Z",
  deco: (m) => (
    <>
      {/* Lignes de panneaux du blindage */}
      <g stroke="#000" strokeWidth="1" opacity="0.55" fill="none">
        <path d="M4 130 H22 M4 186 H22 M198 130 H216 M198 186 H216 M60 4 V20 M160 4 V20" />
      </g>
      <g stroke={m} strokeWidth="0.4" opacity="0.5" fill="none">
        <path d="M4 131.2 H22 M4 187.2 H22 M198 131.2 H216 M198 187.2 H216 M61.2 4 V20 M161.2 4 V20" />
      </g>
      {RIVETS.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="1.7" fill={m} />
          <circle cx={x - 0.4} cy={y - 0.4} r="0.6" fill="#fff" opacity="0.7" />
        </g>
      ))}
      {/* Crochets de visee aux angles de la fenetre */}
      <g stroke={ORANGE} strokeWidth="1.3" fill="none" strokeLinecap="square">
        <path d="M34 62 V44 L48 32 H62" />
        <path d="M186 62 V44 L172 32 H158" />
        <path d="M34 200 V220 L48 230" />
        <path d="M186 200 V220 L172 230" />
      </g>
      {/* Bandes de danger en bas */}
      {[1, -1].map((s) => (
        <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined}>
          <rect x="10" y="287" width="36" height="12" rx="1" fill="#14181e" stroke={m} strokeWidth="0.6" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${12 + i * 7.4} 298 L${17 + i * 7.4} 288 H${20.6 + i * 7.4} L${15.6 + i * 7.4} 298 Z`} fill={ORANGE} opacity="0.85" />
          ))}
        </g>
      ))}
      {/* Inscription de serie au fronton */}
      <text x="110" y="17.5" textAnchor="middle" fontFamily="Orbitron, sans-serif" fontWeight="700" fontSize="6" fill={ORANGE} letterSpacing="1.4">
        UNIT-07 · ONLINE
      </text>
    </>
  ),
  emblem: (m) => (
    <g fill="none" stroke={m} strokeWidth="1.1">
      <circle r="7.5" />
      <circle r="2.4" fill={ORANGE} stroke="none" />
      <path d="M0 -11 V-5 M0 5 V11 M-11 0 H-5 M5 0 H11" />
    </g>
  ),
  pip: (on, m) => <path d="M-4 5 L-1 -5 H5 L2 5 Z" fill={on ? ORANGE : "#000"} opacity={on ? 1 : 0.55} stroke={on ? "#ffd0a0" : m} strokeWidth="0.5" />,
  live: () => (
    <>
      {[14, 206].map((x) => (
        <g key={x} className="lx-fx xm-scan">
          <rect x={x - 6} y="40" width="12" height="2" fill={ORANGE} opacity="0.9" />
          <rect x={x - 6} y="34" width="12" height="6" fill={ORANGE} opacity="0.25" />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function MechaDefs(): ReactElement {
  return <X.Defs />;
}

export function Mecha({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
