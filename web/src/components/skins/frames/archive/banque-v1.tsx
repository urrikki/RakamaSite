import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, starPts } from "../kit";
import { MIRROR, bez, dir, disc, f2, rad, star, taper, trace, type Pt } from "../trace";
import "./banque-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Billet de banque » (id billet), refaite le 2026-12-12.
// Avant (2/3 et 1/1) : les guilloches et la bande passaient sur le visage.
// Theme : la plus grosse coupure de la Banque de Rakama. Emotion : la richesse,
// le luxe du detail.
//   - le perso est net, en couleurs ;
//   - quatre coins : rosaces guillochees calculees ; celle du haut a gauche
//     porte la valeur (le rang) ;
//   - cotes : bandes tressees, rameaux de laurier ;
//   - haut droite : le renard de la banque ; gauche : le fil holographique ;
//   - bas : le cartouche du nom, les pieces d'or, le numero de serie.
// Animation : les rosaces tournent comme un rouage, le fil change de couleur,
// les pieces brillent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#0c2a38";

/** Rosace guillochee : n courbes dephasees */
function rosette(r0: number, amp: number, lobes: number, n: number): string {
  let d = "";
  for (let k = 0; k < n; k++) {
    const ph = (k / n) * Math.PI * 2;
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r = r0 + amp * Math.sin(lobes * a + ph) + amp * 0.3 * Math.sin(lobes * 2 * a - ph);
      d += `${i ? "L" : "M"}${f2(r * Math.cos(a))} ${f2(r * Math.sin(a))}`;
    }
  }
  return d;
}
const ROSE = [rosette(34, 7, 12, 8), rosette(21, 6, 8, 7)];
/** Bord festonne d'une rosace */
const SCALLOP = Array.from({ length: 24 }, (_, i) => disc(Math.cos(rad(i * 15)) * 41, Math.sin(rad(i * 15)) * 41, 5.6)).join("");

/** Tresse verticale : fils en sinus croises */
const BRAID = (() => {
  let d = "";
  for (let k = 0; k < 8; k++) {
    for (let i = 0; i <= 90; i++) {
      const y = -4 + i * 3.5;
      d += `${i ? "L" : "M"}${f2(9.5 + 7 * Math.sin(y * 0.11 + (k * Math.PI) / 4) * (0.75 + 0.25 * Math.sin(y * 0.04 + k)))} ${f2(y)}`;
    }
  }
  return d;
})();
/** Laurier : rameau et feuilles par paires */
const LAUREL = (() => {
  const line = bez([[46, 252], [10, 220], [24, 160], [16, 122]], 26);
  let leaf = "";
  let vein = "";
  for (let i = 2; i < 27; i += 2) {
    const { t, n } = dir(line, i);
    const l = 17 - i * 0.28;
    for (const s of [1, -1]) {
      const end: Pt = [line[i][0] + n[0] * s * l * 0.62 + t[0] * l * 0.8, line[i][1] + n[1] * s * l * 0.62 + t[1] * l * 0.8];
      leaf += taper(bez([line[i], [line[i][0] + n[0] * s * l * 0.55 + t[0] * l * 0.2, line[i][1] + n[1] * s * l * 0.55 + t[1] * l * 0.2], end], 10), (u) => 5.8 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)));
      vein += `M${f2(line[i][0] + (end[0] - line[i][0]) * 0.3)} ${f2(line[i][1] + (end[1] - line[i][1]) * 0.3)} L${f2(end[0])} ${f2(end[1])} `;
    }
  }
  return { stem: taper(line, (u) => 2.6 - u * 1.4), leaf, vein };
})();
/** Bas du billet : drape de papier en accolade */
const FOOT = trace([[-8, 246, 1], [30, 240], [66, 250], [110, 240], [154, 250], [190, 240], [228, 246, 1], [228, 314, 1], [-8, 314, 1]]);
const COINS: [number, number, number][] = [[18, 236, 1], [36, 247, 0.86], [10, 254, 0.8], [204, 236, 1], [186, 248, 0.84], [212, 254, 0.8]];

export function BanqueDefs(): ReactElement {
  return (
    <>
      <linearGradient id="lq-iris" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#0f9c8a"], [0.35, "#2a6cd0"], [0.65, "#a03cb8"], [1, "#e0485c"]]} />
      </linearGradient>
      <linearGradient id="lq-line" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="307">
        <Stops s={[[0, "#0f9c8a"], [0.35, "#2a6cd0"], [0.7, "#a03cb8"], [1, "#e0485c"]]} />
      </linearGradient>
      <linearGradient id="lq-paper" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#e6fbee"], [0.4, "#fff6dc"], [0.7, "#ffe6e2"], [1, "#e2e8ff"]]} />
      </linearGradient>
      <linearGradient id="lq-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff8c8"], [0.3, "#ffd65a"], [0.6, "#e0981c"], [1, "#fff0a0"]]} />
      </linearGradient>
      <linearGradient id="lq-leaf" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#8ae0a0"], [0.5, "#1f9c78"], [1, "#0c5a5c"]]} />
      </linearGradient>
      <symbol id="lq-rose" viewBox="-48 -48 96 96" overflow="visible">
        <path d={SCALLOP} fill={INK} stroke={INK} strokeWidth="3" />
        <path d={SCALLOP} fill="url(#lq-gold)" />
        <circle r="41" fill="url(#lq-paper)" stroke={INK} strokeWidth="1.5" />
        <path d={ROSE[0]} fill="none" stroke="url(#lq-iris)" strokeWidth="0.8" />
        <path d={ROSE[1]} fill="none" stroke="#0f9c8a" strokeWidth="0.7" />
      </symbol>
      <symbol id="lq-band" viewBox="0 0 220 307">
        <path d="M-6 -6 H19 V313 H-6 Z" fill="url(#lq-paper)" stroke={INK} strokeWidth="1.6" />
        <path d={BRAID} fill="none" stroke="url(#lq-line)" strokeWidth="0.85" />
        <path d="M2.2 0 V307 M16.8 0 V307" stroke="url(#lq-gold)" strokeWidth="1.8" />
      </symbol>
      <symbol id="lq-laurel" viewBox="0 0 220 307">
        <path d={LAUREL.leaf} fill="url(#lq-leaf)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d={LAUREL.vein} stroke="#d8ffd8" strokeWidth="0.7" />
        <path d={LAUREL.stem} fill="#d8a23c" stroke={INK} strokeWidth="1" />
      </symbol>
      <symbol id="lq-foot" viewBox="0 0 220 307">
        <path d={FOOT} fill="url(#lq-paper)" stroke={INK} strokeWidth="2.6" />
        <path
          d={Array.from({ length: 11 }, (_, k) => Array.from({ length: 46 }, (_, i) => `${i ? "L" : "M"}${i * 5 - 2} ${f2(256 + k * 5 + 3.4 * Math.sin(i * 0.62 + k * 0.9))}`).join(" ")).join(" ")}
          fill="none"
          stroke="url(#lq-line)"
          strokeWidth="0.6"
          opacity="0.5"
        />
        <path d="M-8 246 C2 244 18 240 30 240 C42 240 54 250 66 250 C80 250 96 240 110 240 C124 240 140 250 154 250 C166 250 178 240 190 240 C202 240 218 244 228 246" transform="translate(0 4.6)" fill="none" stroke="url(#lq-gold)" strokeWidth="2.4" />
      </symbol>
      <symbol id="lq-coin" viewBox="-15 -15 30 30" overflow="visible">
        <circle cy="2.6" r="13" fill="#9a5a10" stroke={INK} strokeWidth="1.7" />
        <circle r="13" fill="url(#lq-gold)" stroke={INK} strokeWidth="1.7" />
        <circle r="9.6" fill="none" stroke="#a8640e" strokeWidth="1.2" strokeDasharray="1.6 1.2" />
        <path d={star(starPts(0, 0, 5, 7, 3.1))} fill="#fffbe0" stroke="#a8640e" strokeWidth="1" strokeLinejoin="round" />
        <path d="M-10 -5 A11 11 0 0 1 -4 -10.4" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
      </symbol>
      <symbol id="lq-fox" viewBox="-30 -30 60 60" overflow="visible">
        <path d={trace([[-24, -25, 1], [-11, -15], [0, -17], [11, -15], [24, -25, 1], [25, -5], [16, 10], [5, 21], [0, 25, 1], [-5, 21], [-16, 10], [-25, -5]])} fill="#f08a2a" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M-21 -20 L-13 -13 Q-19 -9 -21 -3 Z M21 -20 L13 -13 Q19 -9 21 -3 Z" fill="#5a1c24" />
        <path d="M-24.6 -4 C-14 -2 -8 6 -5 20 L0 25 L5 20 C8 6 14 -2 24.6 -4 C23 4 16 11 5 21 L0 25 L-5 21 C-16 11 -23 4 -24.6 -4 Z" fill="#fff8ea" />
        <path d="M-14 -3 Q-9 -8 -4.6 -1 Q-10 0 -14 -3 Z M14 -3 Q9 -8 4.6 -1 Q10 0 14 -3 Z M-3 18 Q0 16 3 18 L0 22 Z" fill={INK} stroke={INK} strokeLinejoin="round" />
        <path d={star(starPts(0, -10, 4, 4.4, 1.8))} fill="#ffe27a" stroke={INK} strokeWidth="0.8" />
      </symbol>
    </>
  );
}

/** x, y, taille (em) des rosaces ; la premiere porte le rang */
const ROSES: [number, number, number][] = [[14.6, 9.8, 8.6], [88, 9, 7.6]];

export function Banque({ card, seed }: P) {
  const serial = `RK ${String(seed % 10000).padStart(4, "0")} ${String((seed >>> 9) % 100000).padStart(5, "0")}`;
  return (
    <div className="sk sk-lq">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="lq-tone" />
      <Layer>
        <use href="#lq-band" />
        <g transform={MIRROR}>
          <use href="#lq-band" width="220" height="307" />
        </g>
        <use href="#lq-laurel" />
        <g transform={MIRROR}>
          <use href="#lq-laurel" width="220" height="307" />
        </g>
      </Layer>
      <i className="lq-holo" />
      {ROSES.map(([x, y, s], i) => (
        <div key={i} className="lq-rose" style={{ left: `${x}%`, top: `${y}%`, width: `${s}em`, height: `${s}em`, margin: `${-s / 2}em`, "--r": i ? -1 : 1 } as CSSProperties}>
          <svg viewBox="-48 -48 96 96" aria-hidden>
            <use href="#lq-rose" x="-48" y="-48" width="96" height="96" />
          </svg>
        </div>
      ))}
      <svg className="lq-fox" viewBox="-30 -30 60 60" aria-hidden>
        <use href="#lq-fox" x="-30" y="-30" width="60" height="60" />
      </svg>
      <b className="lq-rank" style={{ fontSize: fit(rankTxt(card.rank), 2, 4.1, 1.2) }} title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </b>
      <Layer>
        <use href="#lq-foot" />
      </Layer>
      {COINS.map(([x, y, s], i) => (
        <svg key={i} className="lq-coin" viewBox="-15 -15 30 30" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": s, "--i": i } as CSSProperties} aria-hidden>
          <use href="#lq-coin" x="-15" y="-15" width="30" height="30" />
        </svg>
      ))}
      <div className="lq-name fr-line" style={{ fontSize: fit(card.name, 2.5, 11.5, 1.35) }}>
        {card.name}
      </div>
      <div className="lq-anime fr-line">{card.anime || "—"}</div>
      <div className="lq-serial">{serial}</div>
    </div>
  );
}
