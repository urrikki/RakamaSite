import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { f2, poly, rad, type Pt } from "../trace";
import "./popart-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Super-heros » (id comics), creee le 2026-12-12 a la place du Genga
// (1/2 : la bande de papier coupait le perso).
// Theme : la couverture d'un comics americain, imprimee en quadrichromie a gros
// points. Emotion : le heros arrive, la ville est sauvee.
//   - bas : la ville la nuit, en contre-plongee, fenetres allumees ; le nom en
//     relief, comme un titre de serie ;
//   - haut gauche et droite du milieu : les onomatopees dans leurs explosions ;
//   - haut droite : l'ecusson du heros (le rang) ;
//   - bords : rayons et trame de points.
// Animation : les explosions battent, les fenetres clignotent, le projecteur
// balaie le ciel.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#14102a";

/** Explosion : pointes inegales aux cotes creux */
function boom(n: number, R: number, r0: number, seed: number, sx = 1.25): string {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.1;
    const b = ((i + 0.5) / n) * Math.PI * 2;
    const k = R * (0.84 + r() * 0.34);
    const tip: Pt = [Math.cos(a) * k * sx, Math.sin(a) * k];
    const low: Pt = [Math.cos(b) * r0 * sx, Math.sin(b) * r0];
    d += `${i ? "L" : "M"}${f2(tip[0])} ${f2(tip[1])} Q${f2(tip[0] * 0.45 + low[0] * 0.5)} ${f2(tip[1] * 0.45 + low[1] * 0.5)} ${f2(low[0])} ${f2(low[1])} `;
  }
  return `${d}Z`;
}
/** Rayons qui partent des bords, hors du visage */
const RAYS = (() => {
  const out = ["", ""];
  for (let i = 0; i < 44; i++) {
    const [a0, a1] = [((i - 0.5) / 44) * 360, ((i + 0.5) / 44) * 360].map(rad);
    const m = (a0 + a1) / 2;
    const q = (a: number): Pt => [110 + Math.cos(a) * 260, 138 + Math.sin(a) * 260];
    const k = i % 2 ? 1.02 : 1.16;
    out[i % 2] += poly([q(a0), [110 + Math.cos(m) * 88 * k, 138 + Math.sin(m) * 112 * k], q(a1)]);
  }
  return out;
})();
const DOTS = (() => {
  let d = "";
  for (let j = 0; j < 66; j++)
    for (let i = 0; i < 46; i++) {
      const x = i * 5 + (j % 2) * 2.5 - 2;
      const y = j * 4.4;
      const k = Math.hypot((x - 110) / 92, (y - 138) / 118) - 0.98;
      if (k <= 0.03 || y > 262) continue;
      const r = Math.min(2.1, 0.5 + k * 4);
      d += `M${f2(x - r)} ${f2(y)} a${f2(r)} ${f2(r)} 0 1 0 ${f2(r * 2)} 0 a${f2(r)} ${f2(r)} 0 1 0 ${f2(-r * 2)} 0 `;
    }
  return d;
})();

/** Ville : deux plans d'immeubles, plus hauts vers les bords, inclines vers le centre */
function city(seed: number, n: number, low: number, high: number, w0: number) {
  const r = rng(seed);
  let walls = "";
  let sides = "";
  const win: string[] = ["", "", ""];
  for (let i = 0; i < n; i++) {
    const x = -8 + (i / (n - 1)) * 236;
    const e = Math.abs(x - 110) / 110;
    const top = low - (high * e ** 1.5 + r() * 14);
    const w = w0 * (0.75 + r() * 0.5);
    const lean = ((110 - x) / 110) * 9;
    const step = r() < 0.5;
    const X = (u: number, y: number) => x + u * w + lean * ((307 - y) / 100);
    const P0: Pt[] = step
      ? [[X(-0.5, 307), 307], [X(-0.5, top + 14), top + 14], [X(-0.26, top + 14), top + 14], [X(-0.26, top), top], [X(0.26, top), top], [X(0.26, top + 14), top + 14], [X(0.5, top + 14), top + 14], [X(0.5, 307), 307]]
      : [[X(-0.5, 307), 307], [X(-0.5, top), top], [X(0.5, top), top], [X(0.5, 307), 307]];
    walls += poly(P0);
    sides += poly([[X(0.22, 307), 307], [X(0.22, top + (step ? 14 : 0)), top + (step ? 14 : 0)], [X(0.5, top + (step ? 14 : 0)), top + (step ? 14 : 0)], [X(0.5, 307), 307]]);
    if (step) walls += poly([[X(-0.03, top), top], [X(0, top - 15), top - 15], [X(0.03, top), top]]);
    for (let y = top + (step ? 20 : 6); y < 300; y += 7)
      for (const u of [-0.34, -0.12, 0.1])
        if (r() < 0.62) win[Math.floor(r() * 3)] += poly([[X(u, y), y], [X(u + 0.13, y), y], [X(u + 0.13, y + 4), y + 4], [X(u, y + 4), y + 4]]);
  }
  return { walls, sides, win };
}
const FAR = city(17, 11, 236, 66, 24);
const NEAR = city(5, 8, 262, 52, 30);
const BOLT: Pt[] = [[10, -34], [-9, 4], [2, 4], [-8, 34], [16, -6], [4, -6], [18, -34]];

export function PopArtDefs(): ReactElement {
  return (
    <>
      <linearGradient id="pa-sky" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffd21f"], [1, "#ff5a2a"]]} />
      </linearGradient>
      <linearGradient id="pa-title" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff59a"], [0.5, "#ffd21f"], [0.5, "#ff9a1a"], [1, "#ff4a1a"]]} />
      </linearGradient>
      <linearGradient id="pa-beam" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "rgba(255,246,170,0.85)"], [1, "rgba(255,246,170,0)"]]} />
      </linearGradient>
      <symbol id="pa-rays" viewBox="0 0 220 307">
        <path d={RAYS[0]} fill="#1aa7ee" />
        <path d={RAYS[1]} fill="#ffd21f" />
        <path d={DOTS} fill="#e8203f" />
      </symbol>
      <symbol id="pa-city" viewBox="0 0 220 307">
        {[FAR, NEAR].map((c, i) => (
          <g key={i} strokeLinejoin="round">
            <path d={c.walls} fill={i ? "#2a1f6e" : "#5a3fb8"} stroke={INK} strokeWidth="1.8" />
            <path d={c.sides} fill={INK} opacity="0.4" />
            <path d={c.win[0] + (i ? "" : c.win[1] + c.win[2])} fill="#ffe14a" />
          </g>
        ))}
      </symbol>
      {[["pa-b1", boom(13, 34, 21, 4), boom(13, 26, 16, 8)], ["pa-b2", boom(11, 25, 15, 14, 1.1), boom(11, 19, 11.5, 9, 1.1)]].map(([id, a, b], i) => (
        <symbol key={id} id={id} viewBox="-50 -40 100 80" overflow="visible">
          <path d={a} fill={INK} transform="translate(2.4 3.4)" />
          <path d={a} fill={i ? "#1aa7ee" : "#e8203f"} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d={b} fill={i ? "#fff" : "#ffd21f"} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        </symbol>
      ))}
      <symbol id="pa-crest" viewBox="-34 -34 68 68" overflow="visible">
        <path d="M-27 -25 H27 L33 -9 L0 31 L-33 -9 Z" fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" transform="translate(1.6 2.6)" />
        <path d="M-27 -25 H27 L33 -9 L0 31 L-33 -9 Z" fill="#ffd21f" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M-23.6 -20.6 H23.6 L27.6 -8.6 L0 24.4 L-27.6 -8.6 Z" fill="#e8203f" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M-21 -18 H4 L-14 4 L-24.4 -8.6 Z" fill="#ff7a80" opacity="0.7" />
      </symbol>
      <symbol id="pa-bolt" viewBox="-20 -38 40 76" overflow="visible">
        <path d={poly(BOLT)} fill={INK} transform="translate(2 3)" />
        <path d={poly(BOLT)} fill="#ffd21f" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

export function PopArt({ card }: P) {
  return (
    <div className="sk sk-pa">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="pa-rays">
        <use href="#pa-rays" />
      </Layer>
      {[0, 1].map((i) => (
        <Layer key={i} className={`pa-beam pa-beam${i}`}>
          <path d={i ? "M196 250 L228 60 L176 56 Z" : "M22 250 L-10 70 L42 64 Z"} fill="url(#pa-beam)" />
        </Layer>
      ))}
      <Layer>
        <use href="#pa-city" />
      </Layer>
      {[1, 2].map((k) => (
        <Layer key={k} className="pa-win">
          <path d={NEAR.win[k]} fill="#ffe14a" />
        </Layer>
      ))}
      <div className="pa-bolt">
        <svg viewBox="-20 -38 40 76" aria-hidden>
          <use href="#pa-bolt" x="-20" y="-38" width="40" height="76" />
        </svg>
      </div>
      {["BOUM !", "PAF !"].map((t, i) => (
        <div key={t} className={`pa-boom pa-boom${i}`} style={{ "--i": i } as CSSProperties}>
          <svg viewBox="-50 -40 100 80" aria-hidden>
            <use href={`#pa-b${i + 1}`} x="-50" y="-40" width="100" height="80" />
          </svg>
          <b>{t}</b>
        </div>
      ))}
      <div className="pa-crest" title="Rang de favori AniList">
        <svg viewBox="-34 -34 68 68" aria-hidden>
          <use href="#pa-crest" x="-34" y="-34" width="68" height="68" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.8, 4.4, 1.15) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="pa-name" style={{ fontSize: fit(card.name, 3.5, 11, 1.7) }}>
        {/* En SVG : le degrade sur du texte HTML (background-clip) disparait sur certains noms */}
        <svg role="img" aria-label={card.name}>
          {[4, 3, 2, 1, 0].map((i) => (
            <text key={i} className="pa-depth" x={`${i * 0.035}em`} y={`${0.36 + i * 0.045}em`}>
              {card.name}
            </text>
          ))}
          <text y="0.36em" fill="url(#pa-title)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="pa-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
