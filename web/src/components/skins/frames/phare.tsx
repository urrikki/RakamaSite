import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Stops, starPts } from "./kit";
import { makeLuxe, type LuxeTheme } from "./luxe";
import "./phare.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Phare » (id chandeleur), refaite apres les avis du 2026-12-07
// (1/5 et 1/5). Cadre luxe : nuit marine et laiton. Fenetre en dome de
// lanterne, vagues gravees au pied, rose des vents en embleme.
// Signature : le faisceau du phare tourne et balaie le cadre
// (jamais l'image : il est decoupe hors de la fenetre).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M26 234 V104 Q26 68 60 56 Q94 46 110 28 Q126 46 160 56 Q194 68 194 104 V234 Z";
const RING = "M14 236 V102 Q14 58 54 44 M166 44 Q206 58 206 102 V236";

/** Vague gravee (motif qui se repete) */
const WAVE = "c4 -4 8 -4 12 0 c-3 -1 -5 0 -6 2 c4 -3 8 -2 10 1";

function Compass({ m, r }: { m: string; r: number }) {
  return (
    <g>
      <polygon points={starPts(0, 0, 4, r, r * 0.22)} fill={m} />
      <polygon points={starPts(0, 0, 4, r * 0.62, r * 0.16, -Math.PI / 2 + Math.PI / 4)} fill={m} opacity="0.75" />
      <circle r={r * 0.16} fill="#071a2c" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "xp",
  pal: {
    top: "#0c2238",
    bot: "#01040a",
    glow: "#b8862a",
    glowAt: ["50%", "4%"],
    metal: [[0, "#5a3a10"], [0.2, "#d8a850"], [0.36, "#fff0b8"], [0.52, "#a87a2a"], [0.7, "#f0cc78"], [0.86, "#6a4614"], [1, "#c89848"]],
    ink: "#fff0c8",
    plate: "#071a2c",
  },
  win: WIN,
  box: { x: 26, y: 28, w: 168, h: 206 },
  ring: RING,
  particle: "star",
  font: "Playfair Display",
  dayWord: "quart",
  defs: () => (
    <>
      <linearGradient id="xp-beam" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "rgba(255,236,170,0)"], [0.5, "rgba(255,236,170,0.32)"], [1, "rgba(255,236,170,0)"]]} />
      </linearGradient>
      <clipPath id="xp-out">
        <path d={`${FULL} ${WIN}`} clipRule="evenodd" />
      </clipPath>
    </>
  ),
  deco: (m) => (
    <>
      {/* Lanterne au sommet du dome */}
      <g transform="translate(110 20)">
        <path d="M-5 6 L-3 -4 H3 L5 6 Z" fill="#ffe9a0" opacity="0.9" />
        <path d="M-6 -4 L0 -10 L6 -4 Z M-7 6 H7" fill={m} stroke={m} strokeWidth="1" />
        <path d="M-3 -4 V6 M3 -4 V6" stroke={m} strokeWidth="0.6" />
      </g>
      {/* Vagues gravees sur les montants, de plus en plus serrees vers le bas */}
      {[1, -1].map((s) => (
        <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined} fill="none" stroke={m} strokeWidth="0.6" strokeLinecap="round">
          {[150, 168, 184, 198, 210, 220, 229].map((y, i) => (
            <path key={y} d={`M${5 + (i % 2) * 4} ${y} ${WAVE}`} opacity={0.45 + i * 0.07} />
          ))}
        </g>
      ))}
      {/* Cordage le long du dome */}
      <path d="M18 104 Q18 62 54 50" fill="none" stroke={m} strokeWidth="1.6" strokeDasharray="2 1.2" opacity="0.8" />
      <path d="M202 104 Q202 62 166 50" fill="none" stroke={m} strokeWidth="1.6" strokeDasharray="2 1.2" opacity="0.8" />
    </>
  ),
  emblem: (m) => <Compass m={m} r={10.5} />,
  pip: (on, m) =>
    on ? (
      <g>
        <circle r="5.6" fill="#ffd56a" opacity="0.25" />
        <circle r="3.4" fill="#fff0b8" stroke={m} strokeWidth="0.8" />
      </g>
    ) : (
      <circle r="3.4" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />
    ),
  live: () => (
    <g clipPath="url(#xp-out)">
      <g className="lx-fx xp-beam">
        <path d="M110 20 L330 -40 L330 80 Z" fill="url(#xp-beam)" />
        <path d="M110 20 L-110 80 L-110 -40 Z" fill="url(#xp-beam)" opacity="0.6" />
      </g>
    </g>
  ),
};

const X = makeLuxe(THEME);

export function PhareDefs(): ReactElement {
  return <X.Defs />;
}

export function Phare({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
