import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, disc, f2, rad, taper, trace } from "../trace";
import "./ete-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Plage » (id carte-a-jouer), refaite le 2026-12-12.
// Avant (1/1) : le sable cachait le bas, le nom s'effacait avec la vague.
// Theme : l'apres-midi parfaite a la plage. Emotion : les vacances.
//   - haut : le parasol raye a gauche, la bouee de sauvetage (le rang) a droite,
//     des mouettes ;
//   - cotes : la planche de surf plantee dans le sable, les hibiscus ;
//   - bas : la mer et son ecume, puis le sable : chateau, crabe, ballon,
//     coquillages ; le nom toujours lisible, en lettres de glace a l'eau.
// Animation : les vagues vont et viennent, le parasol ondule, le crabe se
// dandine, les mouettes planent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#0f2a52";

/** Parasol vu de dessous : centre, rayon ; toiles festonnees en couronne */
const BROLLY = (() => {
  const n = 12;
  const R = 74;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * 360, ((i + 1) / n) * 360];
    const p = (t: number, d: number) => `${f2(Math.cos(rad(t)) * d)} ${f2(Math.sin(rad(t)) * d)}`;
    out.push(`M0 0 L${p(a, R)} Q${p((a + b) / 2, R * 0.9)} ${p(b, R)} Z`);
  }
  return out;
})();

/** Vague : bord d'ecume festonne */
function surf(y: number, seed: number) {
  const r = rng(seed);
  let d = `M-20 ${y}`;
  let x = -20;
  const bubbles: string[] = [];
  while (x < 240) {
    const w = 10 + r() * 14;
    const h = 2.5 + r() * 3.5;
    d += ` q${f2(w / 2)} ${f2(h)} ${f2(w)} 0`;
    if (r() > 0.4) bubbles.push(disc(x + w / 2, y - 3 - r() * 4, 0.8 + r()));
    x += w;
  }
  return { edge: d, end: x, bubbles: bubbles.join("") };
}
const S1 = surf(247, 4);
const S2 = surf(255, 9);
const waveBody = (s: typeof S1, top: number) => `${s.edge} V${top} C${f2(s.end - 60)} ${top - 5} 160 ${top + 5} 110 ${top} S20 ${top - 4} -20 ${top} Z`;

/** Hibiscus : cinq petales, coeur, pistil */
const PETAL = trace([[0, 0, 1], [-9, -8], [-11, -19], [-4, -24], [0, -21], [5, -24], [11, -18], [9, -8]]);
const FLOWERS: [number, number, number, string, string, number][] = [[10, 176, 0.86, "#ff4f8b", "#ffd0e0", 12], [25, 196, 0.62, "#ffb52e", "#fff0c0", 50], [5, 203, 0.7, "#ff7a4a", "#ffe0c8", 84]];
const LEAVES: [number, number, number, number][] = [[14, 186, 20, 34], [8, 168, -14, 32], [30, 190, 62, 28], [4, 206, 120, 30], [26, 208, 108, 26], [0, 190, -50, 26]];
const leafPath = (l: number) => taper(bez([[0, 0], [l * 0.12, -l * 0.5], [0, -l]], 12), (u) => Math.sin(Math.PI * Math.min(1, u * 0.88 + 0.1)) * l * 0.42);

const GRAINS = (() => {
  const r = rng(61);
  let d = "";
  for (let i = 0; i < 130; i++) d += disc(r() * 220, 264 + r() * 42, 0.3 + r() * 0.5);
  return d;
})();

export function EteDefs(): ReactElement {
  return (
    <>
      <linearGradient id="px-sea" gradientUnits="userSpaceOnUse" x1="0" y1="222" x2="0" y2="258">
        <Stops s={[[0, "#1a8fe0"], [0.5, "#1fc4dc"], [1, "#8af0e0"]]} />
      </linearGradient>
      <linearGradient id="px-sand" gradientUnits="userSpaceOnUse" x1="0" y1="246" x2="0" y2="307">
        <Stops s={[[0, "#e8b878"], [0.22, "#ffe0a0"], [1, "#f0b264"]]} />
      </linearGradient>
      <linearGradient id="px-board" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#fff6e0"], [0.3, "#ffffff"], [0.7, "#ffe2b0"], [1, "#e0a868"]]} />
      </linearGradient>
      <radialGradient id="px-shade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="74">
        <stop offset="0" stopColor="#0f2a52" stopOpacity="0.35" />
        <stop offset="0.5" stopColor="#0f2a52" stopOpacity="0" />
        <stop offset="1" stopColor="#0f2a52" stopOpacity="0.22" />
      </radialGradient>
      <linearGradient id="px-title" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff27a"], [0.5, "#ff9a3a"], [1, "#ff3f7e"]]} />
      </linearGradient>
      <symbol id="px-brolly" viewBox="-76 -76 152 152" overflow="visible">
        {BROLLY.map((d, i) => (
          <path key={i} d={d} fill={["#ff4a5c", "#fffaf0", "#22b8d8", "#fffaf0"][i % 4]} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        ))}
        <circle r="70" fill="url(#px-shade)" />
        <circle r="5" fill="#ffd23f" stroke={INK} strokeWidth="1.8" />
      </symbol>
      <symbol id="px-buoy" viewBox="-30 -30 60 60" overflow="visible">
        <circle r="21" fill="none" stroke={INK} strokeWidth="17" />
        <circle r="21" fill="none" stroke="#fffaf0" strokeWidth="13.6" />
        <circle r="21" fill="none" stroke="#ff3f4e" strokeWidth="13.6" strokeDasharray="16.5 16.5" strokeDashoffset="8" />
        <path d="M-18 -17 A25 25 0 0 1 4 -25" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
        <circle r="13.4" fill="#12639c" stroke={INK} strokeWidth="1.6" />
        <path d="M-28 0 Q-31 -20 -14 -25 M14 -25 Q31 -20 28 0 M28 4 Q30 22 12 26 M-12 26 Q-30 22 -28 4" fill="none" stroke="#ffd23f" strokeWidth="1.8" />
      </symbol>
      <symbol id="px-boards" viewBox="0 0 220 307">
        <g transform="translate(203 214) rotate(8)">
          <path d={trace([[0, -86, 1], [12, -62], [16, -20], [14, 26], [8, 48], [-8, 48], [-14, 26], [-16, -20], [-12, -62]])} fill="url(#px-board)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M-14.6 -34 Q0 -22 14.6 -34 V-22 Q0 -10 -15.6 -22 Z" fill="#ff4a5c" stroke={INK} strokeWidth="1.1" />
          <path d="M-15.8 -16 Q0 -4 15.8 -16 V-4 Q0 8 -16 -4 Z" fill="#ffd23f" stroke={INK} strokeWidth="1.1" />
          <path d="M-16 2 Q0 14 16 2 V14 Q0 26 -15.4 14 Z" fill="#22b8d8" stroke={INK} strokeWidth="1.1" />
          <path d="M0 -84 V46" stroke={INK} strokeWidth="0.9" />
          <path d="M-8 -60 Q-11 -50 -11.6 -40" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
        {LEAVES.map(([x, y, a, l], i) => (
          <path key={i} d={leafPath(l)} transform={`translate(${x} ${y}) rotate(${a})`} fill={i % 2 ? "#2f9e58" : "#55c265"} stroke="#0c4030" strokeWidth="1.2" />
        ))}
        {FLOWERS.map(([x, y, s, c, p, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            {[0, 72, 144, 216, 288].map((t) => (
              <g key={t} transform={`rotate(${t})`}>
                <path d={PETAL} fill={c} stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
                <path d="M0 -4 V-17 M-2 -5 L-6 -15 M2 -5 L6 -15" stroke={p} strokeWidth="1.2" strokeLinecap="round" />
              </g>
            ))}
            <path d="M0 0 Q6 -6 5 -15" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <path d="M0 0 Q6 -6 5 -15" fill="none" stroke="#ffe27a" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ))}
      </symbol>
      <symbol id="px-strand" viewBox="0 0 220 307">
        <path d="M-10 254 Q50 249 110 255 T230 252 V312 H-10 Z" fill="url(#px-sand)" />
        <path d={GRAINS} fill="#b8783c" opacity="0.55" />
      </symbol>
      <symbol id="px-toys" viewBox="0 0 220 307">
        <ellipse cx="199" cy="262" rx="24" ry="5" fill="#ffd894" stroke="#b8783c" strokeWidth="1" />
        {/* Chateau de sable */}
        <g transform="translate(24 284)" stroke="#7a4418" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M-18 8 V-12 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 V8 Z" fill="#f4c070" />
          <path d="M-21 8 V-20 h3.4 v3 h3.4 v-3 h3.4 V8 Z M11 8 V-20 h3.4 v3 h3.4 v-3 h3.4 V8 Z" fill="#ffd894" />
          <path d="M-5 8 V-26 h3.4 v3 h3.4 v-3 H5 V8 Z" fill="#ffe2a8" />
          <path d="M-2.6 8 V2 a2.6 2.6 0 0 1 5.2 0 V8 Z" fill="#7a4418" />
          <path d="M0 -26 V-38 L9 -34.6 L0 -31.4" fill="#ff4a5c" />
        </g>
        {/* Ballon */}
        <g transform="translate(196 285)">
          <circle r="13" fill="#fffaf0" stroke={INK} strokeWidth="1.8" />
          <path d="M0 -3 C-4 -8 -4 -12 -1 -13 A13 13 0 0 0 -11.6 -6 C-8 -7 -4 -6 0 -3 Z M0 -3 C5 -6 9 -5 12.6 -3 A13 13 0 0 1 10 8.4 C8 4 5 0 0 -3 Z M0 -3 C-1 4 -3 9 -6 11.6 A13 13 0 0 1 -12.8 2 C-9 2 -4 0 0 -3 Z" fill="#ff4a5c" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M0 -3 C5 0 8 4 10 8.4 A13 13 0 0 1 -6 11.6 C-3 9 -1 4 0 -3 Z" fill="#22b8d8" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        </g>
        <path d={trace([[52, 296], [54.6, 301], [60, 301.6], [56, 305], [57, 310], [52, 307.4], [47, 310], [48, 305], [44, 301.6], [49.4, 301]])} fill="#ff8a4a" stroke="#8a3208" strokeWidth="1.1" />
      </symbol>
      <symbol id="px-crab" viewBox="-20 -16 40 28" overflow="visible">
        <path d="M-9 4 L-15 8 M-8 7 L-13 12 M9 4 L15 8 M8 7 L13 12 M-9 -1 L-14 -5 M9 -1 L14 -5" stroke="#7a140c" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M-13 -5 C-20 -6 -20 -15 -13 -15 L-14.4 -10.6 L-9.6 -13 C-8 -8 -10 -5 -13 -5 Z M13 -5 C20 -6 20 -15 13 -15 L14.4 -10.6 L9.6 -13 C8 -8 10 -5 13 -5 Z" fill="#ff5a3c" stroke="#7a140c" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M-11 2 C-11 -7 11 -7 11 2 C11 9 -11 9 -11 2 Z" fill="#ff5a3c" stroke="#7a140c" strokeWidth="1.5" />
        <path d="M-4 -4 V-9 M4 -4 V-9" stroke="#7a140c" strokeWidth="1.6" />
        <path d={disc(-4, -10, 2.4) + disc(4, -10, 2.4)} fill="#fff" stroke="#7a140c" strokeWidth="1" />
        <path d={disc(-3.6, -10, 1) + disc(4.4, -10, 1)} fill="#1a0a08" />
        <path d="M-3.4 3 Q0 6 3.4 3" fill="none" stroke="#7a140c" strokeWidth="1.2" strokeLinecap="round" />
      </symbol>
      <symbol id="px-gull" viewBox="-16 -10 32 18" overflow="visible">
        <path d="M0 4 C-3 -3 -8 -6 -16 -5 C-11 -3 -8 0 -4 5 C-2 7 2 7 4 5 C8 0 11 -3 16 -5 C8 -6 3 -3 0 4 Z" fill="#fff" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M0 6 l2.6 1.6 l-2.6 1 Z" fill="#ff9a2a" stroke={INK} strokeWidth="0.7" />
      </symbol>
    </>
  );
}

const GULLS: [number, number, number][] = [[112, 18, 1], [136, 32, 0.72], [92, 34, 0.6]];

export function Ete({ card }: P) {
  return (
    <div className="sk sk-px">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="px-light" />
      <div className="px-brolly">
        <svg viewBox="-76 -76 152 152" aria-hidden>
          <use href="#px-brolly" x="-76" y="-76" width="152" height="152" />
        </svg>
      </div>
      {GULLS.map(([x, y, s], i) => (
        <div key={i} className="px-gull" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, scale: s, "--i": i } as CSSProperties}>
          <svg viewBox="-16 -10 32 18" aria-hidden>
            <use href="#px-gull" x="-16" y="-10" width="32" height="18" />
          </svg>
        </div>
      ))}
      <Layer>
        <path d="M-10 238 C40 232 80 242 120 237 S200 232 230 237 V262 H-10 Z" fill="url(#px-sea)" stroke={INK} strokeWidth="1.4" />
        <path d="M8 243 q6 -3 12 0 t12 0 M70 246 q6 -3 12 0 t12 0 M128 243 q6 -3 12 0 t12 0" fill="none" stroke="#e8ffff" strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer>
        <use href="#px-strand" />
      </Layer>
      {[S2, S1].map((s, i) => (
        <Layer key={i} className={`px-surf px-surf${i}`}>
          <path d={waveBody(s, 241 - i * 2)} fill="url(#px-sea)" opacity={i ? 1 : 0.8} />
          <path d={s.edge} fill="none" stroke="#1a7fa8" strokeWidth="6.4" strokeLinejoin="round" opacity="0.45" />
          <path d={s.edge} fill="none" stroke="#ffffff" strokeWidth="4.4" strokeLinejoin="round" />
          <path d={s.bubbles} fill="#fff" />
        </Layer>
      ))}
      <Layer>
        <use href="#px-boards" />
        <use href="#px-toys" />
      </Layer>
      <div className="px-crab">
        <svg viewBox="-20 -16 40 28" aria-hidden>
          <use href="#px-crab" x="-20" y="-16" width="40" height="28" />
        </svg>
      </div>
      <div className="px-rank" title="Rang de favori AniList">
        <svg viewBox="-30 -30 60 60" aria-hidden>
          <use href="#px-buoy" x="-30" y="-30" width="60" height="60" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.2, 4, 0.78) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="px-name" style={{ fontSize: fit(card.name, 2.5, 10, 1.3) }}>
        <svg role="img" aria-label={card.name}>
          <text y="0.34em" className="px-under">
            {card.name}
          </text>
          <text y="0.34em" className="px-mid">
            {card.name}
          </text>
          <text y="0.34em" fill="url(#px-title)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="px-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
