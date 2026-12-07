import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops } from "./kit";
import { makeLuxe, type LuxeTheme } from "./luxe";
import "./glace.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Palais de glace » (id givre), refaite apres les avis du 2026-12-07
// (1/5 et 1/5). Cadre luxe : nuit polaire bleu profond et argent,
// fenetre en ogive facettee comme un cristal, eclats de glace aux coins,
// lignes de facettes qui rayonnent, grands flocons au trait qui tournent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M26 234 V104 L52 62 L84 36 L110 28 L136 36 L168 62 L194 104 V234 Z";
const RING = "M14 236 V100 L42 54 L80 22 L110 13 L140 22 L178 54 L206 100 V236";
/** Sommets de la fenetre, d'ou partent les facettes */
const VERTS: [number, number][] = [[26, 104], [52, 62], [84, 36], [110, 28], [136, 36], [168, 62], [194, 104]];
const EDGE: [number, number][] = [[4, 92], [4, 40], [60, 4], [110, 4], [160, 4], [216, 40], [216, 92]];

/** Flocon a 6 branches au trait, rayon r */
function flake(r: number): string {
  const arm = `M0 0 V${-r} M0 ${-r * 0.55} L${-r * 0.24} ${-r * 0.78} M0 ${-r * 0.55} L${r * 0.24} ${-r * 0.78} M0 ${-r * 0.3} L${-r * 0.16} ${-r * 0.44} M0 ${-r * 0.3} L${r * 0.16} ${-r * 0.44}`;
  return arm;
}
function Flake({ r, stroke, w }: { r: number; stroke: string; w: number }) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d={flake(r)} transform={`rotate(${a})`} />
      ))}
      <polygon points={Array.from({ length: 6 }, (_, i) => `${(r * 0.18 * Math.cos((i * Math.PI) / 3)).toFixed(2)},${(r * 0.18 * Math.sin((i * Math.PI) / 3)).toFixed(2)}`).join(" ")} />
    </g>
  );
}

/** Eclat de glace : prisme a deux faces (clair a gauche, sombre a droite) */
function Shard({ x, y, h, w, a }: { x: number; y: number; h: number; w: number; a: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d={`M0 0 L${-w} ${-h * 0.55} L0 ${-h} Z`} fill="url(#xg-ice-a)" />
      <path d={`M0 0 L${w} ${-h * 0.55} L0 ${-h} Z`} fill="url(#xg-ice-b)" />
      <path d={`M0 0 L${-w} ${-h * 0.55} L0 ${-h} L${w} ${-h * 0.55} Z`} fill="none" stroke="#e6f6ff" strokeWidth="0.45" opacity="0.8" />
    </g>
  );
}

const SHARDS = [
  { x: 14, y: 304, h: 46, w: 7, a: 8 },
  { x: 24, y: 306, h: 30, w: 5, a: 26 },
  { x: 6, y: 300, h: 26, w: 4, a: -10 },
];

const THEME: LuxeTheme = {
  id: "xg",
  pal: {
    top: "#0a2442",
    bot: "#010308",
    glow: "#3aa8e0",
    glowAt: ["50%", "30%"],
    metal: [[0, "#4a5a6c"], [0.2, "#cfe2f2"], [0.36, "#ffffff"], [0.52, "#8ea6bc"], [0.7, "#e8f4ff"], [0.86, "#5c6e82"], [1, "#b8cde0"]],
    ink: "#e6f6ff",
    plate: "#061629",
  },
  win: WIN,
  box: { x: 26, y: 28, w: 168, h: 206 },
  ring: RING,
  particle: "flake",
  font: "Cinzel",
  dayWord: "nuit",
  defs: () => (
    <>
      <linearGradient id="xg-ice-a" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f4fbff"], [0.5, "#9fd8f4"], [1, "#3a7aa8"]]} />
      </linearGradient>
      <linearGradient id="xg-ice-b" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#5aa6d4"], [0.6, "#1c5684"], [1, "#0a2440"]]} />
      </linearGradient>
    </>
  ),
  deco: (m) => (
    <>
      {/* Facettes qui rayonnent depuis les sommets de la fenetre */}
      <g stroke={m} strokeWidth="0.45" opacity="0.55">
        {VERTS.map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} L${EDGE[i][0]} ${EDGE[i][1]}`} />
        ))}
      </g>
      {/* Grands flocons au trait sur les montants */}
      {[1, -1].map((s) => (
        <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined}>
          <g transform="translate(13 214)" opacity="0.7">
            <Flake r={5.5} stroke={m} w={0.6} />
          </g>
          {SHARDS.map((sh, i) => (
            <Shard key={i} {...sh} />
          ))}
        </g>
      ))}
      {/* Givre en dentelle sous la fenetre */}
      <path d="M30 236 Q40 231 50 236 T70 236 T90 236 T110 236 T130 236 T150 236 T170 236 T190 236" fill="none" stroke={m} strokeWidth="0.6" opacity="0.8" />
    </>
  ),
  emblem: (m) => <Flake r={9} stroke={m} w={1.1} />,
  pip: (on, m, p) => (
    <>
      <polygon points="0,-6 5.2,-3 5.2,3 0,6 -5.2,3 -5.2,-3" fill={on ? m : "#000"} opacity={on ? 1 : 0.45} stroke={m} strokeWidth="0.6" />
      {on && <path d="M0 -6 L0 6 M-5.2 -3 L5.2 3 M5.2 -3 L-5.2 3" stroke={p.plate} strokeWidth="0.4" opacity="0.6" />}
    </>
  ),
  live: (m) => (
    <>
      {/* Deux flocons qui tournent lentement sur les montants */}
      <g transform="translate(14 168)">
        <g className="lx-fx xg-spin">
          <Flake r={9} stroke={m} w={0.9} />
        </g>
      </g>
      <g transform="translate(206 168)">
        <g className="lx-fx xg-spin rev">
          <Flake r={9} stroke={m} w={0.9} />
        </g>
      </g>
      {/* Eclat de lumiere qui court sur les facettes */}
      <path className="lx-fx xg-glint" d={RING} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" pathLength={1} strokeDasharray="0.04 0.96" />
    </>
  ),
};

const X = makeLuxe(THEME);

export function GlaceDefs(): ReactElement {
  return <X.Defs />;
}

export function Glace({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
