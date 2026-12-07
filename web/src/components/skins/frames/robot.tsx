import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { rrect } from "./kit";
import { COPPER, Mirror, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Robot en fer-blanc » (id bureau), refaite en cadre luxe le
// 2026-12-07 (avis 1/5 et 1/5). Automate Art deco : sarcelle profonde et
// cuivre, ecran arrondi, cadrans au trait sur les montants dont les
// aiguilles tournent, antenne au fronton qui clignote, rivets.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const TEAL = "#5ae0d0";
const DIALS = [
  [14, 150],
  [14, 204],
];

function Gear({ r, m }: { r: number; m: string }) {
  const teeth = Array.from({ length: 10 }, (_, i) => i * 36);
  return (
    <g>
      {teeth.map((a) => (
        <rect key={a} x={-r * 0.16} y={-r * 1.18} width={r * 0.32} height={r * 0.36} fill={m} transform={`rotate(${a})`} />
      ))}
      <circle r={r} fill={m} />
      <circle r={r * 0.42} fill="#06201e" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yg",
  pal: { top: "#0a3034", bot: "#010606", glow: TEAL, glowAt: ["50%", "0%"], metal: COPPER, ink: "#e8fffb", plate: "#06201e" },
  win: rrect(26, 32, 168, 202, 22),
  box: { x: 26, y: 32, w: 168, h: 202 },
  particle: "spark",
  font: "Josefin Sans",
  dayWord: "cycle",
  plate: rrect(18, 240, 184, 42, 10),
  deco: (m) => (
    <>
      {/* Antenne au fronton */}
      <path d="M110 22 V10" stroke={m} strokeWidth="1.2" />
      <path d="M96 26 Q110 18 124 26" fill="none" stroke={m} strokeWidth="1" />
      {/* Cadrans sur les montants */}
      <Mirror>
        {DIALS.map(([x, y]) => (
          <g key={y} transform={`translate(${x} ${y})`}>
            <circle r="7.5" fill="#06201e" stroke={m} strokeWidth="1" />
            {[-60, -30, 0, 30, 60].map((a) => (
              <path key={a} d="M0 -6.4 V-5" stroke={m} strokeWidth="0.6" transform={`rotate(${a})`} />
            ))}
          </g>
        ))}
        {[56, 100, 250, 280].map((y) => (
          <circle key={y} cx="10" cy={y} r="1.6" fill={m} />
        ))}
        <path d="M6 112 V138 M22 112 V138" stroke={m} strokeWidth="0.4" opacity="0.5" />
      </Mirror>
    </>
  ),
  emblem: (m) => <Gear r={6.4} m={m} />,
  pip: (on, m) => <rect x="-3.6" y="-4.4" width="7.2" height="8.8" rx="2" fill={on ? TEAL : "#000"} opacity={on ? 1 : 0.5} stroke={m} strokeWidth="0.6" />,
  live: (m) => (
    <>
      <circle className="lx-fx lx-blink" cx="110" cy="9" r="2.6" fill="#ff5a4a" />
      <Mirror>
        {DIALS.map(([x, y], i) => (
          <g key={y} transform={`translate(${x} ${y})`}>
            <path className="lx-fx lx-sway" style={{ "--i": i, transformOrigin: "bottom center" } as CSSProperties} d="M0 0 V-5.6" stroke="#ff5a4a" strokeWidth="0.9" strokeLinecap="round" />
            <circle r="1.1" fill={m} />
          </g>
        ))}
      </Mirror>
    </>
  ),
};

const X = makeLuxe(THEME);

export function RobotDefs(): ReactElement {
  return <X.Defs />;
}

export function Robot({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
