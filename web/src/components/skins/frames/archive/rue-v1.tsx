import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "../kit";
import { bez, disc, f2, poly, rad, star, taper, trace, type Pt } from "../trace";
import "./rue-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Street art » (id graffiti), refaite le 2026-12-12.
// Avant (1/1) : un pochoir en deux couleurs, le perso n'etait plus reconnaissable.
// Theme : le perso, net et en couleurs, perce un mur couvert de graffitis.
// Emotion : l'energie, la liberte.
//   - tout autour : le mur de briques calcule, casse en dents vers le perso ;
//   - haut : la couronne, la fleche, l'etoile qui porte le rang ;
//   - cotes : taches de peinture et leurs coulures, eclair, coeur ;
//   - bas : le nom en grosses lettres de graff, deux bombes de peinture.
// Animation : les coulures descendent, les bombes sifflent leur brume, la
// couronne rebondit.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#17102a";

/** Mur : briques en quinconce ; celles du centre manquent */
const WALL = (() => {
  const r = rng(12);
  const tone = ["", "", "", ""];
  let mortar = "";
  let lit = "";
  for (let j = 0; j < 31; j++) {
    const y = -3 + j * 10.2;
    for (let i = -1; i < 10; i++) {
      const x = i * 25 + (j % 2) * 12.5;
      const [cx, cy] = [x + 12, y + 4.6];
      const hole = Math.hypot((cx - 110) / 95, (cy - 134) / 122);
      const k = hole + (r() - 0.5) * 0.16;
      if (k < 0.98) continue;
      mortar += poly([[x - 1.4, y - 1.4], [x + 25.4, y - 1.4], [x + 25.4, y + 10.4], [x - 1.4, y + 10.4]]);
      const j2 = () => (r() - 0.5) * 1;
      const b = poly([[x + j2(), y + j2()], [x + 23.6 + j2(), y + j2()], [x + 23.6 + j2(), y + 8.8 + j2()], [x + j2(), y + 8.8 + j2()]]);
      tone[Math.floor(r() * 4)] += b;
      lit += `M${f2(x + 1.4)} ${f2(y + 1.3)} H${f2(x + 22)} `;
    }
  }
  return { tone, mortar, lit };
})();

/** Tache de peinture et ses coulures : centre, rayon */
function splat(x: number, y: number, R: number, seed: number) {
  const r = rng(seed);
  const n = 15;
  const pts: Pt[] = [];
  let drops = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360 + r() * 9;
    const long = R * (1.02 + r() * 0.55);
    const at = (d: number, k: number): Pt => [x + Math.cos(rad(a + k)) * d, y + Math.sin(rad(a + k)) * d];
    pts.push(at(R * 0.8, -8), at(long, -2.4), at(long, 2.4), at(R * 0.8, 8));
    if (r() < 0.6) {
      const p = at(long + R * (0.2 + r() * 0.3), 0);
      drops += disc(p[0], p[1], 0.8 + r() * 1.7);
    }
  }
  const drips = Array.from({ length: 4 }, (_, i) => {
    const dx = x + (i - 1.5) * R * 0.42;
    const l = R * (0.8 + r() * 1.5);
    const w = 1.5 + r() * 1.2;
    const y0 = y + R * 0.55;
    return `M${f2(dx - w)} ${f2(y0)} V${f2(y0 + l)} a${f2(w * 1.15)} ${f2(w * 1.15)} 0 0 0 ${f2(w * 2)} 0 V${f2(y0)} Z`;
  });
  return { body: trace(pts) + drops, drips, o: `0 ${f2(y + R * 0.55)}px` };
}
const SPLATS: [ReturnType<typeof splat>, string, string][] = [
  [splat(14, 104, 19, 4), "#19c8e8", "#c6f7ff"],
  [splat(210, 148, 20, 9), "#ff3fa0", "#ffd0e8"],
  [splat(6, 196, 16, 17), "#ffd21f", "#fff6b8"],
  [splat(214, 222, 15, 21), "#7bdc2c", "#e2ffb8"],
];
/** Fleche de graff */
const ARROW = (() => {
  const line = bez([[206, 60], [172, 64], [176, 18], [136, 22]], 24);
  return { d: taper(line, () => 8.6), head: "M140 8 L118 23 L141 37 L137 23 Z" };
})();

export function RueDefs(): ReactElement {
  return (
    <>
      <linearGradient id="gf-title" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff27a"], [0.35, "#ff9a1f"], [0.62, "#ff3f8e"], [1, "#8a3cff"]]} />
      </linearGradient>
      <linearGradient id="gf-can" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#5a5470"], [0.25, "#ffffff"], [0.5, "#b8b2cc"], [0.8, "#6e6888"], [1, "#3a3450"]]} />
      </linearGradient>
      <radialGradient id="gf-mist">
        <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <symbol id="gf-wall" viewBox="0 0 220 307">
        <path d={WALL.mortar} fill={INK} stroke={INK} strokeWidth="3.4" />
        <path d={WALL.mortar} fill="#8a7f92" />
        {WALL.tone.map((d, i) => (
          <path key={i} d={d} fill={["#a8473a", "#93392f", "#b95a45", "#7e2f2c"][i]} stroke="#4a1a20" strokeWidth="0.7" />
        ))}
        <path d={WALL.lit} stroke="#e89a7c" strokeWidth="0.7" opacity="0.7" />
      </symbol>
      <symbol id="gf-tags" viewBox="0 0 220 307">
        {SPLATS.map(([s, c, l], i) => (
          <g key={i}>
            <path d={s.body} fill={c} stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
            <path d={s.body} fill={l} transform={["translate(8.4 62.4) scale(0.4)", "translate(126 88.8) scale(0.4)", "translate(3.6 117.6) scale(0.4)", "translate(128.4 133.2) scale(0.4)"][i]} opacity="0.8" />
          </g>
        ))}
        {/* Fleche */}
        <path d={ARROW.d + ARROW.head} fill={INK} stroke={INK} strokeWidth="5.4" strokeLinejoin="round" />
        <path d={ARROW.d + ARROW.head} fill="#8a3cff" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
        <path d={ARROW.d + ARROW.head} fill="#8a3cff" />
        {/* Coeur et eclair */}
        <path d={trace([[18, 160, 1], [4, 147], [6, 136], [15, 137], [19, 143, 1], [25, 136], [34, 140], [32, 150]])} fill="#ff3f5e" stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
        <path d={trace([[18, 160, 1], [4, 147], [6, 136], [15, 137], [19, 143, 1], [25, 136], [34, 140], [32, 150]])} fill="#ff3f5e" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M212 88 L192 112 H203 L196 132 L218 104 H207 L216 88 Z" fill="#ffd21f" stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
        <path d="M212 88 L192 112 H203 L196 132 L218 104 H207 L216 88 Z" fill="#ffd21f" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        {/* Traits de marqueur */}
        <path d="M60 14 q4 -8 8 0 t8 0 t8 0 t8 0 M44 238 l5 -5 M50 243 l6 -4 M176 240 l-5 -5 M170 246 l-6 -3" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </symbol>
      <symbol id="gf-crown" viewBox="-30 -24 60 44" overflow="visible">
        <path d="M-24 14 L-28 -12 L-13 0 L0 -20 L13 0 L28 -12 L24 14 Z" fill="#ffd21f" stroke={INK} strokeWidth="6.6" strokeLinejoin="round" />
        <path d="M-24 14 L-28 -12 L-13 0 L0 -20 L13 0 L28 -12 L24 14 Z" fill="#ffd21f" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M-21 11 L-24.6 -7 L-12 3.4 L0 -14.6 L12 3.4 L24.6 -7 L21 11 Z" fill="#ffd21f" />
        <path d="M-21 11 H21 L22 5.4 H-22 Z" fill="#ff8a1f" />
        <path d={disc(-11, 8.2, 1.8) + disc(0, 8.2, 1.8) + disc(11, 8.2, 1.8)} fill="#fff" />
      </symbol>
      <symbol id="gf-star" viewBox="-30 -30 60 60" overflow="visible">
        <path d={star(starPts(1.6, 2.6, 5, 29, 15.6))} fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d={star(starPts(0, 0, 5, 28, 15.6))} fill="#19c8e8" stroke={INK} strokeWidth="5.6" strokeLinejoin="round" />
        <path d={star(starPts(0, 0, 5, 28, 15.6))} fill="#19c8e8" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        <path d={star(starPts(0, 0, 5, 22, 12.4))} fill="#0d7fc0" />
      </symbol>
      <symbol id="gf-spray" viewBox="-12 -34 24 62" overflow="visible">
        <path d="M-3.4 -30 H3.4 V-24 H-3.4 Z" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <path d="M-8 -16 Q-8 -24 0 -24 Q8 -24 8 -16 Z" fill="url(#gf-can)" stroke={INK} strokeWidth="1.6" />
        <path d="M-10 -16 H10 V25 Q0 28 -10 25 Z" fill="currentColor" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M-10 -16 H10 V-11 H-10 Z M-10 20 H10 V25 Q0 28 -10 25 Z" fill="url(#gf-can)" stroke={INK} strokeWidth="1.2" />
        <path d="M-6.6 -8 V17" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        <path d={star(starPts(1.6, 4, 5, 6, 2.8))} fill="#fff" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

export function Rue({ card }: P) {
  return (
    <div className="sk sk-gf">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gf-shade" />
      <Layer>
        <use href="#gf-wall" />
      </Layer>
      {SPLATS.map(([s, c], i) => (
        <Layer key={i}>
          {s.drips.map((d, j) => (
            <path key={j} d={d} fill={c} stroke={INK} strokeWidth="1.5" className="gf-drip" style={{ transformOrigin: s.o, "--i": i * 1.3 + j * 0.7 } as CSSProperties} />
          ))}
        </Layer>
      ))}
      <Layer>
        <use href="#gf-tags" />
      </Layer>
      <div className="gf-crown">
        <svg viewBox="-30 -24 60 44" aria-hidden>
          <use href="#gf-crown" x="-30" y="-24" width="60" height="44" />
        </svg>
      </div>
      {["#ff3f8e", "#19c8e8"].map((c, i) => (
        <div key={c} className={`gf-can gf-can${i}`} style={{ color: c }}>
          <i style={{ background: `radial-gradient(closest-side, ${c}, transparent)` }} />
          <svg viewBox="-12 -34 24 62" aria-hidden>
            <use href="#gf-spray" x="-12" y="-34" width="24" height="62" />
          </svg>
        </div>
      ))}
      <div className="gf-rank" title="Rang de favori AniList">
        <svg viewBox="-30 -30 60 60" aria-hidden>
          <use href="#gf-star" x="-30" y="-30" width="60" height="60" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.7, 4.4, 1.05) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="gf-name" style={{ fontSize: fit(card.name, 3.3, 8.6, 1.45) }}>
        <svg role="img" aria-label={card.name}>
          {[3, 2, 1].map((i) => (
            <text key={i} className="gf-deep" x={`${i * 0.03}em`} y={`${0.34 + i * 0.04}em`}>
              {card.name}
            </text>
          ))}
          <text y="0.34em" className="gf-white">
            {card.name}
          </text>
          <text y="0.34em" fill="url(#gf-title)">
            {card.name}
          </text>
        </svg>
      </div>
      <div className="gf-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
