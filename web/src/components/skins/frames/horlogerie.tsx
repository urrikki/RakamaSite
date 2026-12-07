import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { ARCH_RING, GOLD, archWin, arcPts, makeLuxe, type LuxeTheme } from "./luxe";

// ─────────────────────────────────────────────────────────────
// Semaine « Horlogerie » (id radio), refaite en cadre luxe le 2026-12-07
// (avis 1/5 et 1/5). Nuit bleu-noir et or : l'arche est un cadran, ses
// graduations tournent, chiffres romains au trait, engrenages qui
// tournent dans les coins du bas, montre en embleme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const NUMERALS = arcPts(110, 112, 104, 180, 360, 7).map((p, i) => ({ ...p, t: ["IX", "X", "XI", "XII", "I", "II", "III"][i] }));

function Gear({ r, n, m }: { r: number; n: number; m: string }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={-r * 0.14} y={-r * 1.2} width={r * 0.28} height={r * 0.34} fill={m} transform={`rotate(${(i * 360) / n})`} />
      ))}
      <circle r={r} fill="none" stroke={m} strokeWidth={r * 0.22} />
      <path d={`M${-r} 0 H${r} M0 ${-r} V${r}`} stroke={m} strokeWidth={r * 0.14} />
      <circle r={r * 0.22} fill={m} />
    </g>
  );
}

function Watch({ m }: { m: string }) {
  return (
    <g>
      <circle r="9" fill="#f4ead2" stroke={m} strokeWidth="1.2" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 -8 V-6.6" stroke="#3a2410" strokeWidth="0.6" transform={`rotate(${i * 30})`} />
      ))}
      <path d="M0 0 V-6 M0 0 L4 2" stroke="#1a1006" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  );
}

const THEME: LuxeTheme = {
  id: "yo",
  pal: { top: "#0e1a30", bot: "#020308", glow: "#e8b040", glowAt: ["50%", "100%"], metal: GOLD, ink: "#fff3d0", plate: "#0a1226" },
  win: archWin(26, 194, 112, 234),
  box: { x: 26, y: 30, w: 168, h: 204 },
  ring: ARCH_RING,
  particle: "spark",
  font: "Bodoni Moda",
  dayWord: "heure",
  deco: (m) => (
    <>
      {NUMERALS.filter((p) => p.t !== "XII" && p.y > 46).map((p) => (
        <text key={p.t} x={p.x.toFixed(1)} y={(p.y + 2).toFixed(1)} textAnchor="middle" fontFamily="'Bodoni Moda', serif" fontSize="6" fontWeight="700" fill={m}>
          {p.t}
        </text>
      ))}
      <text x="110" y="12" textAnchor="middle" fontFamily="'Bodoni Moda', serif" fontSize="7" fontWeight="700" fill={m}>
        XII
      </text>
    </>
  ),
  emblem: (m) => <Watch m={m} />,
  pip: (on, m) => (on ? <g><circle r="4.6" fill="#f4ead2" stroke={m} strokeWidth="0.8" /><path d="M0 0 V-3.2 M0 0 L2.2 1.2" stroke="#1a1006" strokeWidth="0.6" /></g> : <circle r="4.2" fill="#000" opacity="0.5" stroke={m} strokeWidth="0.6" />),
  live: (m) => (
    <>
      {[
        [30, 294, 9, 12, ""],
        [46, 286, 5.5, 8, "rev"],
        [190, 294, 9, 12, "rev"],
        [174, 286, 5.5, 8, ""],
      ].map(([x, y, r, n, dir], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className={`lx-fx lx-spin ${dir}`} style={{ "--i": i, animationDuration: `${Number(r) * 1.6}s` } as CSSProperties}>
            <Gear r={Number(r)} n={Number(n)} m={m} />
          </g>
        </g>
      ))}
    </>
  ),
};

const X = makeLuxe(THEME);

export function HorlogerieDefs(): ReactElement {
  return <X.Defs />;
}

export function Horlogerie({ card, day, seed }: P) {
  return <X.Card card={card} day={day} seed={seed} />;
}
