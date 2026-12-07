import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops } from "./kit";
import { Mirror, ROSE, arcPts, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Nacre et corail » (id hublot), refaite en cadre luxe le
// 2026-12-07 (avis 2/5 et 1/5). Abysses bleu-vert et or rose : fenetre
// en coquille festonnee, rang de perles sur l'arche, branches de corail,
// bulles qui montent, coquillage en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Arche festonnee : 7 lobes le long du demi-cercle */
const WIN = (() => {
  const pts = arcPts(110, 112, 84, 180, 360, 8);
  let d = "M26 234 V112";
  for (let i = 1; i < pts.length; i++) d += ` A13 13 0 0 1 ${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)}`;
  return `${d} V234 Z`;
})();
const PEARLS = arcPts(110, 112, 96, 186, 354, 17);
const CORAL = "M14 300 C14 280 10 270 16 256 M14 282 C8 276 6 268 8 260 M15 268 C20 262 22 254 20 246 M16 256 C12 248 14 240 18 234";

function Shell({ s = 1, fill, stroke }: { s?: number; fill: string; stroke: string }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M0 8 L-10 -2 C-8 -9 8 -9 10 -2 Z" fill={fill} stroke={stroke} strokeWidth="0.6" />
      {[-7, -3.5, 0, 3.5, 7].map((x) => (
        <path key={x} d={`M0 8 L${x} -6.6`} stroke={stroke} strokeWidth="0.45" />
      ))}
      <rect x="-3" y="7" width="6" height="2.4" rx="1" fill={stroke} />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yf",
  pal: { top: "#063a44", bot: "#010608", glow: "#ff6a7a", glowAt: ["50%", "104%"], metal: ROSE, ink: "#fff0ea", plate: "#04242c" },
  win: WIN,
  box: { x: 26, y: 26, w: 168, h: 208 },
  particle: "bubble",
  font: "Playfair Display",
  dayWord: "maree",
  defs: () => (
    <>
      <radialGradient id="yf-pearl" cx="35%" cy="32%" r="70%">
        <Stops s={[[0, "#ffffff"], [0.4, "#f2e6ee"], [0.75, "#c8b8d8"], [1, "#7a6a8a"]]} />
      </radialGradient>
      <linearGradient id="yf-coral" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffb0a0"], [0.5, "#ff5a5a"], [1, "#8a1a2a"]]} />
      </linearGradient>
    </>
  ),
  deco: () => (
    <>
      {PEARLS.map((p, i) => (
        <circle key={i} cx={p.x.toFixed(2)} cy={p.y.toFixed(2)} r={i % 2 ? 2 : 2.8} fill="url(#yf-pearl)" />
      ))}
      <Mirror>
        <path d={CORAL} fill="none" stroke="url(#yf-coral)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M6 150 C10 170 4 186 10 204" fill="none" stroke="#ff8a8a" strokeWidth="0.6" opacity="0.5" />
      </Mirror>
    </>
  ),
  emblem: () => <Shell fill="#ffd8d0" stroke="#8a4a48" s={1.05} />,
  pip: (on, m) => (on ? <circle r="4.6" fill="url(#yf-pearl)" /> : <circle r="4.2" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />),
  live: () => (
    <>
      {PEARLS.filter((_, i) => i % 4 === 0).map((p, i) => (
        <g key={i} transform={`translate(${(p.x - 1).toFixed(2)} ${(p.y - 1.2).toFixed(2)})`}>
          <path className="lx-fx lx-pop" style={{ "--i": i * 2 } as CSSProperties} d="M0 -3.4 Q0.5 -0.5 3.4 0 Q0.5 0.5 0 3.4 Q-0.5 0.5 -3.4 0 Q-0.5 -0.5 0 -3.4 Z" fill="#fff" />
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function NacreDefs(): ReactElement {
  return <X.Defs />;
}

export function Nacre({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
