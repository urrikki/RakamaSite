import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit } from "./kit";
import "./vaporwave.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Vaporwave » (id pixel), creee le 2026-12-09 a la place de la
// Borne d'arcade (que les deux joueurs n'aimaient pas).
// Theme visuel : une cassette VHS d'un coucher de soleil retro. Tout sort
// du meme souvenir de magnetoscope :
//   - la scene : ciel pastel pose sur l'image, soleil raye qui se couche
//     sur l'horizon, sol de grille neon en perspective qui defile vers
//     nous, deux palmiers en silhouette au liseré rose ;
//   - la bande video : lignes de balayage, bande de « tracking » qui
//     descend, incrustations de l'ecran du magnetoscope (PLAY, CH = rang) ;
//   - le nom en lettres chromees sur le sol, l'anime espace dessous, et
//     « vaporwave » en katakana sur le bord droit.
// Animation : la grille avance, les palmiers se balancent, le tracking
// passe, le soleil respire. L'image couvre toute la carte ; le fond du .sk
// reprend le coucher de soleil si le joueur la reduit.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f2 = (n: number) => n.toFixed(2);
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Horizon (repere 220 x 307) et soleil pose dessus */
const HORIZON = 212;
const SUN: Pt = [110, 214];
const SUN_R = 44;

/** Bandes visibles du soleil : plein en haut, fentes de plus en plus larges vers l'horizon */
const SUN_BANDS: [number, number][] = [
  [SUN[1] - SUN_R - 1, 186],
  [189, 194],
  [196, 200.5],
  [203.5, 206.5],
  [209, 211],
];

function quad(p: Pt[], t: number): Pt {
  const m = 1 - t;
  return [m * m * p[0][0] + 2 * m * t * p[1][0] + t * t * p[2][0], m * m * p[0][1] + 2 * m * t * p[1][1] + t * t * p[2][1]];
}
/** Polygone effile le long d'une courbe (tronc, nervure) */
function taper(pts: Pt[], w0: number, w1: number): string {
  const L: Pt[] = [];
  const R: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([p[0] + nx * w, p[1] + ny * w]);
    R.push([p[0] - nx * w, p[1] - ny * w]);
  });
  return `M${[...L, ...R.reverse()].map(([x, y]) => `${f2(x)} ${f2(y)}`).join(" L")} Z`;
}
const sample = (f: (t: number) => Pt, n: number) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/**
 * Palmier en silhouette : tronc courbe a anneaux, couronne de palmes qui
 * retombent ; chaque palme est une nervure portant des folioles tirees
 * vers le bas par leur poids.
 */
function palm(base: Pt, crown: Pt, bow: number, L: number, angles: number[]) {
  const ctrl: Pt = [(base[0] + crown[0]) / 2 + bow, (base[1] + crown[1]) / 2];
  const trunkPts = sample((t) => quad([base, ctrl, crown], t), 24);
  const trunk = taper(trunkPts, 8, 3.6);
  // Anneaux du tronc : petits chevrons le long de la courbe
  let rings = "";
  for (let i = 2; i < 24; i += 2) {
    const p = trunkPts[i];
    const q = trunkPts[i + 1];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = -(q[1] - p[1]) / len;
    const ny = (q[0] - p[0]) / len;
    const w = (8 - 4.4 * (i / 24)) / 2;
    rings += `M${f2(p[0] + nx * w)} ${f2(p[1] + ny * w)} L${f2(p[0] + (q[0] - p[0]) * 0.6)} ${f2(p[1] + (q[1] - p[1]) * 0.6)} L${f2(p[0] - nx * w)} ${f2(p[1] - ny * w)} `;
  }
  let fronds = "";
  for (const [k, a] of angles.entries()) {
    const len = L * (k % 2 ? 0.86 : 1);
    const dir: Pt = [Math.cos(rad(a)), Math.sin(rad(a))];
    const end: Pt = [crown[0] + dir[0] * len, crown[1] + dir[1] * len + len * 0.42];
    const mid: Pt = [crown[0] + dir[0] * len * 0.55, crown[1] + dir[1] * len * 0.55 - len * 0.12];
    const spine = sample((t) => quad([crown, mid, end], t), 18);
    fronds += taper(spine, 2, 0.4) + " ";
    for (let i = 2; i < 18; i++) {
      const p = spine[i];
      const q = spine[i + 1];
      const tl = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const T: Pt = [(q[0] - p[0]) / tl, (q[1] - p[1]) / tl];
      const N: Pt = [-T[1], T[0]];
      const ll = len * 0.3 * (1 - (i / 18) * 0.75);
      for (const side of [1, -1]) {
        let dx = N[0] * side + T[0] * 0.35;
        let dy = N[1] * side + T[1] * 0.35 + 0.7;
        const dl = Math.hypot(dx, dy);
        dx /= dl;
        dy /= dl;
        const tip: Pt = [p[0] + dx * ll, p[1] + dy * ll];
        fronds += `M${f2(p[0] - T[0] * 0.9)} ${f2(p[1] - T[1] * 0.9)} L${f2(tip[0])} ${f2(tip[1])} L${f2(p[0] + T[0] * 0.9)} ${f2(p[1] + T[1] * 0.9)} Z `;
      }
    }
  }
  return { trunk, rings, fronds: fronds.trim(), crown };
}

const PALM_L = palm([8, 312], [30, 170], 16, 40, [-172, -138, -104, -72, -40, -8, 18]);
const PALM_R = palm([214, 312], [198, 204], -10, 30, [-176, -146, -112, -78, -46, -14]);

export function VaporwaveDefs(): ReactElement {
  return (
    <>
      <linearGradient id="vw-sun" gradientUnits="userSpaceOnUse" x1="0" y1={SUN[1] - SUN_R} x2="0" y2={HORIZON}>
        <Stops s={[[0, "#fffbb0"], [0.3, "#ffd27a"], [0.62, "#ff8fa8"], [1, "#ff4fc4"]]} />
      </linearGradient>
      <radialGradient id="vw-glow" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,140,200,0.75)"], [0.45, "rgba(255,113,206,0.3)"], [1, "rgba(185,103,255,0)"]]} />
      </radialGradient>
      <clipPath id="vw-sunclip">
        {SUN_BANDS.map(([a, b], i) => (
          <rect key={i} x="0" y={a} width="220" height={b - a} />
        ))}
      </clipPath>
      <linearGradient id="vw-palm" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#2c0a4c"], [0.5, "#1c0634"], [1, "#0c0218"]]} />
      </linearGradient>
      {[
        ["vw-palm-l", PALM_L],
        ["vw-palm-r", PALM_R],
      ].map(([id, p]) => {
        const pl = p as typeof PALM_L;
        return (
          <symbol key={id as string} id={id as string} viewBox="0 0 220 307" overflow="visible">
            <path d={pl.trunk} fill="url(#vw-palm)" stroke="#ff71ce" strokeWidth="0.6" strokeOpacity="0.85" />
            <path d={pl.rings} fill="none" stroke="#ff9ade" strokeWidth="0.35" opacity="0.55" />
            <path d={pl.fronds} fill="url(#vw-palm)" />
            <path d={pl.fronds} fill="none" stroke="#ff71ce" strokeWidth="0.28" opacity="0.55" />
          </symbol>
        );
      })}
    </>
  );
}

export function Vaporwave({ card }: P) {
  const ch = card.rank ? String(card.rank) : "5000+";
  return (
    <div className="sk sk-vw">
      <Win x={0} y={0} w={220} h={307} className="vw-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Ciel pastel pose sur l'image */}
      <i className="vw-tint" />
      <i className="vw-dusk" />

      {/* Soleil raye qui se couche, halo rose */}
      <Layer className="vw-sky">
        <circle className="vw-halo" cx={SUN[0]} cy={SUN[1] - 14} r="92" fill="url(#vw-glow)" />
      </Layer>
      <Layer className="vw-sun">
        <circle cx={SUN[0]} cy={SUN[1]} r={SUN_R} fill="url(#vw-sun)" clipPath="url(#vw-sunclip)" />
      </Layer>

      {/* Sol : grille neon en perspective qui defile, ligne d'horizon */}
      <div className="vw-ground">
        <div className="vw-grid" />
      </div>
      <i className="vw-horizon" />

      {/* Palmiers en silhouette, legere parallaxe */}
      <Layer className="vw-palms">
        <g className="vw-sway" style={{ transformOrigin: "8px 307px" } as CSSProperties}>
          <use href="#vw-palm-l" />
        </g>
        <g className="vw-sway vw-sway-r" style={{ transformOrigin: "214px 307px" } as CSSProperties}>
          <use href="#vw-palm-r" />
        </g>
      </Layer>

      {/* Bande video : balayage et tracking */}
      <i className="vw-scan" />
      <i className="vw-track" />

      {/* Incrustations du magnetoscope */}
      <div className="vw-osd vw-play">
        PLAY <i className="vw-tri" />
      </div>
      <div className="vw-osd vw-ch" title="Rang de favori AniList">
        <small>CH</small> {ch}
      </div>
      <div className="vw-kana" aria-hidden>
        ヴェイパーウェイヴ
      </div>

      <div className="vw-txt">
        <div className="vw-name fr-line" style={{ fontSize: fit(card.name, 1.45, 12, 0.8) }}>
          {card.name}
        </div>
        <div className="vw-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
