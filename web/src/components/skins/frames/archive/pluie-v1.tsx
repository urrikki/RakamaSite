import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, rankTxt, rng } from "../kit";
import { f2, poly, taper, type Pt } from "../trace";
import "./pluie-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Orage » (id synthwave), version du 2026-12-13.
// La phrase : le perso est derriere une vitre pleine de buee, un soir d'orage.
// Construction B, un temps qu'il fait. La lumiere : les lampes de la ville,
// floues dans la buee, et l'eclair. Le motif, d'une seule famille : l'eau, en
// buee, en gouttes et en coulures. Chaque goutte montre l'image a l'envers,
// comme une vraie goutte.
// Le nom et le rang : ecrits au doigt dans la buee, et ils coulent.
// Animation : la buee remonte, un eclair l'allume, une main l'essuie. Au
// survol, c'est la souris qui essuie, et la buee revient derriere elle.
// Squelette : le perso au clair dans la trace de la main, nom penche en bas a
// gauche sur deux lignes, rang en haut a droite.
// Ancienne version : frames/archive/raijin-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const uri = (s: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(s)}")`;

/** La trace de la main : un seul geste en zigzag, en biais, les doigts debordent sur les cotes */
const WIPE: Pt[] = [[30, 62], [120, 20], [22, 102], [194, 46], [14, 146], [208, 88], [18, 186], [210, 130], [34, 214], [206, 170], [84, 222], [190, 202]];
const svgMask = (inner: string) =>
  uri(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'><filter id='b' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='2.6'/></filter><mask id='m'><rect width='220' height='307' fill='#fff'/><g filter='url(#b)' fill='none' stroke='#000' stroke-linecap='round'>${inner}</g></mask><rect width='220' height='307' mask='url(#m)'/></svg>`,
  );
/** La buee, moins la trace de la main */
const MIST = svgMask(`<path d='${poly(WIPE, false)}' stroke-width='33' stroke-linejoin='round'/>`);

/** Gouttes posees : x, y (unites), diametre, allongement. Jamais sur le milieu du visage. */
const DROPS = (() => {
  const r = rng(4021);
  const out: [number, number, number, number][] = [];
  for (let k = 0; out.length < 70 && k < 4000; k++) {
    const x = 4 + r() * 212;
    const y = 4 + r() * 299;
    const u = (x - 110) / 78;
    const v = (y - 126) / 100;
    const d = u * u + v * v;
    if (d < 1) continue;
    const s = 3 + r() ** 2.4 * 12;
    // La place du nom et du rang reste libre
    if ((y > 206 && x < 176) || (x > 146 && y < 34)) continue;
    if (out.some(([a, b, t]) => Math.hypot(a - x, b - y) < (t + s) * 0.62 + 2.4)) continue;
    out.push([x, y, s, 1 + r() * 0.28]);
  }
  return out.sort((a, b) => a[2] - b[2]);
})();

/** Gouttes qui coulent : x, depart, arrivee (%), taille, duree, retard */
const RUN: [number, number, number, number, number, number][] = [
  [8.5, 6, 92, 0.95, 7.4, 0.6],
  [93, 14, 96, 1.1, 8.6, 3.1],
  [24, 63, 99, 0.8, 6.2, 5],
  [79, 60, 99, 0.95, 9.4, 1.8],
  [15.5, 2, 58, 0.7, 10.6, 6.4],
];

/** Lampes de la ville, en rangs comme des fenetres au loin : x, y, rayon, couleur */
const LAMPS: [number, number, number, number][] = (() => {
  const r = rng(909);
  return Array.from({ length: 34 }, (_, i) => {
    const row = i % 4;
    return [r() * 220, 228 + row * 19 + r() * 9, 2.4 + r() * 2.6 + row * 1.1, r() < 0.28 ? 1 : 0] as [number, number, number, number];
  });
})();
/** Fines perles d'eau prises dans la buee */
const BEADS = (() => {
  const r = rng(58);
  return Array.from({ length: 420 }, () => {
    const x = r() * 220;
    const y = r() * 307;
    const s = 0.25 + r() ** 2 * 0.75;
    return `M${f2(x - s)} ${f2(y)} a${f2(s)} ${f2(s)} 0 1 0 ${f2(2 * s)} 0 a${f2(s)} ${f2(s)} 0 1 0 ${f2(-2 * s)} 0`;
  }).join("");
})();

const BOLT = (() => {
  const r = rng(12);
  let pts: Pt[] = [[196, -6], [172, 150]];
  for (let k = 0, amp = 40; k < 4; k++, amp *= 0.5) {
    pts = pts.flatMap((p, i) => {
      const q = pts[i + 1];
      return q ? [p, [(p[0] + q[0]) / 2 + (r() - 0.5) * amp, (p[1] + q[1]) / 2 + (r() - 0.5) * amp * 0.4] as Pt] : [p];
    });
  }
  const limb = (i: number, s: number, l: number) =>
    taper(Array.from({ length: 6 }, (_, j) => [pts[i][0] + s * j * l * 0.16 + (r() - 0.5) * 5, pts[i][1] + j * l * 0.17] as Pt), (v) => 1.5 * (1 - v));
  return taper(pts, (u) => 3.2 * (1 - u * 0.8)) + limb(5, 1, 46) + limb(8, -1, 58) + limb(11, 1, 30);
})();

export function PluieDefs(): ReactElement {
  return (
    <>
      <radialGradient id="pluie-amber">
        <Stops s={[[0, "#ffd79a"], [0.72, "#ffb35c"], [0.9, "#ff9d3d"], [1, "#ff9d3d00"]]} />
      </radialGradient>
      <radialGradient id="pluie-blue">
        <Stops s={[[0, "#bfe0ff"], [0.72, "#86bdf5"], [0.9, "#6aa8ec"], [1, "#6aa8ec00"]]} />
      </radialGradient>
      <symbol id="pluie-lamps" viewBox="0 0 220 307" overflow="visible">
        {LAMPS.map(([x, y, r, c], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={`url(#pluie-${c ? "blue" : "amber"})`} opacity={0.35 + ((i * 7) % 5) * 0.13} />
        ))}
      </symbol>
      <symbol id="pluie-beads" viewBox="0 0 220 307" overflow="visible">
        <path d={BEADS} fill="#0a1630" opacity="0.4" transform="translate(0 0.35)" />
        <path d={BEADS} fill="#e2eeff" opacity="0.5" />
      </symbol>
    </>
  );
}

const Photo = ({ src }: { src: string }) => <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />;

export function Pluie({ card }: P) {
  const words = card.name.split(" ");
  // Deux lignes au plus, comme on ecrit sur une vitre : le plus long mot commande la taille
  const lines = words.length > 1 ? [words[0], words.slice(1).join(" ")] : words;
  const size = Math.min(lines.length > 1 ? 3.5 : 4.6, 33 / Math.max(...lines.map((l) => l.length)));
  return (
    <div className="sk sk-pluie" style={{ "--mist": MIST } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="pluie-photo">
        <Photo src={card.image} />
      </Win>

      {/* La buee : l'image floue, refroidie, avec les lampes de la ville */}
      <div className="pluie-mist">
        <Win x={-14} y={-14} w={248} h={335}>
          <Photo src={card.image} />
        </Win>
        <i />
        <Layer className="pluie-city">
          <use href="#pluie-lamps" />
        </Layer>
        <Layer>
          <use href="#pluie-beads" />
        </Layer>
      </div>
      {/* La buee qui remonte sur le perso, puis qu'une main essuie */}
      <div className="pluie-breath" aria-hidden>
        <Win x={-14} y={-14} w={248} h={335}>
          <Photo src={card.image} />
        </Win>
        <i />
      </div>

      {/* L'eclair, dehors, qui allume toute la buee */}
      <i className="pluie-flash" />
      <Layer className="pluie-bolt">
        <path d={BOLT} fill="#fbfdff" />
      </Layer>

      {/* Les coulures : un filet de vitre propre derriere une goutte */}
      {RUN.map(([x, y0, y1, s, t, d], i) => (
        <div key={i} className="pluie-run" style={{ left: `${x}%`, top: `${y0}%`, height: `${y1 - y0}%`, width: `${s}em`, "--t": `${t}s`, "--d": `${-d}s` } as CSSProperties} aria-hidden>
          <i />
          <b style={{ backgroundImage: `url(${card.image})` }} />
        </div>
      ))}

      {/* Les gouttes posees */}
      <div className="pluie-drops" aria-hidden>
        {DROPS.map(([x, y, s, k], i) => (
          <b key={i} style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, width: `${f2(s / 10)}em`, height: `${f2((s / 10) * k)}em`, backgroundImage: `url(${card.image})`, backgroundPosition: `${f2(100 - x / 2.2)}% ${f2(100 - y / 3.07)}%` }} />
        ))}
      </div>

      {/* Ecrit au doigt */}
      <div className="pluie-hand">
        <div className="pluie-name" style={{ fontSize: `${f2(size)}em` }}>
          {lines.map((l, i) => (
            <span key={i} style={{ marginLeft: i ? "0.5em" : 0, "--i": i } as CSSProperties}>
              {l}
              {i === lines.length - 1 && [0, 1, 2].map((k) => <i key={k} className="pluie-drip" />)}
            </span>
          ))}
        </div>
        <div className="pluie-anime fr-line">{card.anime || "—"}</div>
      </div>
      <div className="pluie-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
