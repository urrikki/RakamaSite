import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { rrect } from "./kit";
import { Mirror, SILVER, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Samourai » (id manga), refaite en cadre luxe le 2026-12-07
// (avis 2/5 et 2/5). Laque noire, argent et vermillon : poutres d'un
// torii au sommet, branches de cerisier au trait, petales qui tombent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const RED = "#c8142a";
const PETAL = "M0 -3 C2 -3 2.4 0 0 2.6 C-2.4 0 -2 -3 0 -3 Z";

function Sakura({ r, fill, stroke }: { r: number; fill: string; stroke: string }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.52} rx={r * 0.36} ry={r * 0.52} fill={fill} stroke={stroke} strokeWidth="0.4" transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.2} fill={stroke} />
    </g>
  );
}

const BLOSSOMS = [
  [12, 252, 4.2], [20, 228, 3.4], [9, 206, 3.8], [17, 184, 3],
];
const FALL = [[10, 44], [18, 70], [204, 52], [212, 84], [14, 110], [206, 120]];

const THEME: LuxeTheme = {
  id: "ya",
  pal: { top: "#1a0c10", bot: "#030203", glow: RED, glowAt: ["50%", "100%"], metal: SILVER, ink: "#f4eee8", plate: "#16080a" },
  win: rrect(26, 32, 168, 202, 6),
  box: { x: 26, y: 32, w: 168, h: 202 },
  particle: "spark",
  font: "Shippori Mincho",
  dayWord: "jour",
  deco: (m) => (
    <>
      {/* Torii : poutre courbe, linteau et cales */}
      <path d="M40 12 Q110 4 180 12 L176 18 Q110 11 44 18 Z" fill={RED} stroke={m} strokeWidth="0.7" />
      <rect x="54" y="21" width="112" height="4" fill={RED} stroke={m} strokeWidth="0.5" />
      <rect x="106" y="17" width="8" height="8" fill="#000" stroke={m} strokeWidth="0.5" />
      {/* Branches de cerisier sur les montants */}
      <Mirror>
        <path d="M4 290 C14 262 6 236 16 210 C22 194 10 182 16 168" fill="none" stroke="#3a2a2a" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M4 290 C14 262 6 236 16 210 C22 194 10 182 16 168" fill="none" stroke={m} strokeWidth="0.6" strokeLinecap="round" opacity="0.8" />
        {BLOSSOMS.map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <Sakura r={r} fill="#f6c8d2" stroke="#a8142a" />
          </g>
        ))}
      </Mirror>
      {/* Filet vermillon interieur */}
      <rect x="12" y="30" width="196" height="210" rx="3" fill="none" stroke={RED} strokeWidth="0.8" opacity="0.7" />
    </>
  ),
  emblem: () => <Sakura r={10} fill="#f6c8d2" stroke="#a8142a" />,
  pip: (on) => (on ? <Sakura r={5.4} fill="#f6c8d2" stroke="#a8142a" /> : <g opacity="0.45"><Sakura r={5.4} fill="#2a1a1c" stroke="#5a4a4c" /></g>),
  live: () => (
    <>
      {FALL.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className="lx-fx lx-fall" style={{ "--i": i } as CSSProperties} d={PETAL} fill="#f6c8d2" opacity="0.9" />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function SamouraiDefs(): ReactElement {
  return <X.Defs />;
}

export function Samourai({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
