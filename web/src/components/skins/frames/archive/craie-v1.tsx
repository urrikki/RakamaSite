import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, starPts } from "../kit";
import { bez, curl, disc, f2, grain, poly, rad, star, taper, trace, type Pt } from "../trace";
import "./craie-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tableau noir » (id tableau), refaite le 2026-12-12.
// Avant (2/3 et 1/1) : le pastel avait perdu le dessin a la craie de la toute
// premiere version, et le tableau etait vide.
// Theme : le dernier jour d'ecole, la classe a couvert le tableau de dessins.
// Emotion : la nostalgie joyeuse.
//   - le perso est dessine a la craie : traits blancs, couleurs posees a plat
//     selon la clarte (les yeux restent nets) ;
//   - tout autour : les dessins de la classe, en craies de couleur ;
//   - haut droite : le rang, note entouree en rouge ;
//   - bas : le nom a la craie, la baguette avec livres, pomme et brosse.
// Animation : l'avion en papier vole, l'etoile tourne, la note se reentoure.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#1a1410";
const CH = { w: "#fbfaf0", y: "#ffe26a", p: "#ff9ac4", b: "#8ad8ff", g: "#a4f08a", o: "#ffb070", v: "#ccb0ff" } as const;
type Chalk = keyof typeof CH;

/** Grain du tableau, et grain de la craie pour les textes */
const DUST = grain("0.011 0.02", "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.42", 240);

const ring = (x: number, y: number, r: number, a = 1) => trace(Array.from({ length: 9 }, (_, i) => [x + Math.cos(rad(i * 40 + 8)) * r * (1 + (i % 3) * 0.02), y + Math.sin(rad(i * 40 + 8)) * r * a] as Pt));
const petals = (x: number, y: number, n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 360;
    const at = (d: number, k: number) => `${f2(x + Math.cos(rad(a + k)) * d)} ${f2(y + Math.sin(rad(a + k)) * d)}`;
    return `M${at(r * 0.3, 0)} C${at(r, -38)} ${at(r * 1.25, -14)} ${at(r * 1.1, 0)} C${at(r * 1.25, 14)} ${at(r, 38)} ${at(r * 0.3, 0)} Z`;
  }).join(" ");
const swirl = (x: number, y: number, s: number) => `M${curl(x, y, 0, s, (u) => 34 - u * 24, 34).map(([a, b]) => `${f2(a)} ${f2(b)}`).join(" L")}`;

/** Dessins de la classe : trace, craie, rempli de hachures ou non */
const DOODLES: [string, Chalk, boolean?][] = [
  // Gauche, de haut en bas
  [star(starPts(17, 46, 5, 13, 5.8)), "y", true],
  [petals(13, 94, 7, 11), "p", true],
  [ring(13, 94, 3.6), "y", true],
  ["M14 106 C12 116 16 124 13 136 M14 118 C6 112 3 116 4 121 C9 123 12 122 14 118 M14 126 C21 120 25 123 25 128 C20 131 16 130 14 126", "g"],
  [ring(17, 158, 10.5), "o", true],
  ["M-1 165 C4 170 34 154 37 147 C38 143 33 143 28 147", "v"],
  ["M6 192 Q4 184 9 180 M20 180 Q27 184 24 193 Q22 203 14 203 Q7 203 6 192 M6 189 L3 178 L11 182 M18 181 L26 177 L24 188 M11 190 v2.6 M19 190 v2.6 M14 196 h2.4 M2 194 h-5 M2 198 l-5 2 M28 193 h5 M28 197 l5 2", "w"],
  [swirl(12, 224, 62), "b"],
  // Droite
  ["M196 92 C188 100 190 108 196 113 V119 H210 V113 C216 108 218 98 210 92 C206 89 200 89 196 92 Z", "y", true],
  ["M197 123 H209 M199 127 H207 M186 96 L180 93 M187 108 L181 111 M193 86 L190 80 M213 86 L216 80", "w"],
  ["M206 152 C200 141 188 145 190 155 C191 163 200 168 206 174 C212 168 221 163 222 155 C223 145 211 142 206 152 Z", "p", true],
  ["M197 184 V196 L187 214 Q185 219 191 219 H215 Q221 219 218 214 L208 196 V184 M194 184 H211", "b"],
  ["M192 205 H213 L218 214 Q220 218 214 218 H191 Q186 218 188 213 Z", "g", true],
  [ring(200, 210, 2) + ring(207, 213, 1.5) + ring(203, 178, 2.2) + ring(208, 171, 1.4), "w"],
  // Haut
  ["M92 8 C86 12 88 20 96 19 C92 26 102 30 106 24 C112 29 120 23 115 17 C121 13 115 5 109 8 C105 2 95 3 92 8 Z", "b", true],
  ["M62 24 V10 L74 7 V21 M62 24 A4 3.2 0 1 1 61.9 23 M74 21 A4 3.2 0 1 1 73.9 20", "w"],
  ["M128 8 L121 20 H127 L123 31 L135 16 H128 L133 8 Z", "o", true],
];
const WORDS: [string, number, number, number, number, Chalk][] = [
  ["E = mc²", 30, 17, 11, -9, "w"],
  ["夢", 205, 246, 19, 9, "v"],
  ["π", 33, 76, 12, 12, "g"],
  ["+", 190, 138, 12, 0, "y"],
  ["100 !", 22, 246, 9.5, -12, "o"],
];
/** Pile de livres : y, x, largeur, hauteur, couleur */
const BOOKS: [number, number, number, number, string, string][] = [[289, 6, 48, 9, "#d8404a", "#ffd28a"], [281, 9, 42, 8, "#2f7fd0", "#fff"], [274, 5, 43, 7, "#f2b233", "#7a3a10"]];

export function CraieDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-tb{--tb-dust:url("${DUST}")}`}</style>
      {/* Dessin a la craie : contours blancs granuleux, aplats de couleur selon la clarte */}
      <filter id="tb-chalk" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum" />
        <feGaussianBlur in="lum" stdDeviation="0.6" result="soft" />
        <feConvolveMatrix in="soft" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e1" />
        <feColorMatrix in="e1" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.96  4.5 0 0 0 -0.16" result="lines" />
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="3" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.2 0 0 0 -0.35" result="grain" />
        <feComposite in="lines" in2="grain" operator="in" result="chalk" />
        <feColorMatrix in="SourceGraphic" type="saturate" values="1.5" result="sat" />
        <feColorMatrix in="sat" type="matrix" values="0.82 0 0 0 0.17  0 0.82 0 0 0.17  0 0 0.82 0 0.17  0.6 1 0.34 0 -0.04" result="pastel" />
        <feTurbulence type="fractalNoise" baseFrequency="0.5 0.9" numOctaves="2" seed="11" result="s" />
        <feColorMatrix in="s" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -0.02" result="strokes" />
        <feComposite in="pastel" in2="strokes" operator="in" result="fill" />
        <feMerge>
          <feMergeNode in="fill" />
          <feMergeNode in="chalk" />
        </feMerge>
      </filter>
      <filter id="tb-rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="5" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -0.55" result="g" />
        <feComposite in="SourceGraphic" in2="g" operator="in" />
      </filter>
      {(Object.keys(CH) as Chalk[]).map((c) => (
        <pattern key={c} id={`tb-h${c}`} width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-52)">
          <path d="M0 1.3 H2.6" stroke={CH[c]} strokeWidth="1.5" opacity="0.75" />
        </pattern>
      ))}
      <linearGradient id="tb-wood" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffd9a0"], [0.18, "#d8944e"], [0.55, "#a8622c"], [1, "#5c2e12"]]} />
      </linearGradient>
      <radialGradient id="tb-apple" cx="0.35" cy="0.3" r="0.8">
        <Stops s={[[0, "#ff9a7a"], [0.35, "#f03a3a"], [1, "#981430"]]} />
      </radialGradient>
      <symbol id="tb-doodles" viewBox="0 0 220 307">
        <g filter="url(#tb-rough)" strokeLinecap="round" strokeLinejoin="round">
          {DOODLES.map(([d, c, h], i) => (
            <path key={i} d={d} fill={h ? `url(#tb-h${c})` : "none"} stroke={CH[c]} strokeWidth="2.1" />
          ))}
          {WORDS.map(([t, x, y, s, a, c]) => (
            <text key={t} transform={`translate(${x} ${y}) rotate(${a})`} fontFamily="'Kalam', cursive" fontWeight="700" fontSize={s} fill={CH[c]} textAnchor="middle">
              {t}
            </text>
          ))}
        </g>
      </symbol>
      <symbol id="tb-desk" viewBox="0 0 220 307">
        <path d="M-6 297 H226 V312 H-6 Z" fill="url(#tb-wood)" stroke={INK} strokeWidth="1.8" />
        <path d="M0 302 C50 300 90 304 140 302 S200 301 220 303" fill="none" stroke="#6e3a16" strokeWidth="0.9" opacity="0.7" />
        {BOOKS.map(([y, x, w, h, c, l], i) => (
          <g key={i} stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
            <path d={`M${x} ${y} h${w} q-3 ${h / 2} 0 ${h} h${-w} q-5 ${-h / 2} 0 ${-h} Z`} fill={c} />
            <path d={`M${x + w - 1} ${y + 1.8} q-2 ${h / 2 - 1.8} 0 ${h - 3.6} h-7 v${-(h - 3.6)} Z`} fill="#fff6e0" strokeWidth="0.9" />
            <path d={`M${x + 8} ${y + h / 2} h${w - 24}`} stroke={l} strokeWidth="1.8" />
          </g>
        ))}
        {/* Pomme */}
        <path d={trace([[196, 278], [204, 275], [211, 281], [209, 293], [201, 298], [196, 296.6], [191, 298], [183, 293], [181, 281], [188, 275]])} fill="url(#tb-apple)" stroke={INK} strokeWidth="1.7" />
        <path d="M196 279 C196 274 197 271 200 268" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M198 274 C203 267 210 268 213 271 C209 276 203 277 198 274 Z" fill="#5cc04a" stroke={INK} strokeWidth="1.3" />
        <path d="M186 281 Q184 286 186 290" fill="none" stroke="#ffd0c0" strokeWidth="2" strokeLinecap="round" />
        {/* Craies */}
        <g stroke={INK} strokeWidth="1.3">
          <rect x="62" y="294" width="17" height="4.6" rx="1.8" fill="#fff" />
          <rect x="82" y="294.4" width="11" height="4.4" rx="1.8" fill="#ff9ac4" />
          <rect x="146" y="294.2" width="14" height="4.5" rx="1.8" fill="#ffe26a" />
          <rect x="163" y="294.4" width="9" height="4.4" rx="1.8" fill="#8ad8ff" />
        </g>
      </symbol>
      <symbol id="tb-plane" viewBox="-16 -12 32 24" overflow="visible">
        <path d={poly([[16, -8], [-15, -3], [-5, 2]])} fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={poly([[16, -8], [-5, 2], [-2, 11], [2, 4.6]])} fill="#c8d8e8" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={poly([[16, -8], [2, 4.6], [9, 9]])} fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

/** Cercle rouge de la note, trace d'un trait qui depasse */
const MARK = taper([...bez([[168, 20], [172, 4], [214, 2], [215, 24]], 20), ...bez([[215, 26], [214, 46], [166, 48], [166, 24]], 20), ...bez([[166, 22], [168, 8], [190, 5], [206, 8]], 14)], (u) => 1.6 + Math.sin(u * 9) * 0.5);
const TRAIL = bez([[26, 62], [6, 70], [30, 88], [38, 62]], 20);

export function Craie({ card }: P) {
  return (
    <div className="sk sk-tb">
      <Win x={0} y={0} w={220} h={307} className="tb-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#tb-doodles" />
        <path d={TRAIL.filter((_, i) => i % 2).map(([x, y]) => disc(x, y, 0.9)).join("")} fill={CH.w} />
        <path className="tb-ring" d={MARK} fill="#ff5a5a" />
      </Layer>
      <svg className="tb-plane" viewBox="-16 -12 32 24" aria-hidden>
        <use href="#tb-plane" x="-16" y="-12" width="32" height="24" />
      </svg>
      <div className="tb-rank" style={{ fontSize: fit(rankTxt(card.rank), 2, 4.4, 1.2) } as CSSProperties} title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
      <Layer>
        <use href="#tb-desk" />
      </Layer>
      <div className="tb-name fr-line" style={{ fontSize: fit(card.name, 2.6, 10.5, 1.4) }}>
        {card.name}
      </div>
      <div className="tb-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
