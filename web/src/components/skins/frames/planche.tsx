import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./planche.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Planche de manga » (id ticket), version 1 du 2026-12-10.
// Remplace le Theatre (rideaux rouges), que les deux joueurs n'aimaient pas.
// Theme : le perso devient le heros d'une planche de manga, en couleur sur
// une page imprimee. Emotion : le moment-choc, l'entree en scene du heros.
// Elements qui vont ensemble :
//   - la page : marge de papier grene, case bordee d'un trait d'encre tire
//     a la main ; l'image est imprimee dans la case (grain du papier) ;
//   - les traits de concentration (shuchusen) qui convergent vers le perso
//     depuis les bords de la case, sans toucher le centre ;
//   - les trames de points dans deux coins opposes ;
//   - l'onomatopee ドン en katakana, noir cerne de blanc, qui deborde ;
//   - le cartouche de narration (l'anime), la bulle (le nom), et le tampon
//     rouge hanko (le rang), comme sur une vraie planche.
// Animation : toutes les 3.2 s, un « choc » : l'onomatopee frappe, les
// traits de concentration clignotent comme une image d'impact, la bulle
// sursaute. Entre deux chocs, la page reste calme.
// L'image couvre toute la carte ; la marge de papier en cache les bords.
// Ancienne version de la semaine : frames/archive/theatre-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f2 = (n: number) => n.toFixed(2);

/** Case : bords interieurs de la marge de papier */
const X0 = 7;
const Y0 = 7;
const X1 = 213;
const Y1 = 300;
const PANEL = `M${X0} ${Y0} H${X1} V${Y1} H${X0} Z`;

/** Trace ferme lisse qui passe par les milieux des points (trait a main levee) */
function smooth(pts: Pt[]): string {
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const n = pts.length;
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M${f2(m0[0])} ${f2(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q${f2(p[0])} ${f2(p[1])} ${f2(m[0])} ${f2(m[1])}`;
  }
  return d + " Z";
}

/** Bord de case tire a la main : points tous les ~10 u, legerement decales */
function inkRect(seed: number, jitter: number): string {
  const r = rng(seed);
  const pts: Pt[] = [];
  const edge = (a: Pt, b: Pt, nx: number, ny: number) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(2, Math.round(len / 10));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const j = (r() - 0.5) * 2 * jitter;
      pts.push([a[0] + (b[0] - a[0]) * t + nx * j, a[1] + (b[1] - a[1]) * t + ny * j]);
    }
  };
  edge([X0, Y0], [X1, Y0], 0, 1);
  edge([X1, Y0], [X1, Y1], 1, 0);
  edge([X1, Y1], [X0, Y1], 0, 1);
  edge([X0, Y1], [X0, Y0], 1, 0);
  return smooth(pts);
}
const INK_A = inkRect(41, 0.35);
const INK_B = inkRect(97, 0.6);

/** Traits de concentration : coins effiles qui partent du bord de la case
 *  et s'arretent avant une ellipse autour du perso */
const CENTER: Pt = [110, 132];
function focus(seed: number, n: number): string {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = ((i + r() * 0.9) / n) * Math.PI * 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const tx = dx > 0 ? (X1 - CENTER[0]) / dx : (X0 - CENTER[0]) / dx;
    const ty = dy > 0 ? (Y1 - CENTER[1]) / dy : (Y0 - CENTER[1]) / dy;
    const t = Math.min(tx, ty) + 3;
    const k = 0.86 + r() * 0.42;
    const ix = CENTER[0] + dx * 82 * k;
    const iy = CENTER[1] + dy * 106 * k;
    if (Math.hypot(ix - CENTER[0], iy - CENTER[1]) > t - 6) continue;
    const w = 0.5 + r() * 1.7;
    const bx = CENTER[0] + dx * t;
    const by = CENTER[1] + dy * t;
    d += `M${f2(bx - dy * w)} ${f2(by + dx * w)} L${f2(ix)} ${f2(iy)} L${f2(bx + dy * w)} ${f2(by - dx * w)} Z `;
  }
  return d.trim();
}
const LINES_A = focus(1907, 120);
const LINES_B = focus(2207, 120);

/** Bulle du nom, a main levee, avec sa pointe tournee vers le perso */
const BUBBLE = (() => {
  const r = rng(73);
  const c: Pt = [96, 273];
  const rx = 70;
  const ry = 20;
  const t1 = -70;
  const t2 = -48;
  const pts: Pt[] = [];
  for (let a = t2; a <= t1 + 360; a += 9) {
    const k = 1 + (r() - 0.5) * 0.02;
    const rad = (a * Math.PI) / 180;
    pts.push([c[0] + Math.cos(rad) * rx * k, c[1] + Math.sin(rad) * ry * k]);
  }
  const end = (t1 * Math.PI) / 180;
  pts.push([c[0] + Math.cos(end) * rx, c[1] + Math.sin(end) * ry]);
  let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m: Pt = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += ` Q${f2(pts[i][0])} ${f2(pts[i][1])} ${f2(m[0])} ${f2(m[1])}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${f2(last[0])} ${f2(last[1])} Q133 248 153 235 Q140 252 ${f2(pts[0][0])} ${f2(pts[0][1])} Z`;
})();

/** Grain du papier, calcule une fois en image (pas de filtre par carte) */
const GRAIN = `data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3  0 0 0 0 0.26  0 0 0 0 0.2  0 0 0 0.55 0'/></filter><rect width='80' height='80' filter='url(#n)'/></svg>",
)}`;

export function PlancheDefs(): ReactElement {
  return (
    <>
      <linearGradient id="pm-paper" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fbf7ee"], [0.6, "#f2ebdc"], [1, "#e4d9c4"]]} />
      </linearGradient>
      <pattern id="pm-grain" width="40" height="40" patternUnits="userSpaceOnUse">
        <image href={GRAIN} width="40" height="40" />
      </pattern>
      <pattern id="pm-tone1" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx="1.6" cy="1.6" r="0.62" fill="#111" />
      </pattern>
      <pattern id="pm-tone2" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx="1.6" cy="1.6" r="1.12" fill="#111" />
      </pattern>
      <radialGradient id="pm-fade">
        <Stops s={[[0, "#fff"], [0.55, "rgba(255,255,255,0.6)"], [1, "rgba(255,255,255,0)"]]} />
      </radialGradient>
      <mask id="pm-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="307">
        <circle cx={X0} cy={Y0} r="68" fill="url(#pm-fade)" />
        <circle cx={X1} cy={Y1} r="86" fill="url(#pm-fade)" />
      </mask>
      <mask id="pm-m2" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="307">
        <circle cx={X0} cy={Y0} r="34" fill="url(#pm-fade)" />
        <circle cx={X1} cy={Y1} r="40" fill="url(#pm-fade)" />
      </mask>

      {/* La page : marge de papier grene et bord de case a l'encre */}
      <symbol id="pm-page" viewBox="0 0 220 307">
        <path d={`${FULL} ${PANEL}`} fillRule="evenodd" fill="url(#pm-paper)" />
        <path d={`${FULL} ${PANEL}`} fillRule="evenodd" fill="url(#pm-grain)" opacity="0.55" />
        <path d={INK_B} fill="none" stroke="#151312" strokeWidth="1" opacity="0.55" />
        <path d={INK_A} fill="none" stroke="#151312" strokeWidth="2.3" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

export function Planche({ card }: P) {
  return (
    <div className="sk sk-pm">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Impression : grain du papier sur l'image, trames dans deux coins */}
      <Layer className="pm-print">
        <rect width="220" height="307" fill="url(#pm-grain)" />
      </Layer>
      <Layer className="pm-tone">
        <rect width="220" height="307" fill="url(#pm-tone1)" mask="url(#pm-m1)" />
        <rect width="220" height="307" fill="url(#pm-tone2)" mask="url(#pm-m2)" />
      </Layer>

      {/* Traits de concentration : deux jeux qui alternent au moment du choc */}
      <Layer className="pm-lines">
        <g className="pm-burst">
          <path className="pm-la" d={LINES_A} fill="#111" />
          <path className="pm-lb" d={LINES_B} fill="#111" />
        </g>
      </Layer>

      <Layer>
        <use href="#pm-page" />
      </Layer>

      {/* Bulle du nom */}
      <Layer className="pm-bub">
        <g className="pm-jolt">
          <path d={BUBBLE} fill="#fffdf6" stroke="#151312" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </Layer>

      {/* Onomatopee : ド ン ! */}
      <Layer className="pm-sfx">
        <g transform="translate(186 62) rotate(9)">
          <g className="pm-hit">
            {(
              [
                ["ド", -4, -14, 31],
                ["ン", 3, 18, 31],
                ["！", 10, 40, 19],
              ] as [string, number, number, number][]
            ).map(([ch, x, y, s]) => (
              <g key={ch}>
                <text className="pm-k pm-k-out" x={x} y={y} fontSize={s} textAnchor="middle">
                  {ch}
                </text>
                <text className="pm-k" x={x} y={y} fontSize={s} textAnchor="middle">
                  {ch}
                </text>
              </g>
            ))}
          </g>
        </g>
      </Layer>

      <div className="pm-narr fr-line">{card.anime || "—"}</div>
      <div className="pm-name fr-line" style={{ fontSize: fit(card.name, 1.5, 12, 0.8) }}>
        {card.name}
      </div>
      <div className="pm-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
    </div>
  );
}
