import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops } from "./kit";
import { Mirror, makeLuxe, ogiveWin, type LuxeTheme, type LuxePalette } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Fete « Halloween », refaite en cadre luxe le 2026-12-07 (avis 1/5 et
// 1/5). Nuit noire et violette, metal cuivre-orange : ogive gothique,
// toiles d'araignee au trait dans les coins, lune, chauves-souris qui
// volettent, citrouilles pour le jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const PUMPKIN_ORANGE = "#ff7a1a";
const METAL: LuxePalette["metal"] = [[0, "#5a2a08"], [0.2, "#e88a3a"], [0.36, "#ffe0b0"], [0.52, "#b85a1a"], [0.7, "#f6b070"], [0.86, "#6a300a"], [1, "#d87a30"]];
const BAT = "M0 0 C-2 -2 -4 -2 -5 0 C-6 -2 -9 -2 -11 1 C-9 0 -8 1 -7 3 C-6 1 -4 1 -3 3 C-2 1 -1 1 0 2 C1 1 2 1 3 3 C4 1 6 1 7 3 C8 1 9 0 11 1 C9 -2 6 -2 5 0 C4 -2 2 -2 0 0 Z";

function Pumpkin({ s = 1, on = true, m }: { s?: number; on?: boolean; m: string }) {
  return (
    <g transform={`scale(${s})`} opacity={on ? 1 : 0.45}>
      <path d="M0 -6 V-9 C1 -10 2 -10 3 -9" fill="none" stroke="#3a6a2a" strokeWidth="1.2" />
      <ellipse rx="8" ry="6.4" fill={on ? "url(#yz-pump)" : "#000"} stroke={m} strokeWidth="0.5" />
      <ellipse rx="3.6" ry="6.4" fill="none" stroke="#7a2a04" strokeWidth="0.5" />
      {on && <path d="M-4 -1 L-2.4 -3 L-1 -1 Z M1 -1 L2.4 -3 L4 -1 Z M-4 2 Q0 5 4 2 L2 2.6 L0 2 L-2 2.6 Z" fill="#ffe27a" />}
    </g>
  );
}

function Web({ m }: { m: string }) {
  return (
    <g fill="none" stroke={m} strokeWidth="0.4" opacity="0.75">
      {[0, 22, 45, 68, 90].map((a) => (
        <path key={a} d={`M0 0 L${(30 * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(30 * Math.sin((a * Math.PI) / 180)).toFixed(1)}`} />
      ))}
      {[10, 18, 26].map((r) => (
        <path key={r} d={`M${r} 0 Q${r * 0.8} ${r * 0.3} ${(r * 0.92).toFixed(1)} ${(r * 0.38).toFixed(1)} Q${r * 0.6} ${r * 0.6} ${(r * 0.7).toFixed(1)} ${(r * 0.7).toFixed(1)} Q${r * 0.3} ${r * 0.8} ${(r * 0.38).toFixed(1)} ${(r * 0.92).toFixed(1)} Q${r * 0.3} ${r} 0 ${r}`} />
      ))}
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yz",
  pal: { top: "#1e0a30", bot: "#020104", glow: PUMPKIN_ORANGE, glowAt: ["50%", "104%"], metal: METAL, ink: "#ffe8d0", plate: "#160620" },
  win: ogiveWin(26, 194, 122, 30, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: "M14 236 V122 C14 74 62 28 110 17 C158 28 206 74 206 122 V236",
  particle: "ember",
  font: "Grenze Gotisch",
  dayWord: "nuit",
  defs: () => (
    <radialGradient id="yz-pump" cx="38%" cy="34%" r="70%">
      <Stops s={[[0, "#ffc070"], [0.5, PUMPKIN_ORANGE], [1, "#7a2a04"]]} />
    </radialGradient>
  ),
  deco: (m) => (
    <>
      <g transform="translate(6 238)">
        <Web m={m} />
      </g>
      <g transform="translate(214 238) scale(-1 1)">
        <Web m={m} />
      </g>
      {/* Lune derriere le sommet de l'ogive */}
      <circle cx="110" cy="14" r="9" fill="#fff4d0" opacity="0.9" />
      <circle cx="114" cy="12" r="8" fill="#1e0a30" />
      <Mirror>
        <g transform="translate(14 296)">
          <Pumpkin s={0.8} m={m} />
        </g>
      </Mirror>
    </>
  ),
  emblem: (m) => <Pumpkin m={m} />,
  pip: (on, m) => <Pumpkin s={0.58} on={on} m={m} />,
  live: () => (
    <>
      {[
        [14, 80, 0.8],
        [206, 110, 0.7],
        [16, 160, 0.6],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path className="lx-fx lx-bob" style={{ "--i": i, animationDuration: "1.8s" } as CSSProperties} d={BAT} fill="#0a0410" stroke="#ff9a4a" strokeWidth="0.4" />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function HalloweenDefs(): ReactElement {
  return <X.Defs />;
}

export function Halloween({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
