import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops, Win, fit, rankTxt, rng } from "./kit";
import "./eclosion.css";

// ─────────────────────────────────────────────────────────────
// Fete de Paques, version 2 du 2026-12-11 : « Eclosion ».
// Le perso sort d'un grand oeuf peint a la maniere des pysanky (oeufs
// ukrainiens a la cire : rouge, noir, jaune, bandes, dents de loup,
// etoiles a huit branches). L'image couvre toute la carte ; en bas, la
// moitie inferieure de la coquille, cassee en dents de scie, porte les
// textes dans ses bandes : le rang dans un cartouche blanc, le nom sur la
// bande noire, l'anime sur la bande rouge. Deux eclats sont tombes dans
// les coins.
// Animation : a l'apparition, la coquille entiere cache le perso, se
// fend, et les deux moities du haut s'envolent ; ensuite l'oeuf vacille
// de temps en temps. Le vernis brille sous la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = readonly [number, number];

const f2 = (n: number) => n.toFixed(2);
const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
const RAD = Math.PI / 180;

// ── L'oeuf, vu de face, un peu d'en haut ──
const E = { cx: 110, cy: 220, rx: 100, ry: 125, tilt: 0.07 };
/** Point de la coquille : latitude phi (degres), u de -1 (gauche) a 1 (droite) */
const P = (phi: number, u: number): Pt => {
  const c = Math.cos(phi * RAD);
  return [E.cx + u * E.rx * c, E.cy - E.ry * Math.sin(phi * RAD) + E.tilt * E.ry * c * Math.sqrt(Math.max(0, 1 - u * u))];
};
const pts = (list: Pt[]) => list.map((q) => `${f2(q[0])} ${f2(q[1])}`).join(" L");
const us = (n: number, a = -1, b = 1) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Courbe d'une latitude, de gauche a droite */
const lat = (phi: number, a = -1, b = 1) => us(28, a, b).map((u) => P(phi, u));
/** Bande entre deux latitudes */
const band = (p1: number, p2: number) => `M${pts(lat(p1))} L${pts(lat(p2).reverse())} Z`;
const EGG = `M${E.cx - E.rx} ${E.cy} A${E.rx} ${E.ry} 0 1 0 ${E.cx + E.rx} ${E.cy} A${E.rx} ${E.ry} 0 1 0 ${E.cx - E.rx} ${E.cy} Z`;

// ── La cassure : dents de scie en travers, et fente verticale du dome ──
const CRACK: Pt[] = (() => {
  const r = rng(733);
  const xs = [10.4, 24, 38, 52, 66, 80, 95, 110, 124, 138, 152, 166, 180, 195, 209.6];
  return xs.map((x, i) => {
    const edge = i === 0 || i === xs.length - 1;
    const y = edge ? 214 : 212 + (i % 2 ? -7 : 5) + (r() - 0.5) * 4;
    return [x, y] as Pt;
  });
})();
const MID = 7;
const SPLIT: Pt[] = [CRACK[MID], [104, 196], [114, 178], [106, 158], [115, 138], [108, 118], [110, 95.4]];
const L0 = CRACK[0], R0 = CRACK[CRACK.length - 1];
const BOWL = `M${pts(CRACK)} A${E.rx} ${E.ry} 0 1 1 ${f2(L0[0])} ${f2(L0[1])} Z`;
const DOME_L = `M${pts(CRACK.slice(0, MID + 1))} L${pts(SPLIT.slice(1))} A${E.rx} ${E.ry} 0 0 0 ${f2(L0[0])} ${f2(L0[1])} Z`;
const DOME_R = `M${pts(CRACK.slice(MID).reverse())} L${pts(SPLIT.slice(1))} A${E.rx} ${E.ry} 0 0 1 ${f2(R0[0])} ${f2(R0[1])} Z`;
const CRACK_LINE = `M${pts(CRACK)} M${pts(SPLIT)}`;

// ── Motifs des pysanky ──
/** Etoile a huit branches (deux carres croises, pointes en losange) */
function star8(cx: number, cy: number, r: number, sx = 1): string {
  let d = "";
  for (let k = 0; k < 8; k++) {
    const a = (k * 45 - 90) * RAD;
    const b1 = a - 14 * RAD, b2 = a + 14 * RAD;
    const pt = (ang: number, rr: number) => `${f2(cx + Math.cos(ang) * rr * sx)} ${f2(cy + Math.sin(ang) * rr)}`;
    d += `M${f2(cx)} ${f2(cy)} L${pt(b1, r * 0.55)} L${pt(a, r)} L${pt(b2, r * 0.55)} Z `;
  }
  return d;
}
/** Dents de loup : triangles pointe en haut le long d'une bande, centre laisse libre */
function teeth(top: number, bot: number, n: number, gap: number): string {
  let d = "";
  for (let k = 0; k < n; k++) {
    const u0 = -0.97 + (1.94 * k) / n, u1 = -0.97 + (1.94 * (k + 1)) / n, um = (u0 + u1) / 2;
    if (Math.abs(um) < gap) continue;
    const a = P(bot, u0), b = P(bot, u1), c = P(top, um);
    d += `M${f2(a[0])} ${f2(a[1])} L${f2(c[0])} ${f2(c[1])} L${f2(b[0])} ${f2(b[1])} Z `;
  }
  return d;
}
/** Perles le long d'une latitude */
function dots(phi: number, n: number, r: number): string {
  return us(n - 1, -0.93, 0.93)
    .map((u) => {
      const [x, y] = P(phi, u);
      return `M${f2(x + r)} ${f2(y)} A${r} ${r} 0 1 0 ${f2(x - r)} ${f2(y)} A${r} ${r} 0 1 0 ${f2(x + r)} ${f2(y)} Z`;
    })
    .join(" ");
}
/** Etoiles plantees sur une latitude, compressees vers les bords (la coquille tourne) */
const starsOn = (phi: number, list: number[], r: number) =>
  list
    .map((u) => {
      const [x, y] = P(phi, u);
      return star8(x, y, r, Math.sqrt(1 - u * u));
    })
    .join(" ");

const NAME_PHI = -15, ANIME_PHI = -32, RANK_PHI = -1.5;
const RANK_AT = P(RANK_PHI, 0);

// ── Eclats tombes dans les coins ──
const SHARDS = [
  { d: "M0 0 L12 -3 L17 4 L9 9 L1 7 Z", x: 14, y: 290, rot: -18, delay: 1.1 },
  { d: "M0 0 L9 -5 L16 1 L12 8 L2 6 Z", x: 194, y: 287, rot: 24, delay: 1.25 },
];

const BOWL_MASK = dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'><path d='${BOWL}'/></svg>`);

export function EclosionDefs(): ReactElement {
  return (
    <>
      <radialGradient id="ec-shade" cx="0.5" cy="0.42" r="0.56">
        <Stops s={[[0, "rgba(0,0,0,0)"], [0.62, "rgba(0,0,0,0)"], [0.86, "rgba(20,4,4,0.32)"], [1, "rgba(20,4,4,0.62)"]]} />
      </radialGradient>
      <radialGradient id="ec-gloss" cx="0.33" cy="0.3" r="0.4">
        <Stops s={[[0, "rgba(255,248,232,0.5)"], [0.45, "rgba(255,248,232,0.12)"], [1, "rgba(255,248,232,0)"]]} />
      </radialGradient>
      <linearGradient id="ec-shell" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffaf0"], [0.6, "#efe2c8"], [1, "#d8c4a0"]]} />
      </linearGradient>
      <clipPath id="ec-c-egg">
        <path d={EGG} />
      </clipPath>
      <clipPath id="ec-c-bowl">
        <path d={BOWL} />
      </clipPath>
      <clipPath id="ec-c-left">
        <path d={DOME_L} />
      </clipPath>
      <clipPath id="ec-c-right">
        <path d={DOME_R} />
      </clipPath>
      {/* Lignes ou s'ecrivent le nom et l'anime */}
      <path id="ec-name-path" d={`M${pts(lat(NAME_PHI - 2.6, -0.98, 0.98))}`} />
      <path id="ec-anime-path" d={`M${pts(lat(ANIME_PHI - 2.4, -0.98, 0.98))}`} />

      {/* L'oeuf peint entier : on le decoupe ensuite en coupe et en deux moities de dome */}
      <symbol id="ec-egg" viewBox="0 0 220 307">
        <g clipPath="url(#ec-c-egg)">
          <path d={EGG} fill="#b3212a" />
          {/* Calotte noire, couronne jaune, grande etoile sur le devant */}
          <path d={`M0 -20 H220 V${f2(P(68, 1)[1])} L${pts(lat(68).reverse())} Z`} fill="#16100e" />
          <path d={band(68, 63)} fill="#f2b630" />
          <path d={dots(72, 9, 1.4)} fill="#f2b630" />
          <path d={star8(P(40, 0)[0], P(40, 0)[1], 19)} fill="#f2b630" stroke="#16100e" strokeWidth="0.9" />
          <path d={star8(P(40, 0)[0], P(40, 0)[1], 8)} fill="#f8efe0" stroke="#16100e" strokeWidth="0.6" />
          <path d={starsOn(38, [-0.78, 0.78], 11)} fill="#f2b630" stroke="#16100e" strokeWidth="0.6" />
          {/* Dents de loup blanches sur noir, bande jaune */}
          <path d={band(19, 11)} fill="#16100e" />
          <path d={teeth(19, 11, 22, 0)} fill="#f8efe0" />
          <path d={band(11, 6)} fill="#f2b630" />
          {/* Sous la cassure : dents de loup noires, cartouche du rang */}
          <path d={teeth(4, -5, 24, 0.14)} fill="#16100e" />
          <path d={band(-5, -7.2)} fill="#f2b630" />
          {/* Bande noire du nom, perlee de blanc */}
          <path d={band(-7.2, -23)} fill="#16100e" />
          <path d={dots(-8.9, 30, 0.75)} fill="#f8efe0" />
          <path d={dots(-21.3, 30, 0.75)} fill="#f8efe0" />
          <path d={band(-23, -25.2)} fill="#f2b630" />
          {/* Bande rouge de l'anime, etoiles jaunes sur les cotes */}
          <path d={starsOn(-33, [-0.84, -0.62, 0.62, 0.84], 7.5)} fill="#f2b630" stroke="#16100e" strokeWidth="0.5" />
          <path d={band(-40, -44)} fill="#16100e" />
          {/* Volume : bords sombres, vernis */}
          <path d={EGG} fill="url(#ec-shade)" />
          <path d={EGG} fill="url(#ec-gloss)" />
        </g>
        <path d={EGG} fill="none" stroke="#3a0d0e" strokeWidth="1.2" />
      </symbol>

      {/* Bord de la coquille cassee : epaisseur creme et ombre dessous */}
      <symbol id="ec-rim" viewBox="0 0 220 307">
        <path d={`M${pts(CRACK)}`} fill="none" stroke="#3a0d0e" strokeWidth="3.6" strokeLinejoin="round" />
        <path d={`M${pts(CRACK)}`} fill="none" stroke="url(#ec-shell)" strokeWidth="2.2" strokeLinejoin="round" transform="translate(0 -0.5)" />
        <rect x={RANK_AT[0] - 14} y={RANK_AT[1] - 5.4} width="28" height="10.8" rx="5.4" fill="#f8efe0" stroke="#16100e" strokeWidth="0.9" />
      </symbol>
    </>
  );
}

export function Eclosion({ card }: P) {
  const nameSize = parseFloat(fit(card.name, 1.75, 12, 0.95)) * 10;
  const animeSize = parseFloat(fit(card.anime || "—", 0.95, 22, 0.8)) * 10;
  return (
    <div className="sk sk-ec" style={{ "--fr-mask": BOWL_MASK } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="ec-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ec-spring" />
      {/* Eclats tombes */}
      <svg className="fr-layer ec-shards" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        {SHARDS.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot})`}>
            <g className="ec-shard" style={{ animationDelay: `${s.delay}s` }}>
              <path d={s.d} fill="#b3212a" stroke="#3a0d0e" strokeWidth="0.7" />
              <path d="M2 4 L13 1" stroke="#f2b630" strokeWidth="1.4" />
              <path d={s.d.split(" L")[0] + " L" + s.d.split(" L")[1]} fill="none" stroke="#f8efe0" strokeWidth="0.9" />
            </g>
          </g>
        ))}
      </svg>
      {/* La coupe : elle vacille de temps en temps, textes compris */}
      <div className="ec-bowl">
        <svg className="fr-layer" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
          <use href="#ec-egg" clipPath="url(#ec-c-bowl)" />
          <use href="#ec-rim" />
          <text className="ec-rank" x={f2(RANK_AT[0])} y={f2(RANK_AT[1] + 2.9)} textAnchor="middle" fontSize="8">
            {rankTxt(card.rank)}
          </text>
          <text className="ec-name" fontSize={f2(nameSize)} textAnchor="middle">
            <textPath href="#ec-name-path" startOffset="50%">
              {card.name}
            </textPath>
          </text>
          <text className="ec-anime" fontSize={f2(animeSize)} textAnchor="middle">
            <textPath href="#ec-anime-path" startOffset="50%">
              {card.anime || "—"}
            </textPath>
          </text>
        </svg>
        <i className="fr-sheen" />
      </div>
      {/* Le dome : il cache le perso, se fend, et ses deux moities s'envolent */}
      <svg className="fr-layer ec-dome" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <g className="ec-fly ec-fly-l">
          <use href="#ec-egg" clipPath="url(#ec-c-left)" />
        </g>
        <g className="ec-fly ec-fly-r">
          <use href="#ec-egg" clipPath="url(#ec-c-right)" />
        </g>
        <path className="ec-crack" d={CRACK_LINE} pathLength={1} />
      </svg>
    </div>
  );
}
