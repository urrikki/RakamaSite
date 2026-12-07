import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Mirror, ROSE, makeLuxe, ovalWin, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Miroir rococo » (id photomaton), refaite en cadre luxe le
// 2026-12-07 (avis 1/5 et 1/5). Prune profonde et or rose : miroir
// ovale, volutes en C et fleurettes, rose en embleme ; un eclat de
// lumiere fait le tour du cadre du miroir.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = ovalWin(110, 132, 86, 106);
const RIM = ovalWin(110, 132, 92, 112);

function Rose({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx="0" cy="-4" r="3.6" fill="#e88aa0" stroke="#7a2440" strokeWidth="0.4" transform={`rotate(${a})`} />
      ))}
      <circle r="3" fill="#c84a6a" />
      <path d="M-1.4 -0.6 C0 -2 1.6 -0.6 0.6 0.8" fill="none" stroke="#5a1430" strokeWidth="0.5" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yq",
  pal: { top: "#3a1030", bot: "#06020a", glow: "#ff9ac0", glowAt: ["50%", "0%"], metal: ROSE, ink: "#fff0f4", plate: "#240a20" },
  win: WIN,
  box: { x: 24, y: 26, w: 172, h: 212 },
  particle: "spark",
  font: "Playfair Display",
  dayWord: "reflet",
  deco: (m) => (
    <>
      <path d={RIM} fill="none" stroke={m} strokeWidth="0.6" />
      {/* Volutes en C de part et d'autre */}
      <Mirror>
        <path d="M20 70 C4 80 4 104 18 108 C26 110 28 100 22 98" fill="none" stroke={m} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M20 196 C4 186 4 162 18 158 C26 156 28 166 22 168" fill="none" stroke={m} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M60 236 C46 246 30 240 32 230" fill="none" stroke={m} strokeWidth="1.2" strokeLinecap="round" />
        <g transform="translate(12 132)">
          <Rose s={0.8} />
        </g>
      </Mirror>
      {/* Crete en coquille au sommet du miroir */}
      <g transform="translate(110 16)">
        <path d="M-16 8 C-16 -4 -8 -10 0 -10 C8 -10 16 -4 16 8 Z" fill="#240a20" stroke={m} strokeWidth="1" />
        {[-12, -6, 0, 6, 12].map((x) => (
          <path key={x} d={`M0 8 L${x} -6`} stroke={m} strokeWidth="0.6" />
        ))}
      </g>
    </>
  ),
  emblem: () => <Rose s={1.05} />,
  pip: (on, m) => (on ? <Rose s={0.55} /> : <circle r="4" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />),
  live: () => <path className="lx-fx lx-run" d={RIM} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" pathLength={1} strokeDasharray="0.05 0.95" opacity="0.85" />,
};

const X = makeLuxe(THEME);

export function MiroirDefs(): ReactElement {
  return <X.Defs />;
}

export function Miroir({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
