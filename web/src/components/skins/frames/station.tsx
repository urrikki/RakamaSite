import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops, rrect } from "./kit";
import { Mirror, SILVER, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Station spatiale » (id passeport), refaite en cadre luxe le
// 2026-12-07 (avis 1/5 et 2/5). Vide sideral bleu nuit, argent et cyan :
// hublot en gelule, orbites au trait autour, panneaux solaires sur les
// montants, un satellite qui tourne en orbite.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CYAN = "#6ae8ff";

function Planet({ m }: { m: string }) {
  return (
    <g>
      <circle r="6" fill="url(#yl-planet)" />
      <ellipse rx="11" ry="3.2" fill="none" stroke={m} strokeWidth="1" transform="rotate(-18)" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yl",
  pal: { top: "#0a1630", bot: "#010208", glow: "#4a6aff", glowAt: ["90%", "20%"], metal: SILVER, ink: "#eaf8ff", plate: "#06102a" },
  win: rrect(26, 30, 168, 204, 56),
  box: { x: 26, y: 30, w: 168, h: 204 },
  particle: "star",
  font: "Josefin Sans",
  dayWord: "orbite",
  defs: () => (
    <radialGradient id="yl-planet" cx="35%" cy="32%" r="70%">
      <Stops s={[[0, "#ffd8a0"], [0.5, "#d8743a"], [1, "#3a1406"]]} />
    </radialGradient>
  ),
  deco: (m) => (
    <>
      {/* Orbites autour du hublot */}
      <ellipse cx="110" cy="132" rx="104" ry="118" fill="none" stroke={m} strokeWidth="0.45" opacity="0.5" />
      <ellipse cx="110" cy="132" rx="100" ry="126" fill="none" stroke={CYAN} strokeWidth="0.35" opacity="0.35" strokeDasharray="1 3" />
      {/* Panneaux solaires */}
      <Mirror>
        <g transform="translate(5 168)">
          <rect x="0" y="0" width="14" height="40" fill="#0c2a5a" stroke={m} strokeWidth="0.7" />
          {[10, 20, 30].map((y) => (
            <path key={y} d={`M0 ${y} H14`} stroke={m} strokeWidth="0.4" />
          ))}
          <path d="M7 0 V40" stroke={m} strokeWidth="0.4" />
          <path d="M7 -8 V0" stroke={m} strokeWidth="1" />
        </g>
      </Mirror>
      <g transform="translate(110 15)">
        <Planet m={m} />
      </g>
    </>
  ),
  emblem: (m) => <Planet m={m} />,
  pip: (on, m) => (on ? <g><circle r="5" fill={CYAN} opacity="0.2" /><circle r="2.8" fill={CYAN} /></g> : <circle r="2.8" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />),
  live: (m) => (
    <g className="lx-fx lx-spin" style={{ transformBox: "view-box", transformOrigin: "110px 132px", animationDuration: "30s" }}>
      <g transform="translate(110 6)">
        <rect x="-2.4" y="-1.6" width="4.8" height="3.2" fill={m} />
        <rect x="-8" y="-1" width="4.6" height="2" fill="#1c4a9a" stroke={m} strokeWidth="0.3" />
        <rect x="3.4" y="-1" width="4.6" height="2" fill="#1c4a9a" stroke={m} strokeWidth="0.3" />
      </g>
    </g>
  ),
};

const X = makeLuxe(THEME);

export function StationDefs(): ReactElement {
  return <X.Defs />;
}

export function Station({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
