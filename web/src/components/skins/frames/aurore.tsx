import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Stops } from "./kit";
import { ARCH_RING, Mirror, SILVER, archWin, makeLuxe, pipDot, type LuxeTheme } from "./luxe";
import "./aurore.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Aurore boreale » (id azulejo), refaite en cadre luxe le
// 2026-12-07 (avis 2/5 et 2/5). Nuit arctique et argent : voiles
// d'aurore verte et violette qui ondulent derriere le cadre (jamais sur
// l'image), montagnes et sapins au trait au pied des montants.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = archWin(26, 194, 112, 234);
const VEIL_A = "M-20 90 C20 40 60 120 110 60 C160 0 200 90 240 40 V150 C200 190 160 110 110 160 C60 210 20 130 -20 180 Z";
const VEIL_B = "M-20 150 C30 110 70 190 110 140 C150 90 190 170 240 120 V220 C190 250 150 190 110 230 C70 270 30 200 -20 240 Z";

const THEME: LuxeTheme = {
  id: "yx",
  pal: { top: "#061a2a", bot: "#010306", glow: "#3affb0", glowAt: ["50%", "0%"], metal: SILVER, ink: "#eafff6", plate: "#04121c" },
  win: WIN,
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: ARCH_RING,
  particle: "star",
  font: "Josefin Sans",
  dayWord: "nuit",
  defs: () => (
    <>
      <linearGradient id="yx-veil-a" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(80,255,180,0)"], [0.5, "rgba(80,255,180,0.55)"], [1, "rgba(80,255,180,0)"]]} />
      </linearGradient>
      <linearGradient id="yx-veil-b" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(180,110,255,0)"], [0.5, "rgba(180,110,255,0.5)"], [1, "rgba(180,110,255,0)"]]} />
      </linearGradient>
      <clipPath id="yx-out">
        <path d={`${FULL} ${WIN}`} clipRule="evenodd" />
      </clipPath>
    </>
  ),
  deco: (m) => (
    <Mirror>
      <path d="M4 300 L14 270 L20 282 L30 258 L44 300 Z" fill="#0a1a26" stroke={m} strokeWidth="0.7" />
      <path d="M27 262 L30 258 L33 264" fill="none" stroke="#fff" strokeWidth="0.8" />
      {[[10, 244], [18, 252]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y - 14} L${x - 4} ${y} H${x + 4} Z M${x} ${y - 20} L${x - 3} ${y - 9} H${x + 3} Z`} fill="#0c2a24" stroke={m} strokeWidth="0.5" />
      ))}
    </Mirror>
  ),
  emblem: (m) => (
    <g fill="none" stroke={m} strokeWidth="1" strokeLinecap="round">
      <path d="M-9 4 C-5 -6 0 2 4 -6 C6 -9 8 -6 9 -4" />
      <path d="M-9 8 C-5 0 0 6 4 -1 C6 -4 8 -2 9 0" opacity="0.6" />
    </g>
  ),
  pip: (on, m) => pipDot(on, m, "#3affb0"),
  live: () => (
    <g clipPath="url(#yx-out)">
      <path className="lx-fx yx-wave" d={VEIL_A} fill="url(#yx-veil-a)" style={{ "--i": 0 } as CSSProperties} />
      <path className="lx-fx yx-wave" d={VEIL_B} fill="url(#yx-veil-b)" style={{ "--i": 1 } as CSSProperties} />
    </g>
  ),
};

const X = makeLuxe(THEME);

export function AuroreDefs(): ReactElement {
  return <X.Defs />;
}

export function Aurore({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
