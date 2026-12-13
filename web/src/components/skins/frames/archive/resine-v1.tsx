import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, curl, dir, disc, f2, taper, trace, type Pt } from "../trace";
import "./resine-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ambre » (id azulejo), refaite le 2026-12-12.
// Avant (2/3 et 2/2) : le perso etait tout teinte de brun, un seul moustique.
// Theme : la goutte d'ambre de quarante millions d'annees, ou la foret est
// restee prise avec le perso. Emotion : la curiosite du naturaliste.
//   - le perso garde ses couleurs, a peine rechauffees ;
//   - haut : la resine coule en grosses gouttes brillantes ; la plus grosse
//     porte le rang ;
//   - cotes : scarabee d'emeraude, libellule, moustique, fourmi, fougeres ;
//   - bas : la resine epaisse, les feuilles prises dedans, le nom en or.
// Animation : une goutte tombe, une lumiere passe dans la pierre, les bulles
// montent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#3a0f02";

/** Bord interieur de la resine : gouttes en haut, vagues sur les cotes et en bas */
const HOLE: Pt[] = (() => {
  const top: Pt[] = [];
  /** x de la goutte, profondeur, demi-largeur */
  const drips: [number, number, number][] = [[34, 76, 8], [66, 33, 7], [97, 22, 6.4], [127, 31, 7], [158, 24, 6.4], [187, 62, 8.4]];
  drips.forEach(([x, y, w], i) => {
    const gap = i ? 8 : 44;
    top.push([x - w - 4.4, gap], [x - w, y - w * 1.6], [x - w * 1.14, y - w * 0.3], [x, y + w * 0.8], [x + w * 1.14, y - w * 0.3], [x + w, y - w * 1.6], [x + w + 4.4, i < 5 ? 8 : 42]);
  });
  const right: Pt[] = [[207, 74], [202, 104], [208, 132], [200, 160], [205, 188], [197, 216]];
  const bottom: Pt[] = [[180, 239], [150, 243], [124, 252], [96, 248], [66, 254], [38, 240]];
  const left: Pt[] = [[24, 214], [14, 186], [21, 158], [12, 130], [18, 102], [13, 72]];
  return [...top, ...right, ...bottom, ...left];
})();
const EDGE = trace(HOLE);
/** Reflets le long du bord et dans les gouttes */
const SHINE = [[34, 58, 13], [187, 46, 12], [66, 20, 8], [127, 19, 8], [97, 12, 6], [158, 13, 6]].map(([x, y, l]) => taper(bez([[x - 3, y - l], [x - 4.4, y], [x - 3.4, y + l]], 10), (u) => 2.6 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)))).join("");

/** Fougere prise dans la resine : nervure et folioles */
function fern(x: number, y: number, a: number, L: number, k: number) {
  const line = curl(x, y, a, L, () => k, 22);
  let leaf = "";
  for (let i = 1; i < 22; i++) {
    const { t, n } = dir(line, i);
    const l = L * 0.24 * Math.sin(Math.PI * Math.min(1, (i / 22) * 0.86 + 0.14));
    for (const s of [1, -1]) leaf += taper(bez([line[i], [line[i][0] + n[0] * s * l * 0.6 + t[0] * l * 0.1, line[i][1] + n[1] * s * l * 0.6 + t[1] * l * 0.1], [line[i][0] + n[0] * s * l + t[0] * l * 0.6, line[i][1] + n[1] * s * l + t[1] * l * 0.6]], 6), (u) => 3 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.16)));
  }
  return { leaf, stem: taper(line, (u) => 1.8 - u * 1.2) };
}
const FERNS = [fern(-4, 60, 64, 62, -2.4), fern(226, 180, 116, 62, 1.6), fern(6, 304, -78, 64, 2.2), fern(214, 306, -104, 58, -2.4), fern(112, 4, 170, 40, 1)];
/** Feuille de chene fossile */
const OAK = trace([[0, 18], [-3, 12], [-9, 13], [-8, 7], [-13, 3], [-9, -2], [-12, -9], [-6, -10], [-5, -17], [0, -20], [5, -17], [6, -10], [12, -9], [9, -2], [13, 3], [8, 7], [9, 13], [3, 12]]);

const BUBBLES = (() => {
  const r = rng(77);
  return Array.from({ length: 22 }, (_, i) => ({ x: i % 3 === 0 ? r() * 100 : i % 2 ? r() * 12 : 88 + r() * 12, y: i % 3 === 0 ? 82 + r() * 15 : 22 + r() * 70, s: 0.3 + r() * r() * 0.9, t: 3 + r() * 3 }));
})();

export function ResineDefs(): ReactElement {
  return (
    <>
      <linearGradient id="re-amber" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="60" y2="307">
        <Stops s={[[0, "#ffd252"], [0.16, "#f59a1c"], [0.45, "#e87c10"], [0.74, "#b8480a"], [1, "#641a04"]]} />
      </linearGradient>
      <linearGradient id="re-emerald" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#b8ffc0"], [0.35, "#2cc87a"], [0.75, "#0c7a6a"], [1, "#083c48"]]} />
      </linearGradient>
      <linearGradient id="re-wing" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f0fbff" stopOpacity="0.95" />
        <stop offset="1" stopColor="#8adcf0" stopOpacity="0.7" />
      </linearGradient>
      <radialGradient id="re-drop" cx="0.36" cy="0.4" r="0.75">
        <Stops s={[[0, "#fff0a0"], [0.4, "#ffb830"], [0.8, "#e87410"], [1, "#9a3606"]]} />
      </radialGradient>
      <linearGradient id="re-gold" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffbd8"], [0.45, "#ffd860"], [0.55, "#f2a41e"], [1, "#ffe890"]]} />
      </linearGradient>
      <symbol id="re-mass" viewBox="0 0 220 307">
        <path d={`${FULL} ${EDGE}`} fillRule="evenodd" fill="url(#re-amber)" opacity="0.88" />
        {FERNS.map((f, i) => (
          <g key={i} opacity="0.92">
            <path d={f.leaf} fill={i % 2 ? "#8a7a1c" : "#6c6a14"} stroke={INK} strokeWidth="0.7" strokeLinejoin="round" />
            <path d={f.stem} fill={INK} />
          </g>
        ))}
        <path d={EDGE} fill="none" stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
        <path d={EDGE} fill="none" stroke="#ffe27a" strokeWidth="1.5" strokeLinejoin="round" />
        <path d={SHINE} fill="#fffbe0" opacity="0.95" />
        {/* Feuilles fossiles */}
        {[[42, 286, -34, 0.95, "#c8642a"], [182, 288, 28, 1, "#8a3a18"], [86, 300, 80, 0.6, "#a84c1c"]].map(([x, y, a, s, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} opacity="0.9">
            <path d={OAK} fill={c as string} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M0 24 V-16 M0 8 L-7 3 M0 8 L7 3 M0 0 L-7 -5 M0 0 L7 -5 M0 -8 L-4 -12 M0 -8 L4 -12" stroke={INK} strokeWidth="1.1" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </symbol>
      <symbol id="re-beetle" viewBox="-24 -26 48 52" overflow="visible">
        <path d="M-9 -8 L-19 -14 L-22 -20 M9 -8 L19 -14 L22 -20 M-11 2 L-21 2 L-24 7 M11 2 L21 2 L24 7 M-9 10 L-17 17 L-17 24 M9 10 L17 17 L17 24" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-5 -16 C-8 -22 -14 -23 -15 -20 M5 -16 C8 -22 14 -23 15 -20" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d={trace([[0, -20], [6, -17], [7, -12], [0, -10], [-7, -12], [-6, -17]])} fill="#0c7a6a" stroke={INK} strokeWidth="1.6" />
        <path d={trace([[0, -13], [9, -12], [12, -5], [0, -2], [-12, -5], [-9, -12]])} fill="url(#re-emerald)" stroke={INK} strokeWidth="1.6" />
        <path d="M0 -4 C9 -7 14 0 13 8 C12 16 6 21 0 22 C-6 21 -12 16 -13 8 C-14 0 -9 -7 0 -4 Z" fill="url(#re-emerald)" stroke={INK} strokeWidth="1.8" />
        <path d="M0 -4 V22 M-5 -3 C-8 6 -7 14 -4 19 M5 -3 C8 6 7 14 4 19" fill="none" stroke={INK} strokeWidth="1" />
        <path d="M-9.6 0 C-11 5 -10 10 -8 14" fill="none" stroke="#eaffe0" strokeWidth="1.9" strokeLinecap="round" />
      </symbol>
      <symbol id="re-fly" viewBox="-30 -22 60 56" overflow="visible">
        {[[-30, -14, -8], [-27, 2, 5]].map(([x, y, b], i) => (
          <g key={i}>
            {[1, -1].map((s) => (
              <path key={s} d={`M0 ${i * 4 - 8} C${s * x * -0.4} ${y + b} ${s * -x} ${y - 5} ${s * -x} ${y + 1} C${s * -x} ${y + 6} ${s * x * -0.4} ${i * 4 - 1} 0 ${i * 4 - 5} Z`} fill="url(#re-wing)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
            ))}
            <path d={`M-25 ${y + 1} L-4 ${i * 4 - 7} M25 ${y + 1} L4 ${i * 4 - 7}`} stroke={INK} strokeWidth="0.6" />
          </g>
        ))}
        <path d={taper(bez([[0, -4], [1.6, 14], [0, 33]], 14), (u) => 4.6 - u * 2)} fill="#28a0c8" stroke={INK} strokeWidth="1.4" />
        <path d="M-2 4 H2.6 M-1.6 10 H3 M-1.4 16 H3 M-1.4 22 H2.4 M-1.2 28 H1.8" stroke={INK} strokeWidth="1.1" />
        <ellipse cy="-6" rx="4" ry="6" fill="#1c78a8" stroke={INK} strokeWidth="1.4" />
        <path d={disc(-2.8, -14, 3) + disc(2.8, -14, 3)} fill="#e8402a" stroke={INK} strokeWidth="1.3" />
      </symbol>
      <symbol id="re-ant" viewBox="-18 -12 36 24" overflow="visible">
        <path d="M-2 2 L-6 9 L-11 10 M1 2 L1 10 L-2 12 M4 2 L9 8 L12 11 M-2 -2 L-6 -8 L-11 -8 M1 -2 L2 -9 L-1 -11 M4 -2 L10 -8 L13 -7 M12 -1 L17 -5 M12 1 L18 2" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="-10" rx="6.4" ry="4.6" fill="#8a2a10" stroke={INK} strokeWidth="1.3" />
        <ellipse cx="1" rx="5" ry="2.8" fill="#a83c18" stroke={INK} strokeWidth="1.2" />
        <circle cx="10" r="3.6" fill="#a83c18" stroke={INK} strokeWidth="1.2" />
        <path d="M-13 -2 Q-10 -4 -7 -2.4" fill="none" stroke="#ffb080" strokeWidth="1.3" strokeLinecap="round" />
      </symbol>
      <symbol id="re-gnat" viewBox="-30 -30 60 60" overflow="visible">
        <path d="M-3 -3 L-12 -13 L-23 -9 L-27 -14 M-1 -2 L-9 5 L-20 4 L-25 11 M1 0 L-5 12 L-15 17 L-17 25 M3 -4 L9 -16 L21 -17 L26 -23 M4 -1 L14 -6 L23 1 L29 0 M3 2 L11 9 L17 19 L25 22" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M1 -3 C-9 2 -19 14 -17 21 C-10 22 0 10 3 0 Z M3 -2 C6 8 6 21 1 26 C-5 22 -3 8 0 -1 Z" fill="url(#re-wing)" stroke={INK} strokeWidth="0.9" />
        <path d="M0 2 C-3 8 -4.4 15 -4 21 C-1 20 2 12 3 4 Z" fill="#6a1c08" stroke={INK} strokeWidth="0.8" />
        <ellipse cx="2" cy="-1.6" rx="4" ry="4.8" fill="#4a1204" />
        <circle cx="4.4" cy="-7" r="2.8" fill="#6a1c08" />
        <path d="M5 -9 L9 -20 M4 -9 L3 -15 M6 -8.4 L11 -13" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
      </symbol>
      <symbol id="re-bead" viewBox="-20 -30 40 52" overflow="visible">
        <path d="M0 -30 C2 -18 18 -10 18 4 C18 14 10 21 0 21 C-10 21 -18 14 -18 4 C-18 -10 -2 -18 0 -30 Z" fill="url(#re-drop)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d={taper(bez([[-9, -10], [-15, 0], [-11, 11]], 12), (u) => 3.4 * Math.sin(Math.PI * u))} fill="#fffbe0" />
        <path d="M6 16 Q13 13 14 6" fill="none" stroke="#ffe27a" strokeWidth="1.8" strokeLinecap="round" />
      </symbol>
    </>
  );
}

const BUGS: [string, string, number, number, number, number][] = [
  ["re-fly", "-30 -22 60 56", 93.6, 41, 5.2, 24],
  ["re-beetle", "-24 -26 48 52", 6.4, 53, 4, 18],
  ["re-gnat", "-30 -30 60 60", 92.6, 62, 4.6, -10],
  ["re-ant", "-18 -12 36 24", 8.6, 73, 3.4, -58],
  ["re-ant", "-18 -12 36 24", 50, 81.4, 2.8, 6],
];

export function Resine({ card }: P) {
  return (
    <div className="sk sk-re">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="re-warm" />
      <Layer>
        <use href="#re-mass" />
      </Layer>
      <i className="re-lamp" />
      {BUBBLES.map((b, i) => (
        <i key={i} className="re-bubble" style={{ left: `${f2(b.x)}%`, top: `${f2(b.y)}%`, width: `${f2(b.s)}em`, height: `${f2(b.s)}em`, "--t": `${f2(b.t)}s`, "--i": i } as CSSProperties} />
      ))}
      {BUGS.map(([id, box, x, y, w, a], i) => {
        const [bx, by, bw, bh] = box.split(" ").map(Number);
        return (
          <svg key={i} className="re-bug" viewBox={box} style={{ left: `${x}%`, top: `${y}%`, width: `${w}em`, height: `${f2((w * bh) / bw)}em`, rotate: `${a}deg` }} aria-hidden>
            <use href={`#${id}`} x={bx} y={by} width={bw} height={bh} />
          </svg>
        );
      })}
      <svg className="re-fall" viewBox="-20 -30 40 52" aria-hidden>
        <use href="#re-bead" x="-20" y="-30" width="40" height="52" />
      </svg>
      <div className="re-rank" title="Rang de favori AniList">
        <svg viewBox="-20 -30 40 52" aria-hidden>
          <use href="#re-bead" x="-20" y="-30" width="40" height="52" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.6, 4.2, 0.95) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="re-name" style={{ fontSize: fit(card.name, 2.5, 11.5, 1.3) }}>
        <svg role="img" aria-label={card.name}>
          <text className="re-under" y="0.34em">
            {card.name}
          </text>
          <text y="0.34em" fill="url(#re-gold)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="re-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
