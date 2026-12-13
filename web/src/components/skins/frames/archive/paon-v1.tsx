import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import { MIRROR, bez, dir, disc, f2, rad, taper, trace, type Pt } from "../trace";
import "./paon-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Verre de Lalique » (id annees-folles), refaite le 2026-12-12.
// Avant (3/2 et 1/2) : les plumes ne montaient que du bas, et le verre gris
// effacait le perso.
// Theme : le grand panneau aux paons d'un paquebot des annees 1920. Emotion :
// le faste.
//   - le perso est net, en couleurs, derriere un verre clair ;
//   - haut et cotes : la roue, plumes calculees barbe par barbe, dont les yeux
//     entourent le perso ;
//   - bas : deux paons face a face, leurs aigrettes ; entre eux le nom ;
//   - haut : le medaillon d'opale en eventail, avec le rang.
// Animation : les yeux des plumes s'allument l'un apres l'autre, les paons
// bougent la tete, une lumiere passe dans le verre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#06202e";

/** Plume pour une taille donnee : barbes, rachis, oeil au bout (vers le haut) */
const PLUME = (() => {
  const L = 66;
  const spine = bez([[0, 0], [2.4, -L * 0.5], [0, -L]], 26);
  let barbs = "";
  let lit = "";
  for (let i = 4; i < 27; i++) {
    const { t, n } = dir(spine, i);
    const w = 6 + 9.5 * Math.sin(Math.min(1, i / 23) * Math.PI * 0.62);
    for (const s of [1, -1]) {
      const p = spine[i];
      const c: Pt = [p[0] + n[0] * s * w * 0.5 + t[0] * 2, p[1] + n[1] * s * w * 0.5 + t[1] * 2];
      const e: Pt = [p[0] + n[0] * s * w + t[0] * 9, p[1] + n[1] * s * w + t[1] * 9];
      const d = taper(bez([p, c, e], 6), (u) => 3 - u * 2.2);
      if (i % 2) barbs += d;
      else lit += d;
    }
  }
  return { spine: taper(spine, (u) => 2 - u * 0.9), barbs, lit };
})();
const EYE = "M0 11 C-10 7 -12.4 -4 -8 -11 C-5 -15.4 5 -15.4 8 -11 C12.4 -4 10 7 0 11 Z";

/** Plumes : pied (hors carte), cap en degres, taille ; miroir a droite */
const FAN: [number, number, number, number][] = [
  [-34, 196, 72, 0.92], [-40, 158, 80, 0.98], [-40, 118, 92, 0.98], [-36, 80, 108, 0.94], [-24, 40, 126, 0.88], [4, 2, 146, 0.72], [38, -24, 158, 0.8], [72, -32, 170, 0.78],
];
/** Deuxieme rang, plus petit, entre les grandes */
const FAN2: [number, number, number, number][] = [[-30, 138, 86, 0.6], [-30, 99, 100, 0.6], [-26, 60, 118, 0.6], [-28, 178, 76, 0.6], [56, -24, 164, 0.5], [92, -26, 176, 0.5], [18, -16, 150, 0.5]];
const tf = ([x, y, a, s]: [number, number, number, number]) => `translate(${x} ${y}) rotate(${a}) scale(${s})`;

/** Corps du paon de gauche, tourne vers la droite */
const NECK = bez([[10, 318], [4, 262], [46, 262], [37, 224]], 34);
const SCALES = (() => {
  let d = "";
  for (let i = 3; i < 28; i += 2) {
    const { n } = dir(NECK, i);
    const w = 11.5 * (1 - i / 44);
    for (let k = -1; k <= 1; k++) {
      const [x, y] = [NECK[i][0] + (n[0] * k * w) / 1.5, NECK[i][1] + (n[1] * k * w) / 1.5];
      d += `M${f2(x - 3.2)} ${f2(y - 1)} q3.2 4.6 6.4 0 `;
    }
  }
  return d;
})();
const CREST = [-64, -48, -32, -16, 0].map((a) => {
  const e: Pt = [35 + Math.sin(rad(a)) * 19, 214 - Math.cos(rad(a)) * 19];
  return { l: taper(bez([[35, 216], [35 + Math.sin(rad(a)) * 9, 214 - Math.cos(rad(a)) * 10], e], 8), () => 1.5), e };
});
/** Sol en eventail art deco sous le nom */
const DECO = Array.from({ length: 23 }, (_, i) => {
  const a = rad(-180 + i * (180 / 22));
  return `M110 330 L${f2(110 + Math.cos(a) * 150)} ${f2(330 + Math.sin(a) * 92)}`;
}).join(" ");

export function PaonDefs(): ReactElement {
  return (
    <>
      <radialGradient id="pn-eye" cx="0.5" cy="0.6" r="0.62">
        <Stops s={[[0, "#ffe890"], [0.5, "#f0b030"], [0.78, "#4fd09a"], [1, "#0f8a80"]]} />
      </radialGradient>
      <radialGradient id="pn-core" cx="0.45" cy="0.4" r="0.7">
        <Stops s={[[0, "#5ad8ff"], [0.5, "#1c6ae0"], [1, "#1a1c80"]]} />
      </radialGradient>
      <linearGradient id="pn-neck" gradientUnits="userSpaceOnUse" x1="4" y1="226" x2="44" y2="300">
        <Stops s={[[0, "#6ae8ff"], [0.3, "#1f9ce8"], [0.65, "#1c48c0"], [1, "#0c7a80"]]} />
      </linearGradient>
      <linearGradient id="pn-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fffbd8"], [0.35, "#ffd870"], [0.65, "#d08c24"], [1, "#fff0b0"]]} />
      </linearGradient>
      <radialGradient id="pn-opal" cx="0.36" cy="0.3" r="0.85">
        <Stops s={[[0, "#ffffff"], [0.35, "#d0f4ff"], [0.65, "#b8c4ff"], [0.85, "#ffd0ea"], [1, "#8ae0d8"]]} />
      </radialGradient>
      <linearGradient id="pn-foot" gradientUnits="userSpaceOnUse" x1="0" y1="236" x2="0" y2="307">
        <stop offset="0" stopColor="#0a4a5c" stopOpacity="0" />
        <stop offset="0.35" stopColor="#0a4458" stopOpacity="0.88" />
        <stop offset="1" stopColor="#081c3a" />
      </linearGradient>
      <symbol id="pn-plume" viewBox="-24 -84 48 90" overflow="visible">
        <path d={PLUME.barbs} fill="#128a7c" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
        <path d={PLUME.lit} fill="#58d89c" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
        <path d={PLUME.spine} fill="#ffe9a0" stroke={INK} strokeWidth="0.7" />
        <g transform="translate(0 -66)">
          <path d={EYE} fill="url(#pn-eye)" stroke={INK} strokeWidth="1.6" transform="scale(1.16)" />
          <path d="M0 8 C-7 5 -8.6 -3 -4.8 -7 C-2.8 -8.8 -0.8 -8 0 -5.4 C0.8 -8 2.8 -8.8 4.8 -7 C8.6 -3 7 5 0 8 Z" fill="url(#pn-core)" stroke={INK} strokeWidth="1.1" />
          <path d="M-7.6 -9.6 Q-10.4 -4 -8.4 2" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
        </g>
      </symbol>
      <symbol id="pn-fan" viewBox="0 0 220 307" overflow="visible">
        {["", MIRROR].map((m, k) => (
          <g key={k} transform={m}>
            {FAN2.map((f, i) => (
              <use key={i} href="#pn-plume" x="-24" y="-84" width="48" height="90" transform={tf(f)} />
            ))}
            {FAN.map((f, i) => (
              <use key={i} href="#pn-plume" x="-24" y="-84" width="48" height="90" transform={tf(f)} />
            ))}
          </g>
        ))}
      </symbol>
      <symbol id="pn-base" viewBox="0 0 220 307">
        <path d="M0 236 H220 V307 H0 Z" fill="url(#pn-foot)" />
        <path d={DECO} stroke="url(#pn-gold)" strokeWidth="1" opacity="0.55" />
        <path d="M-4 303 H224" stroke="#ffd870" strokeWidth="1.6" />
      </symbol>
      <symbol id="pn-bird" viewBox="0 0 220 307" overflow="visible">
        {CREST.map((c, i) => (
          <g key={i}>
            <path d={c.l} fill="#ffe9a0" stroke={INK} strokeWidth="0.8" />
            <path d={disc(c.e[0], c.e[1], 2.8)} fill="#28b8e0" stroke={INK} strokeWidth="1.2" />
          </g>
        ))}
        <path d={taper(NECK, (u) => 46 - 37 * Math.min(1, u * 1.25) + (u > 0.9 ? (u - 0.9) * 20 : 0))} fill="url(#pn-neck)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d={SCALES} fill="none" stroke="#9af0ff" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
        <path d={trace([[30, 226], [28, 217], [34, 211], [42, 212], [46, 218, 1], [44, 225], [38, 230]])} fill="#1c6ae0" stroke={INK} strokeWidth="1.9" />
        <path d="M45 216 L56 220 L45 223 Z" fill="url(#pn-gold)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M33 216 Q39 212 44 216 Q39 222 33 219 Z" fill="#fff" stroke={INK} strokeWidth="0.9" />
        <path d={disc(39.4, 216.8, 2)} fill={INK} />
        <path d={disc(40, 216.2, 0.7)} fill="#fff" />
      </symbol>
      <symbol id="pn-medal" viewBox="-40 -32 80 62" overflow="visible">
        {Array.from({ length: 9 }, (_, i) => -80 + i * 20).map((a, i) => (
          <path key={a} d={taper(bez([[0, 0], [0, -16], [0, -33]], 10), (u) => 3 + u * 8.4)} transform={`rotate(${a})`} fill={i % 2 ? "url(#pn-gold)" : "#128a9c"} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        ))}
        <path d="M-26 0 C-26 -16 -14 -22 0 -22 C14 -22 26 -16 26 0 C26 12 14 18 0 18 C-14 18 -26 12 -26 0 Z" fill="url(#pn-gold)" stroke={INK} strokeWidth="1.8" />
        <path d="M-21.6 -1 C-21.6 -13 -12 -18 0 -18 C12 -18 21.6 -13 21.6 -1 C21.6 9 12 14 0 14 C-12 14 -21.6 9 -21.6 -1 Z" fill="url(#pn-opal)" stroke={INK} strokeWidth="1.2" />
        <path d="M-15 -8 Q-8 -14 2 -14.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </symbol>
    </>
  );
}

/** Yeux qui s'allument : centre calcule depuis le pied de chaque plume */
const GLOW = FAN.slice(0, 6).flatMap(([x, y, a, s]) => {
  const [ex, ey] = [x + Math.sin(rad(a)) * 66 * s, y - Math.cos(rad(a)) * 66 * s];
  return [[ex, ey], [220 - ex, ey]];
});

export function Paon({ card }: P) {
  return (
    <div className="sk sk-pn">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pn-glass" />
      <Layer>
        <use href="#pn-fan" />
      </Layer>
      {GLOW.map(([x, y], i) => (
        <i key={i} className="pn-glow" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--i": i } as CSSProperties} />
      ))}
      <i className="pn-beam" />
      <Layer>
        <use href="#pn-base" />
      </Layer>
      {[0, 1].map((i) => (
        <div key={i} className="pn-side" style={{ transform: i ? "scaleX(-1)" : undefined }}>
          <svg className="pn-bird" viewBox="0 0 220 307" preserveAspectRatio="none" style={{ "--i": i } as CSSProperties} aria-hidden>
            <use href="#pn-bird" />
          </svg>
        </div>
      ))}
      <div className="pn-medal" title="Rang de favori AniList">
        <svg viewBox="-40 -32 80 62" aria-hidden>
          <use href="#pn-medal" x="-40" y="-32" width="80" height="62" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.35, 4.6, 0.9) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="pn-name" style={{ fontSize: fit(card.name, 2.4, 10.5, 1.25) }}>
        <svg role="img" aria-label={card.name}>
          <text className="pn-under" y="0.34em">
            {card.name}
          </text>
          <text y="0.34em" fill="url(#pn-gold)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="pn-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
