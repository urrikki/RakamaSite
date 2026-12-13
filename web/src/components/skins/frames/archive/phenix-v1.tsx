import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, curl, disc, f2, rad, taper, trace, type Pt } from "../trace";
import "./phenix-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Phenix » (id radio), creee le 2026-12-12 a la place de l'Appareil
// jetable (1/1 : un effet de photo, sans decor).
// Theme : l'oiseau de feu renait. Emotion : le sacre, la renaissance.
//   - haut : le phenix, ailes grandes ouvertes sur toute la largeur ; ses plumes
//     sont calculees, rang par rang, et descendent le long des bords ;
//   - cotes : les plumes de sa queue remontent en volutes, avec leurs yeux d'or ;
//   - bas : le nid en flammes, l'oeuf d'or (il porte le rang), le nom dans le feu.
// Animation : les ailes battent lentement, les flammes montent, les braises
// s'envolent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#3a0514";

/** Plume : lame arrondie, barbes marquees ; part de (0,0) vers l'angle donne */
function plume(x: number, y: number, a: number, L: number, w: number, bend: number) {
  const t = rad(a);
  const k = rad(a + bend);
  const line = bez([[x, y], [x + Math.cos(t) * L * 0.55, y + Math.sin(t) * L * 0.55], [x + Math.cos(k) * L, y + Math.sin(k) * L]], 18);
  return {
    d: taper(line, (u) => w * Math.sin(Math.PI * Math.min(0.97, 0.12 + u * 0.8)) ** 0.7),
    rib: taper(line.slice(0, 16), (u) => 1.1 * (1 - u) + 0.2),
    tip: taper(line.slice(11), (u) => w * 0.62 * Math.sin(Math.PI * (0.15 + u * 0.8))),
  };
}
/** Aile gauche : l'os va de l'epaule au bout ; trois rangs de plumes */
const BONE = bez([[100, 42], [76, -20], [12, -14], [7, 46]], 40);
const WING = ([[15, 92, 12], [13, 58, 11.4], [11, 32, 10.4]] as number[][]).map(([n, L, w], k) =>
  Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const p = BONE[Math.round((1 - u) * 36 + 1)];
    return plume(p[0], p[1] + k * 1.5, 96 + 18 * u, L * (0.36 + 0.64 * (1 - u) ** 1.4), w, -6);
  }),
);
const FEATHERS: [string, string, string][] = [["#e0281a", "#ff7a1a", "#ffd23f"], ["#ff5a14", "#ffa52a", "#ffe98a"], ["#ffa51f", "#ffd84a", "#fff6c0"]];

/** Plumes de la queue : volutes qui montent sur les bords, oeil au bout */
const TAILS = ([[30, 300, -74, 168, -0.5, 9, -1], [58, 304, -84, 104, -0.7, 7.6, -1], [8, 296, -72, 206, -0.35, 7.4, -1]] as number[][]).map(([x, y, a, L, c, w, s]) => {
  const line = curl(x, y, a, L, (u) => (u < 0.5 ? c : s * (1.6 + (u - 0.5) * 16)), 56);
  const end = line[50];
  let barbs = "";
  for (let i = 5; i < 50; i += 2) {
    const p = line[i];
    const q = line[i + 2];
    const t = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const l = w * (1.35 - i / 70);
    for (const k of [1, -1]) barbs += taper(bez([p, [p[0] + Math.cos(t + k * 0.9) * l * 0.6, p[1] + Math.sin(t + k * 0.9) * l * 0.6], [p[0] + Math.cos(t + k * 0.5) * l * 1.2, p[1] + Math.sin(t + k * 0.5) * l * 1.2]], 6), (u) => 3 * (1 - u) + 0.3);
  }
  return { stem: taper(line, (u) => 3.4 * (1 - u * 0.6)), barbs, end, o: `${x}px ${y}px` };
});

/** Langue de feu : x, base, hauteur, largeur */
function flames(n: number, h: number, seed: number, y: number) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = -8 + (i / (n - 1)) * 236;
    const e = Math.abs(x - 110) / 110;
    const H = h * (0.55 + r() * 0.5 + e * 0.5);
    const w = (236 / n) * (0.9 + r() * 0.4);
    const s = r() < 0.5 ? 1 : -1;
    d += `M${f2(x - w)} ${y + 40} C${f2(x - w * 1.15)} ${f2(y + 4)} ${f2(x - w * 0.1)} ${f2(y - H * 0.35)} ${f2(x + s * w * 0.5)} ${f2(y - H)} C${f2(x + s * w * 0.2)} ${f2(y - H * 0.5)} ${f2(x + w * 1.15)} ${f2(y - H * 0.1)} ${f2(x + w)} ${y + 40} Z `;
  }
  return d;
}
const FIRE: [string, string][] = [[flames(11, 46, 3, 274), "#c4141a"], [flames(13, 33, 8, 280), "#ff5a14"], [flames(12, 22, 21, 288), "#ffa51f"]];
const EMBERS = (() => {
  const r = rng(33);
  return Array.from({ length: 18 }, (_, i) => ({ x: i % 2 ? r() * 26 : 74 + r() * 26, s: 0.25 + r() * 0.4, t: 3.4 + r() * 4, d: -r() * 7, w: (r() - 0.5) * 3 }));
})();

export function PhenixDefs(): ReactElement {
  return (
    <>
      <linearGradient id="nu-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fffbd8"], [0.3, "#ffd84a"], [0.65, "#f08a1a"], [1, "#a83a0c"]]} />
      </linearGradient>
      <radialGradient id="nu-egg" cx="0.38" cy="0.3" r="0.8">
        <Stops s={[[0, "#ff9a3a"], [0.5, "#c4141a"], [1, "#4a0418"]]} />
      </radialGradient>
      <linearGradient id="nu-title" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffde0"], [0.5, "#ffe04a"], [1, "#ff8a1a"]]} />
      </linearGradient>
      <symbol id="nu-wing" viewBox="0 0 220 307" overflow="visible">
        {WING.map((row, k) => (
          <g key={k} strokeLinejoin="round">
            {row.map((p, i) => (
              <g key={i}>
                <path d={p.d} fill={FEATHERS[k][0]} stroke={INK} strokeWidth="1.5" />
                <path d={p.tip} fill={FEATHERS[k][1]} />
                <path d={p.rib} fill={FEATHERS[k][2]} />
              </g>
            ))}
          </g>
        ))}
        <path d={taper(BONE, (u) => 13 - u * 7)} fill="url(#nu-gold)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d={BONE.filter((_, i) => i % 3 === 1 && i < 38).map(([x, y]) => disc(x, y, 1.5)).join("")} fill="#c4141a" />
      </symbol>
      <symbol id="nu-bird" viewBox="0 0 220 307" overflow="visible">
        {/* Aigrette, rejetee en arriere */}
        {[-168, -146, -124, -100].map((a, i) => {
          const p = plume(106, 17, a, 26 - i * 2, 6, 24);
          return (
            <g key={a}>
              <path d={p.d} fill="#ff5a14" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
              <path d={p.tip} fill="#ffd84a" />
            </g>
          );
        })}
        {/* Cou, poitrail et tete de profil */}
        <path d={trace([[124, 19, 1], [117, 12], [107, 11], [100, 18], [99, 28], [103, 39], [94, 50], [93, 62], [101, 72], [110, 82, 1], [119, 72], [127, 62], [126, 49], [117, 39], [113, 31], [118, 27], [124, 25, 1]])} fill="url(#nu-gold)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        {([[46, 3], [52, 4], [58, 4], [64, 3], [70, 2]] as Pt[]).map(([y, n]) => (
          <path key={y} d={Array.from({ length: n }, (_, i) => `M${f2(110 + (i - (n - 1) / 2) * 6.6 - 3.3)} ${y} q3.3 6 6.6 0`).join(" ")} fill="none" stroke="#c4381a" strokeWidth="1.5" strokeLinecap="round" />
        ))}
        <path d="M122 17.4 C131 16 136 21 135 30 C131.6 25.6 127 25.8 122 26.4 Z" fill="#5a0a1c" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M108 17 L120 19.6 L112.4 22.6 Z" fill={INK} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <circle cx="113.6" cy="19.8" r="1.2" fill="#8ff6ff" />
        <path d="M104 24 Q108 29 106 35 M101 21 Q102 28 101 33" fill="none" stroke="#c4381a" strokeWidth="1.4" strokeLinecap="round" />
      </symbol>
      <symbol id="nu-eye" viewBox="-14 -14 28 28" overflow="visible">
        <path d={trace([[0, -13, 1], [8, -5], [8, 5], [0, 10], [-8, 5], [-8, -5]])} fill="#ffd84a" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d={trace([[0, -8, 1], [5, -3], [5, 3.6], [0, 7], [-5, 3.6], [-5, -3]])} fill="#e0281a" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <circle cy="1" r="3" fill="#19b4c8" stroke={INK} strokeWidth="0.9" />
        <circle cx="-0.9" cy="0" r="0.9" fill="#fff" />
      </symbol>
      <symbol id="nu-nest" viewBox="-40 -30 80 60" overflow="visible">
        <path d={trace([[0, -27], [15, -14], [18, 4], [11, 18], [0, 21], [-11, 18], [-18, 4], [-15, -14]])} fill="url(#nu-egg)" stroke={INK} strokeWidth="2" />
        <path d="M-14.8 -12 Q0 -5 14.8 -12 M-17.4 8 Q0 16 17.4 8" fill="none" stroke="#ffd84a" strokeWidth="1.8" />
        <path d={[-9, -3, 3, 9].map((x) => disc(x, -16 + Math.abs(x) * 0.2 + (Math.abs(x) < 5 ? -1 : 0), 1.4)).join("")} fill="#ffe98a" />
        <path d="M-10 -16 Q-13 -8 -12.6 -2" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        {Array.from({ length: 16 }, (_, i) => {
          const x = -34 + i * 4.5;
          return <path key={i} d={taper(bez([[x, 24], [x + (i % 2 ? 9 : -9), 14], [x + (i % 3 ? 16 : -14), 9 + (i % 4) * 3]], 8), (u) => 3.6 - u * 2)} fill={i % 2 ? "#8a3a14" : "#5c1e10"} stroke={INK} strokeWidth="0.9" />;
        })}
      </symbol>
    </>
  );
}

export function Phenix({ card }: P) {
  return (
    <div className="sk sk-nu">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="nu-heat" />
      {[0, 1].map((k) => (
        <Layer key={k} className="nu-tails">
          <g transform={k ? "translate(220 0) scale(-1 1)" : undefined}>
            {TAILS.map((t, i) => (
              <g key={i} className="nu-tail" style={{ transformOrigin: t.o, animationDelay: `${-i * 1.3 - k * 0.6}s` }}>
                <path d={t.barbs} fill={["#ff5a14", "#e0281a", "#ff8a1a"][i]} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
                <path d={t.stem} fill="#ffd84a" stroke={INK} strokeWidth="0.9" />
                <g transform={`translate(${f2(t.end[0])} ${f2(t.end[1])})`}>
                  <use href="#nu-eye" x="-14" y="-14" width="28" height="28" />
                </g>
              </g>
            ))}
          </g>
        </Layer>
      ))}
      {[0, 1].map((k) => (
        <Layer key={k} className={`nu-wing nu-wing${k}`}>
          <g transform={k ? "translate(220 0) scale(-1 1)" : undefined}>
            <use href="#nu-wing" width="220" height="307" />
          </g>
        </Layer>
      ))}
      <Layer>
        <use href="#nu-bird" />
      </Layer>
      {FIRE.map(([d, c], i) => (
        <Layer key={i} className="nu-fire">
          <path d={d} fill={c} stroke={i ? "none" : INK} strokeWidth="1.4" style={{ "--i": i } as CSSProperties} />
        </Layer>
      ))}
      <div className="nu-egg" title="Rang de favori AniList">
        <svg viewBox="-40 -30 80 60" aria-hidden>
          <use href="#nu-nest" x="-40" y="-30" width="80" height="60" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.25, 4, 0.8) }}>{rankTxt(card.rank)}</b>
      </div>
      {EMBERS.map((b, i) => (
        <i key={i} className="nu-ember" style={{ left: `${f2(b.x)}%`, width: `${f2(b.s)}em`, height: `${f2(b.s)}em`, "--t": `${f2(b.t)}s`, "--d": `${f2(b.d)}s`, "--w": `${f2(b.w)}em` } as CSSProperties} />
      ))}
      <div className="nu-name" style={{ fontSize: fit(card.name, 2.5, 11.5, 1.35) }}>
        <svg role="img" aria-label={card.name}>
          <text y="0.34em" className="nu-under">
            {card.name}
          </text>
          <text y="0.34em" fill="url(#nu-title)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="nu-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
