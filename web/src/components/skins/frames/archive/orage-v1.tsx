import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./orage-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Orage » (id synthwave), version du 2026-12-11.
// Remplace la Tempete (archivee dans frames/archive/).
// Le perso sous un orage de nuit : l'image est plongee dans un bleu
// d'encre sous des nuages lourds qui derivent, la pluie tombe en biais.
// Toutes les 6 s, un eclair : l'image s'illumine d'un coup (double flash
// puis decroissance), un eclair fractal (calcule par deplacement du point
// milieu, avec branches) zebre un coin du ciel, loin du visage, la carte
// tremble au tonnerre. Les eclairs alternent entre le coin gauche et le
// coin droit. Nom en italique dramatique, rang en alerte meteo.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Eclair fractal : deplacement du point milieu, puis quelques branches */
function bolt(seed: number, x0: number, y0: number, x1: number, y1: number): { main: string; branches: string } {
  const r = rng(seed);
  let pts: [number, number][] = [
    [x0, y0],
    [x1, y1],
  ];
  let amp = Math.hypot(x1 - x0, y1 - y0) * 0.22;
  for (let k = 0; k < 6; k++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const off = (r() - 0.5) * amp;
      next.push([(ax + bx) / 2 + (-(by - ay) / len) * off, (ay + by) / 2 + ((bx - ax) / len) * off], pts[i]);
    }
    pts = next;
    amp *= 0.55;
  }
  const line = (p: [number, number][]) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
  let branches = "";
  for (let b = 0; b < 3; b++) {
    const i = 8 + Math.floor(r() * (pts.length - 20));
    let [x, y] = pts[i];
    const dir = r() < 0.5 ? -1 : 1;
    const seg: [number, number][] = [[x, y]];
    for (let s = 0; s < 9; s++) {
      x += dir * (2 + r() * 4);
      y += 2 + r() * 4;
      seg.push([x + (r() - 0.5) * 3, y]);
    }
    branches += line(seg) + " ";
  }
  return { main: line(pts), branches };
}
const BOLT_L = bolt(5, 30, -4, 16, 120);
const BOLT_R = bolt(19, 186, -4, 206, 112);

/** Pluie en biais : traits fins rendus une fois */
function rain(seed: number, n: number, len: number, op: number): string {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = r() * 120;
    const y = r() * 120;
    s += `<path d='M${x.toFixed(1)} ${y.toFixed(1)} l${(-len * 0.28).toFixed(1)} ${len}' stroke='#cfe4ff' stroke-width='0.6' opacity='${(op * (0.5 + r() * 0.5)).toFixed(2)}'/>`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>${s}</svg>`);
}
/** Nuages : bruit fractal sombre, rendu une fois */
const CLOUDS = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='160'><filter id='c' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.012 0.03' numOctaves='4' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.05  0 0 0 0 0.07  0 0 0 0 0.14  -2.4 0 0 0 1.75'/></filter><rect width='300' height='160' filter='url(#c)'/></svg>`,
);

const VARS = {
  "--og-rain1": rain(7, 60, 14, 0.55),
  "--og-rain2": rain(13, 40, 22, 0.35),
  "--og-clouds": CLOUDS,
} as CSSProperties;

function Bolt({ b, cls }: { b: { main: string; branches: string }; cls: string }) {
  return (
    <g className={`og-bolt ${cls}`}>
      <path d={`${b.main} ${b.branches}`} stroke="#9fc4ff" strokeWidth="7" opacity="0.18" />
      <path d={`${b.main} ${b.branches}`} stroke="#cfe0ff" strokeWidth="3" opacity="0.45" />
      <path d={b.branches} stroke="#fff" strokeWidth="0.8" />
      <path d={b.main} stroke="#fff" strokeWidth="1.6" />
    </g>
  );
}

export function OrageDefs(): ReactElement {
  return <></>;
}

export function Orage({ card }: P) {
  return (
    <div className="sk sk-og" style={VARS}>
      <div className="og-shake">
        <Win x={0} y={0} w={220} h={307} className="og-photo">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="og-dark" />
        <i className="og-clouds" />
        <i className="og-glow og-glow-l" />
        <i className="og-glow og-glow-r" />
        <Layer className="og-bolts">
          <Bolt b={BOLT_L} cls="og-l" />
          <Bolt b={BOLT_R} cls="og-r" />
        </Layer>
        <i className="og-flash" />
        <i className="og-rain og-rain1" />
        <i className="og-rain og-rain2" />
      </div>
      <div className="og-alert">
        <svg viewBox="0 0 10 14" aria-hidden>
          <path d="M6 0 L1 8 H4.6 L3.4 14 L9 5 H5.4 Z" />
        </svg>
        <b>{rankTxt(card.rank)}</b>
      </div>
      <div className="og-title">
        <div className="og-name fr-line" style={{ fontSize: fit(card.name, 2, 11, 1.1) }}>
          {card.name}
        </div>
        <div className="og-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
