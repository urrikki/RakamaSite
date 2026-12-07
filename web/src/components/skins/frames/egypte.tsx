import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops } from "./kit";
import { GOLD, Mirror, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Egypte » (id cahier), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Nuit de lapis-lazuli et or : porte de temple
// trapezoidale sous une corniche, disque solaire aile au fronton qui
// rayonne, colonnes en bouton de lotus, ankh en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M32 234 L38 44 H182 L188 234 Z";
const LAPIS = "#1a3a9a";

function Ankh({ m, s = 1 }: { m: string; s?: number }) {
  return (
    <g transform={`scale(${s})`} fill="none" stroke={m} strokeWidth="2" strokeLinecap="round">
      <ellipse cx="0" cy="-5" rx="3.4" ry="4.4" />
      <path d="M0 -0.6 V10 M-6 1 H6" />
    </g>
  );
}

function Lotus({ m }: { m: string }) {
  return (
    <g>
      <path d="M0 0 C-5 -4 -5 -10 0 -14 C5 -10 5 -4 0 0 Z" fill={LAPIS} stroke={m} strokeWidth="0.6" />
      <path d="M0 0 C-7 -2 -9 -7 -7 -10 C-4 -7 -2 -3 0 0 Z M0 0 C7 -2 9 -7 7 -10 C4 -7 2 -3 0 0 Z" fill="#0f6a5a" stroke={m} strokeWidth="0.5" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yj",
  pal: { top: "#0c1a44", bot: "#02030a", glow: "#e8b040", glowAt: ["50%", "4%"], metal: GOLD, ink: "#fff0c0", plate: "#0a1434" },
  win: WIN,
  box: { x: 32, y: 44, w: 156, h: 190 },
  particle: "spark",
  font: "Marcellus SC",
  dayWord: "jour",
  defs: () => (
    <radialGradient id="yj-sun" cx="40%" cy="35%" r="65%">
      <Stops s={[[0, "#fff6c0"], [0.5, "#f0b030"], [1, "#a05a10"]]} />
    </radialGradient>
  ),
  deco: (m) => (
    <>
      {/* Corniche a gorge au-dessus de la porte */}
      <path d="M30 42 H190 L196 34 H24 Z" fill={LAPIS} stroke={m} strokeWidth="0.8" />
      <g stroke={m} strokeWidth="0.5" opacity="0.8">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${30 + i * 10.6} 35 V41`} />
        ))}
      </g>
      {/* Disque solaire aile */}
      <Mirror>
        <path d="M100 20 C84 12 64 14 46 22 C62 22 76 24 86 28 C72 28 60 30 50 34 C68 33 84 32 100 28 Z" fill={m} opacity="0.95" />
        <path d="M94 20 C82 16 68 17 56 21 M90 25 C80 24 70 25 62 28" fill="none" stroke={LAPIS} strokeWidth="0.6" />
        {/* Colonnes en lotus */}
        <rect x="9" y="70" width="10" height="164" fill="#0a1434" stroke={m} strokeWidth="0.8" />
        {[90, 120, 150, 180, 210].map((y) => (
          <path key={y} d={`M9 ${y} H19`} stroke={m} strokeWidth="0.5" />
        ))}
        <g transform="translate(14 70)">
          <Lotus m={m} />
        </g>
      </Mirror>
      <circle cx="110" cy="22" r="8" fill="url(#yj-sun)" stroke={m} strokeWidth="0.6" />
      <path d="M102 30 C104 34 116 34 118 30" fill="none" stroke="#0f6a5a" strokeWidth="1.4" />
    </>
  ),
  emblem: (m) => <Ankh m={m} />,
  pip: (on, m) => (on ? <Ankh m={m} s={0.5} /> : <g opacity="0.4"><Ankh m={m} s={0.5} /></g>),
  live: () => <circle className="lx-fx lx-glow" cx="110" cy="22" r="13" fill="url(#yj-sun)" opacity="0.4" style={{ mixBlendMode: "screen" }} />,
};

const X = makeLuxe(THEME);

export function EgypteDefs(): ReactElement {
  return <X.Defs />;
}

export function Egypte({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
