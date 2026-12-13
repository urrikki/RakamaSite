import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, dir, disc, f2, grain, poly, rad, taper, trace, type Pt } from "../trace";
import "./sumi-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Encre et aquarelle » (id encre), refaite le 2026-12-12.
// Avant (2/4 et 1/1) : le lavis plaisait, mais la feuille etait nue autour.
// Theme : un paysage a l'encre de Chine qui pousse sur la page et entoure le
// perso. Emotion : la contemplation.
//   - le perso garde son lavis, en couleurs plus franches ;
//   - gauche : le bambou ; haut et droite : la branche de prunier en fleurs ;
//   - cotes : les grues ; bas : les montagnes dans la brume, le soleil rouge
//     qui porte le rang ;
//   - le nom au pinceau, le sceau rouge.
// Animation : les petales tombent, le bambou bouge au vent, les grues planent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#141a2c";

/** Papier d'aquarelle */
const PAPER = grain("0.06 0.08", "0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.55 -0.2", 180, 4);

/** Bambou : segments, noeuds, feuilles en bouquets */
const BAMBOO = (() => {
  const r = rng(17);
  const out = { wash: "", ink: "", knot: "", leaf: ["", "", ""] };
  for (const [x, w, b] of [[6, 10, 5], [22, 7, -3]] as const) {
    let y = 320;
    for (let i = 0; i < 8; i++) {
      const h = 38 + r() * 9;
      const at = (v: number) => x + b * Math.sin((v / 307) * 2.6);
      const seg = bez([[at(y), y - 1.2], [at(y - h / 2) + 0.6, y - h / 2], [at(y - h), y - h + 1.2]], 8);
      out.wash += taper(seg, (u) => w * (0.94 + 0.16 * Math.abs(u - 0.5)));
      out.ink += taper(seg.map(([a, c]) => [a - w * 0.3, c] as Pt), (u) => w * 0.2 * (1 - u * 0.5));
      out.knot += taper(bez([[at(y - h) - w * 0.66, y - h + 0.8], [at(y - h), y - h + 2.4], [at(y - h) + w * 0.66, y - h + 0.8]], 6), () => 1.9);
      y -= h;
    }
  }
  const tufts: [number, number, number, number][] = [[20, 12, 60, 8], [40, 2, 72, 6], [12, 74, 40, 6], [28, 128, 70, 6], [8, 176, 30, 6], [3, 34, 60, 5]];
  tufts.forEach(([x, y, a0, n], t) => {
    for (let i = 0; i < n; i++) {
      const a = rad(a0 + (i - n / 2) * 24 + (r() - 0.5) * 10);
      const l = 23 + r() * 14;
      out.leaf[(i + t) % 3] += taper(bez([[x, y], [x + Math.cos(a) * l * 0.5 + 1.6, y + Math.sin(a) * l * 0.5 - 2], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 12), (u) => 7.4 * Math.sin(Math.PI * Math.min(1, u ** 0.7 * 0.96 + 0.04)));
    }
  });
  return out;
})();

/** Branche de prunier : bras noueux, brindilles, fleurs posees dessus */
const PLUM = (() => {
  const r = rng(33);
  const arms: [Pt[], number][] = [
    [[[232, 52], [196, 8], [150, 34], [92, 10]], 11],
    [[[198, 27], [204, 62], [188, 78], [196, 110]], 7],
    [[[160, 22], [150, 0], [130, 2], [118, -8]], 5],
    [[[226, 44], [214, 92], [224, 128], [206, 168]], 8],
  ];
  let bark = "";
  let lit = "";
  const seats: Pt[] = [];
  for (const [p, w] of arms) {
    const line = bez(p, 34).map(([x, y], i) => [x + Math.sin(i * 1.4) * 1.1, y + Math.cos(i * 1.1) * 1.2] as Pt);
    bark += taper(line, (u) => w * (1 - u * 0.84) * (0.86 + Math.sin(u * 40) * 0.12));
    lit += taper(line.slice(2, 26).map(([x, y]) => [x - 0.6, y - w * 0.16] as Pt), (u) => w * 0.16 * (1 - u));
    for (let i = 5; i < 34; i += 4) {
      const { n, t } = dir(line, i);
      const s = i % 8 < 4 ? 1 : -1;
      const l = 8 + r() * 10;
      const end: Pt = [line[i][0] + n[0] * s * l + t[0] * l * 0.7, line[i][1] + n[1] * s * l + t[1] * l * 0.7];
      bark += taper(bez([line[i], [line[i][0] + n[0] * s * l * 0.3 + t[0] * l * 0.5, line[i][1] + n[1] * s * l * 0.3 + t[1] * l * 0.5], end], 8), (u) => 2.2 * (1 - u * 0.8));
      seats.push(end);
      if (r() < 0.75) seats.push([line[i][0] + (r() - 0.5) * 5, line[i][1] + (r() - 0.5) * 5]);
    }
  }
  return { bark, lit, flowers: seats.filter(([x, y]) => y > -4 && (y < 44 || x > 190)).map(([x, y], i) => ({ x, y, a: r() * 72, s: i % 4 === 3 ? 0.45 : 0.72 + r() * 0.42 })) };
})();
/** Petale rond de prunier, vers le haut */
const PETAL = "M0 -0.6 C-5.6 -3 -5.4 -10 0 -10.4 C5.4 -10 5.6 -3 0 -0.6 Z";

/** Montagnes : crete, masse et hachures d'encre qui descendent */
const peak = (pts: Pt[], seed: number) => {
  const r = rng(seed);
  let tex = "";
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < 5; k++) {
      const u = r();
      const [x, y] = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
      const l = 8 + r() * 20;
      const s = pts[i + 1][1] > pts[i][1] ? 1 : -1;
      tex += taper(bez([[x, y + 1], [x + s * l * 0.2, y + l * 0.5], [x + s * l * 0.6, y + l]], 7), (v) => 2.6 * (1 - v) * r() + 0.3);
    }
  }
  return { d: poly([...pts, [pts[pts.length - 1][0], 312], [pts[0][0], 312]]), line: taper(pts, () => 2.2), tex };
};
const HILLS = [
  peak([[-8, 236], [12, 214], [24, 224], [40, 200], [54, 222], [66, 232], [84, 252], [108, 262]], 3),
  peak([[112, 264], [140, 250], [156, 232], [168, 238], [186, 210], [200, 226], [212, 216], [228, 232]], 5),
  peak([[-8, 262], [20, 244], [46, 256], [70, 264], [110, 270], [150, 264], [180, 252], [204, 244], [228, 258]], 8),
];
/** Grue en vol : corps, ailes et bout noir des plumes */
const CRANE = {
  wing: "M-2 0 C-10 -6 -14 -18 -26 -22 C-22 -14 -20 -8 -14 -2 C-10 1 -5 2 -2 0 Z M2 -1 C8 -10 10 -20 22 -27 C20 -16 17 -8 12 -2 C8 1 5 1 2 -1 Z",
  tip: "M-26 -22 C-22 -14 -20 -8 -14 -2 L-11 -6 C-16 -11 -20 -18 -26 -22 Z M22 -27 C20 -16 17 -8 12 -2 L9 -6 C14 -12 17 -20 22 -27 Z",
  body: "M-9 4 C-4 -3 6 -4 11 -1 C17 2 20 0 25 -3 L27 -2 C22 3 17 6 11 4 C5 7 -3 8 -9 4 Z",
};
const PETALS = (() => {
  const r = rng(61);
  return Array.from({ length: 13 }, (_, i) => ({ x: i % 3 ? 78 + r() * 22 : r() * 20, t: 7 + r() * 5, d: -r() * 12, s: 0.55 + r() * 0.5 }));
})();

export function SumiDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-sb{--sb-paper:url("${PAPER}")}`}</style>
      <filter id="sb-wc" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="7" result="t" />
        <feColorMatrix in="t" type="matrix" values="1.5 0 0 0 -0.2  1.5 0 0 0 -0.2  1.5 0 0 0 -0.2  0 0 0 0 1" result="pig" />
        {/* Lavis : couleurs qui bavent a peine, pigment inegal */}
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="b" />
        <feDisplacementMap in="b" in2="t" scale="4" xChannelSelector="R" yChannelSelector="G" result="bleed" />
        <feColorMatrix in="bleed" type="saturate" values="1.45" result="sat" />
        <feComponentTransfer in="sat" result="light">
          <feFuncR type="linear" slope="0.78" intercept="0.2" />
          <feFuncG type="linear" slope="0.78" intercept="0.2" />
          <feFuncB type="linear" slope="0.78" intercept="0.2" />
        </feComponentTransfer>
        <feComposite in="light" in2="pig" operator="arithmetic" k1="0.26" k2="0.9" result="wash" />
        {/* Traits d'encre sur les contours francs */}
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
        <feGaussianBlur in="lum" stdDeviation="0.8" result="ls" />
        <feConvolveMatrix in="ls" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" preserveAlpha="true" result="edges" />
        <feColorMatrix in="edges" type="matrix" values="0 0 0 0 0.07  0 0 0 0 0.08  0 0 0 0 0.16  5.5 0 0 0 -0.12" result="ink" />
        <feMerge>
          <feMergeNode in="wash" />
          <feMergeNode in="ink" />
        </feMerge>
      </filter>
      {[["#7fa8c8", "#c8dcea"], ["#5c88b4", "#b0cce0"], ["#2c5478", "#e4eef4"]].map(([a, b], i) => (
        <linearGradient key={i} id={`sb-m${i}`} gradientUnits="userSpaceOnUse" x1="0" y1={[200, 208, 244][i]} x2="0" y2={[256, 258, 282][i]}>
          <Stops s={[[0, a], [1, b]]} />
        </linearGradient>
      ))}
      <linearGradient id="sb-stalk" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#3c7a6a"], [0.4, "#8cc8a0"], [1, "#4a9080"]]} />
      </linearGradient>
      <radialGradient id="sb-petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="11">
        <Stops s={[[0, "#fff0f2"], [0.5, "#ff8aa0"], [1, "#e8284c"]]} />
      </radialGradient>
      <symbol id="sb-flower" viewBox="-12 -12 24 24" overflow="visible">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a})`} fill="url(#sb-petal)" stroke={INK} strokeWidth="1.1" />
        ))}
        <path d={[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `M0 0 L${f2(Math.cos(rad(a)) * 4.4)} ${f2(Math.sin(rad(a)) * 4.4)}`).join(" ")} stroke={INK} strokeWidth="0.6" />
        <path d={[0, 45, 90, 135, 180, 225, 270, 315].map((a) => disc(Math.cos(rad(a)) * 4.6, Math.sin(rad(a)) * 4.6, 0.9)).join("")} fill="#ffd84a" />
      </symbol>
      <symbol id="sb-hills" viewBox="0 0 220 307">
        {HILLS.map((h, i) => (
          <g key={i}>
            <path d={h.d} fill={`url(#sb-m${i})`} />
            <path d={h.tex} fill={INK} opacity={0.5 + i * 0.12} />
            <path d={h.line} fill={INK} />
          </g>
        ))}
        {/* Pins sur la crete */}
        {[[52, 221, 1], [60, 227, 0.75], [160, 234, 0.9], [204, 243, 1.1], [18, 245, 1.1], [30, 249, 0.8]].map(([x, y, s], i) => (
          <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 2 V-14 M-7 -2 Q0 -6 7 -2 M-5.6 -6 Q0 -10 5.6 -6 M-4 -10 Q0 -13.6 4 -10" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        ))}
      </symbol>
      <symbol id="sb-tree" viewBox="0 0 220 307" overflow="visible">
        <path d={PLUM.bark} fill={INK} />
        <path d={PLUM.lit} fill="#8a94b4" opacity="0.75" />
        {PLUM.flowers.map((f, i) => (
          <use key={i} href="#sb-flower" x="-12" y="-12" width="24" height="24" transform={`translate(${f2(f.x)} ${f2(f.y)}) rotate(${f2(f.a)}) scale(${f2(f.s)})`} />
        ))}
      </symbol>
      <symbol id="sb-canes" viewBox="0 0 220 307" overflow="visible">
        <path d={BAMBOO.wash} fill="url(#sb-stalk)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={BAMBOO.ink} fill={INK} opacity="0.55" />
        <path d={BAMBOO.knot} fill={INK} />
      </symbol>
      {BAMBOO.leaf.map((d, i) => (
        <symbol key={i} id={`sb-leaf${i}`} viewBox="0 0 220 307" overflow="visible">
          <path d={d} fill={["#141a2c", "#2f8068", "#6cbc8c"][i]} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
        </symbol>
      ))}
      <symbol id="sb-crane" viewBox="-28 -28 56 38" overflow="visible">
        <path d="M-9 4 L-24 8 M-8 5 L-23 10" stroke={INK} strokeWidth="1.2" />
        <path d={CRANE.wing} fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={CRANE.tip} fill={INK} />
        <path d={CRANE.body} fill="#fff" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M25 -3 L33 -4 L27 -1 Z" fill={INK} />
        <path d={disc(24, -3, 1.7)} fill="#e0202c" />
      </symbol>
      <symbol id="sb-sun" viewBox="-24 -24 48 48" overflow="visible">
        <path d={trace(Array.from({ length: 15 }, (_, i) => [Math.cos(rad(i * 24)) * (21.4 + (i % 3) * 0.8), Math.sin(rad(i * 24)) * (21.4 + (i % 2) * 0.9)] as Pt))} fill="#e0202c" stroke="#a00c20" strokeWidth="1.2" />
        <path d={taper(bez([[-17, 6], [-18, -14], [6, -18]], 14), (u) => 3.4 * Math.sin(Math.PI * u))} fill="#ff7a6a" opacity="0.8" />
      </symbol>
    </>
  );
}

export function Sumi({ card }: P) {
  return (
    <div className="sk sk-sb">
      <Win x={0} y={0} w={220} h={307} className="sb-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sb-mist" />
      <div className="sb-sun" title="Rang de favori AniList">
        <svg viewBox="-24 -24 48 48" aria-hidden>
          <use href="#sb-sun" x="-24" y="-24" width="48" height="48" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.8, 4.2, 1.1) }}>{rankTxt(card.rank)}</b>
      </div>
      <Layer>
        <use href="#sb-hills" />
      </Layer>
      <i className="sb-fog" />
      <Layer>
        <use href="#sb-canes" />
      </Layer>
      {[0, 1, 2].map((i) => (
        <Layer key={i} className={`sb-leaf sb-leaf${i}`}>
          <use href={`#sb-leaf${i}`} />
        </Layer>
      ))}
      <Layer>
        <use href="#sb-tree" />
      </Layer>
      {[0, 1].map((i) => (
        <svg key={i} className={`sb-crane sb-crane${i}`} viewBox="-28 -28 56 38" aria-hidden>
          <use href="#sb-crane" x="-28" y="-28" width="56" height="38" />
        </svg>
      ))}
      {PETALS.map((b, i) => (
        <svg key={i} className="sb-petal" viewBox="-6 -11 12 12" style={{ left: `${f2(b.x)}%`, width: `${f2(b.s)}em`, height: `${f2(b.s)}em`, "--t": `${f2(b.t)}s`, "--d": `${f2(b.d)}s` } as CSSProperties} aria-hidden>
          <path d={PETAL} fill="#ff8aa0" stroke={INK} strokeWidth="1.1" />
        </svg>
      ))}
      <i className="sb-grain" />
      <div className="sb-name fr-line" style={{ fontSize: fit(card.name, 3.1, 11, 1.6) }}>
        {card.name}
      </div>
      <div className="sb-anime fr-line">{card.anime || "—"}</div>
      <span className="sb-seal">墨</span>
    </div>
  );
}
