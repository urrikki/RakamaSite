import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops, starPts } from "./kit";
import { archWin, makeLuxe, type LuxeTheme } from "./luxe";
import "./noel.css";

// ─────────────────────────────────────────────────────────────
// Fete « Noel », refaite apres les avis du 2026-12-07 (2/5 et 2/5).
// Cadre luxe : nuit vert sapin, or et velours rouge, fenetre en plein
// cintre couronnee de houx, guirlande lumineuse qui clignote le long
// de l'arche, noeud de ruban au sommet, boules de Noel pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = archWin(26, 194, 112, 234);
/** Points de la couronne de houx, le long de l'arc exterieur (rayon 96) */
const HOLLY = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI + (i / 12) * Math.PI;
  return { x: 110 + 97 * Math.cos(a), y: 112 + 97 * Math.sin(a), a: (a * 180) / Math.PI };
});
/** Ampoules de la guirlande, entre les feuilles */
const LIGHTS = HOLLY.slice(0, -1).map((_, i) => {
  const a = Math.PI + ((i + 0.5) / 12) * Math.PI;
  return { x: 110 + 91 * Math.cos(a), y: 112 + 91 * Math.sin(a), c: ["#ff4a4a", "#ffd34a", "#4ad6ff", "#7aff8a"][i % 4], a: (a * 180) / Math.PI };
});
const LEAF = "M0 0 C2 -2 2 -4 1.4 -5.4 L3.4 -6.4 C3.6 -8.6 2.6 -10.4 0 -12 C-2.6 -10.4 -3.6 -8.6 -3.4 -6.4 L-1.4 -5.4 C-2 -4 -2 -2 0 0 Z";

function Holly({ x, y, a, m }: { x: number; y: number; a: number; m: string }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(a + 90).toFixed(1)})`}>
      <path d={LEAF} transform="rotate(-62)" fill="url(#xn-leaf)" stroke={m} strokeWidth="0.35" />
      <path d={LEAF} transform="rotate(62)" fill="url(#xn-leaf)" stroke={m} strokeWidth="0.35" />
      <circle cx="-1.4" cy="-0.6" r="1.6" fill="url(#xn-berry)" />
      <circle cx="1.5" cy="-0.2" r="1.5" fill="url(#xn-berry)" />
      <circle cx="0" cy="1.6" r="1.4" fill="url(#xn-berry)" />
    </g>
  );
}

function Bauble({ on, m }: { on: boolean; m: string }) {
  return (
    <g>
      <rect x="-1.6" y="-7.2" width="3.2" height="2.2" rx="0.4" fill={m} />
      <circle r="5.2" cy="0.4" fill={on ? "url(#xn-berry)" : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="0.6" />
      {on && <ellipse cx="-1.8" cy="-1.4" rx="1.5" ry="1" fill="#fff" opacity="0.7" />}
      {on && <path d="M-5 1 Q0 3 5 1" fill="none" stroke={m} strokeWidth="0.5" />}
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "xn",
  pal: {
    top: "#0c3a26",
    bot: "#010a05",
    glow: "#ff3a2a",
    glowAt: ["50%", "100%"],
    metal: [[0, "#6b4a10"], [0.2, "#d9a93a"], [0.34, "#fff3b8"], [0.5, "#b8862a"], [0.7, "#f2d27a"], [0.86, "#7a5414"], [1, "#e0b860"]],
    ink: "#fff1d0",
    plate: "#3a070c",
  },
  win: WIN,
  box: { x: 26, y: 30, w: 168, h: 204 },
  particle: "flake",
  font: "Playfair Display",
  dayWord: "jour",
  defs: () => (
    <>
      <linearGradient id="xn-leaf" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#5ac46a"], [0.5, "#1c6a30"], [1, "#06260e"]]} />
      </linearGradient>
      <radialGradient id="xn-berry" cx="35%" cy="32%" r="70%">
        <Stops s={[[0, "#ff9a8a"], [0.45, "#d8141e"], [1, "#4a0206"]]} />
      </radialGradient>
    </>
  ),
  deco: (m) => (
    <>
      {/* Brins de sapin au trait sur les montants */}
      {[1, -1].map((s) => (
        <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined} stroke={m} strokeWidth="0.55" fill="none" opacity="0.8">
          <path d="M14 140 V232" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M14 ${146 + i * 10} l-5 -5 M14 ${146 + i * 10} l5 -5`} />
          ))}
        </g>
      ))}
      {/* Fil de la guirlande */}
      <path d="M19 112 A91 91 0 0 1 201 112" fill="none" stroke="#1a2a10" strokeWidth="0.8" />
      {HOLLY.filter((_, i) => i !== 6).map((h, i) => (
        <Holly key={i} {...h} m={m} />
      ))}
      {/* Noeud de ruban au sommet */}
      <g transform="translate(110 13)">
        <path d="M0 0 C-6 -8 -16 -6 -14 0 C-16 6 -6 8 0 0 Z M0 0 C6 -8 16 -6 14 0 C16 6 6 8 0 0 Z" fill="url(#xn-berry)" stroke={m} strokeWidth="0.6" />
        <path d="M-2 2 L-7 12 L-4 11 L-2 14 Z M2 2 L7 12 L4 11 L2 14 Z" fill="#a00c18" stroke={m} strokeWidth="0.5" />
        <circle r="2.6" fill={m} />
      </g>
    </>
  ),
  emblem: (m) => <polygon points={starPts(0, 0, 8, 10, 4.2)} fill={m} />,
  pip: (on, m) => <Bauble on={on} m={m} />,
  live: () => (
    <>
      {LIGHTS.map((l, i) => (
        <g key={i} transform={`translate(${l.x.toFixed(2)} ${l.y.toFixed(2)}) rotate(${(l.a + 90).toFixed(1)})`}>
          <rect x="-0.8" y="-1.8" width="1.6" height="1.4" fill="#3a3a2a" />
          <ellipse className="lx-fx xn-light" style={{ "--i": i, "--c": l.c } as CSSProperties} cx="0" cy="1.2" rx="1.6" ry="2.4" fill={l.c} />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function NoelDefs(): ReactElement {
  return <X.Defs />;
}

export function Noel({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
