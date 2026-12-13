import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, f2, rad, taper, type Pt } from "../trace";
import "./holi-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fete des couleurs » (id kintsugi), refaite le 2026-12-12.
// Avant (2/3) : des taches floues posees au hasard. Theme : Holi, la bataille de
// poudres de couleur. Emotion : la joie qui explose. Chaque nuage est dessine
// (volutes, ombre, lumiere, trainees, grains) et part d'un bord :
//   - tout le tour : huit explosions de poudre qui visent le perso sans le toucher ;
//   - bas : un rangoli, le dessin de poudre que l'on trace au sol pour la fete ;
//     le nom est peint dessus ;
//   - haut droite : le rang dans la poudre jaune.
// Animation : les nuages jaillissent l'un apres l'autre, puis gonflent ; les
// grains retombent ; le rangoli tourne lentement.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const blob = (x: number, y: number, r: number) => `M${f2(x - r)} ${f2(y)} a${f2(r)} ${f2(r)} 0 1 0 ${f2(r * 2)} 0 a${f2(r)} ${f2(r)} 0 1 0 ${f2(-r * 2)} 0 Z`;

/** Explosion de poudre : depart, direction (degres), portee, ouverture */
function plume(x: number, y: number, a: number, L: number, open: number, seed: number) {
  const r = rng(seed);
  let body = "";
  let shade = "";
  let light = "";
  let jets = "";
  let grains = "";
  for (let i = 0; i < 34; i++) {
    const u = (i / 34) ** 0.8;
    const t = rad(a + (r() - 0.5) * open);
    const d = u * L;
    const [cx, cy] = [x + Math.cos(t) * d, y + Math.sin(t) * d];
    const s = L * (0.3 - 0.17 * u) * (0.72 + r() * 0.5);
    body += blob(cx, cy, s);
    if (i % 2) shade += blob(cx + s * 0.16, cy + s * 0.26, s * 0.68);
    light += blob(cx - s * 0.24, cy - s * 0.3, s * 0.5);
  }
  for (let i = 0; i < 13; i++) {
    const t = rad(a + (i / 12 - 0.5) * open * 1.25 + (r() - 0.5) * 8);
    const l = L * (1.05 + r() * 0.55);
    const c = (r() - 0.5) * 0.5;
    jets += taper(bez([[x, y], [x + Math.cos(t + c) * l * 0.6, y + Math.sin(t + c) * l * 0.6], [x + Math.cos(t) * l, y + Math.sin(t) * l]], 14), (u) => (1 - u) ** 0.7 * L * 0.15 + 0.3);
  }
  for (let i = 0; i < 46; i++) {
    const t = rad(a + (r() - 0.5) * open * 1.5);
    const d = L * (0.75 + r() * 1.05);
    grains += blob(x + Math.cos(t) * d, y + Math.sin(t) * d, 0.35 + r() ** 2 * 1.9);
  }
  return { body, shade, light, jets, grains, o: `${f2(x / 2.2)}% ${f2(y / 3.07)}%` };
}
/** teinte : ombre, plein, lumiere */
const INKS: Record<string, [string, string, string]> = {
  pink: ["#b3075c", "#ff2f8f", "#ffa3cf"],
  yellow: ["#e08a00", "#ffc91a", "#fff09a"],
  cyan: ["#0a86b8", "#1fc8ee", "#b2f4ff"],
  violet: ["#5a1fb0", "#9a4dff", "#d9baff"],
  orange: ["#cf3f06", "#ff7a1a", "#ffc894"],
  green: ["#0c8a4a", "#2bd36e", "#b8ffcc"],
};
const PLUMES: [keyof typeof INKS, ReturnType<typeof plume>][] = [
  ["orange", plume(70, -8, 74, 24, 110, 3)],
  ["cyan", plume(-6, -4, 44, 50, 74, 7)],
  ["violet", plume(228, 92, 184, 25, 86, 13)],
  ["yellow", plume(224, 0, 136, 52, 76, 17)],
  ["green", plume(-8, 118, 6, 24, 92, 23)],
  ["orange", plume(228, 206, 190, 38, 84, 41)],
  ["violet", plume(-8, 208, -10, 38, 84, 31)],
  ["cyan", plume(206, 300, -118, 52, 66, 47)],
  ["yellow", plume(16, 300, -62, 52, 66, 53)],
];
const NEAR: [keyof typeof INKS, ReturnType<typeof plume>][] = [
  ["pink", plume(30, 318, -74, 58, 66, 61)],
  ["pink", plume(190, 318, -106, 58, 66, 67)],
];

/** Rangoli : mandala de poudre, dessine par couronnes */
const RANGOLI = (() => {
  const ring = (n: number, r0: number, l: number, w: number, o = 0) =>
    Array.from({ length: n }, (_, i) => {
      const t = ((i + o) / n) * Math.PI * 2;
      const at = (d: number, k = 0): Pt => [Math.cos(t + k) * d, Math.sin(t + k) * d];
      return taper([at(r0), at(r0 + l * 0.3), at(r0 + l * 0.6), at(r0 + l * 0.85), at(r0 + l)], (u) => Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)) * w);
    }).join("");
  const dots = (n: number, d: number, s: number) => Array.from({ length: n }, (_, i) => blob(Math.cos((i / n) * 6.2832) * d, Math.sin((i / n) * 6.2832) * d, s)).join("");
  return [
    ["#ffffff", ring(22, 76, 29, 26)], ["#ff2f8f", ring(22, 78, 24, 20)], ["#ffc91a", ring(22, 80, 15, 9)],
    ["#ffffff", dots(48, 75, 1.7)], ["#1fc8ee", ring(24, 54, 20, 12, 0.5)], ["#ffffff", ring(24, 56, 12, 4, 0.5)],
  ] as [string, string][];
})();

export function HoliDefs(): ReactElement {
  return (
    <>
      <radialGradient id="hl-floor" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="106">
        <Stops s={[[0, "#7a0a6a"], [0.7, "#a31280"], [1, "#5a0a78"]]} />
      </radialGradient>
      <symbol id="hl-rangoli" viewBox="-110 -110 220 220" overflow="visible">
        <circle r="88" fill="url(#hl-floor)" />
        {RANGOLI.map(([c, d], i) => (
          <path key={i} d={d} fill={c} />
        ))}
        <circle r="52" fill="none" stroke="#ffc91a" strokeWidth="3" />
      </symbol>
    </>
  );
}

function Plume({ k, p, i }: { k: keyof typeof INKS; p: ReturnType<typeof plume>; i: number }) {
  const [dark, full, pale] = INKS[k];
  const style = { transformOrigin: p.o, "--i": i } as CSSProperties;
  return (
    <>
      <Layer className="hl-plume">
        <g className="hl-burst" style={style}>
          <path d={p.jets} fill={full} />
          <path d={p.body} fill={full} stroke={dark} strokeWidth="1.6" />
          <path d={p.body} fill={full} />
          <path d={p.shade} fill={dark} opacity="0.5" />
          <path d={p.light} fill={pale} opacity="0.62" />
        </g>
      </Layer>
      <Layer className="hl-plume">
        <g className="hl-grain" style={style}>
          <path d={p.grains} fill={i % 2 ? full : pale} />
        </g>
      </Layer>
    </>
  );
}

export function Holi({ card }: P) {
  return (
    <div className="sk sk-hl">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {PLUMES.map(([k, p], i) => (
        <Plume key={i} k={k} p={p} i={i} />
      ))}
      <div className="hl-rangoli">
        <svg viewBox="-110 -110 220 220" aria-hidden>
          <use href="#hl-rangoli" x="-110" y="-110" width="220" height="220" />
        </svg>
      </div>
      {NEAR.map(([k, p], i) => (
        <Plume key={i} k={k} p={p} i={i + 9} />
      ))}
      <b className="hl-rank" title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.7, 5, 1.2) }}>
        {rankTxt(card.rank)}
      </b>
      <div className="hl-name" style={{ fontSize: fit(card.name, 2.8, 11.5, 1.5) }}>
        {card.name}
      </div>
      <div className="hl-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
