import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "../kit";
import { disc, f2, poly, star, taper, trace, type Pt } from "../trace";
import "./persei-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Etoiles filantes » (id photomaton), refaite le 2026-12-12.
// Avant (1/1) : une image assombrie et trois points blancs.
// Theme : la nuit d'aout ou l'on campe pour voir les etoiles filantes. Emotion :
// l'emerveillement, le voeu. L'image garde ses couleurs :
//   - haut : la Voie lactee en travers du ciel, la lune (elle porte le rang) ;
//   - partout autour : de grandes etoiles filantes, dessinees, qui tombent ;
//   - cotes : montagnes enneigees et sapins, sur trois plans ;
//   - bas : la tente allumee, le feu de camp, le telescope ; le nom dans la
//     clairiere.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#0a0c30";

/** Sapin : etages de branches aux bords dechiquetes ; pied, hauteur, demi-largeur */
function fir(x: number, y: number, h: number, w: number, r: () => number) {
  const n = 6;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n;
    const yy = y - h + h * 0.94 * u;
    const ww = w * u ** 0.85 * (0.9 + r() * 0.2);
    right.push([x + ww * 0.42, yy - h * 0.085, 1], [x + ww * 0.78, yy + h * 0.005, 1], [x + ww, yy + h * 0.03, 1], [x + ww * 0.62, yy + h * 0.022, 1], [x + ww * 0.36, yy + h * 0.035, 1]);
    left.push([x - ww * 0.42, yy - h * 0.085, 1], [x - ww * 0.78, yy + h * 0.005, 1], [x - ww, yy + h * 0.03, 1], [x - ww * 0.62, yy + h * 0.022, 1], [x - ww * 0.36, yy + h * 0.035, 1]);
  }
  const body = poly([[x, y - h], ...right, ...left.reverse()]);
  let lit = "";
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n;
    const yy = y - h + h * 0.94 * u;
    const ww = w * u ** 0.85;
    lit += taper([[x - ww * 0.1, yy - h * 0.07], [x - ww * 0.45, yy - h * 0.03], [x - ww * 0.82, yy + h * 0.016]], (v) => 1.9 * (1 - v * 0.7));
  }
  return { body, lit, trunk: `M${f2(x - 1.8)} ${f2(y - 4)} h3.6 V${f2(y + 2)} h-3.6 Z` };
}
const wood = (seed: number, list: [number, number, number, number][]) => {
  const r = rng(seed);
  const t = list.map(([x, y, h, w]) => fir(x, y, h, w, r));
  return { body: t.map((q) => q.body + q.trunk).join(""), lit: t.map((q) => q.lit).join("") };
};
const FAR = wood(3, [[44, 262, 50, 13], [58, 264, 38, 11], [72, 266, 30, 9], [150, 266, 32, 9], [164, 264, 42, 11], [178, 262, 54, 13], [32, 260, 64, 14], [190, 260, 66, 14]]);
const NEAR = wood(9, [[4, 284, 138, 25], [24, 286, 88, 20], [216, 284, 150, 25], [198, 286, 92, 20]]);

/** Voie lactee : poussiere le long d'une diagonale */
const MILK = (() => {
  const r = rng(58);
  const out = ["", "", ""];
  for (let i = 0; i < 420; i++) {
    const u = r();
    const s = (r() + r() + r() - 1.5) * 34;
    const x = -10 + u * 240 + s * 0.2;
    const y = 74 - u * 78 + s + Math.sin(u * 6) * 4;
    if (Math.hypot((x - 110) / 84, (y - 140) / 106) < 1) continue;
    out[i % 3] += disc(x, y, 0.22 + r() ** 4 * 1.25);
  }
  let big = "";
  for (const [x, y, s] of [[30, 96, 6], [64, 22, 7], [118, 12, 5], [150, 34, 6.4], [14, 60, 5], [208, 96, 6.6], [96, 34, 4], [12, 134, 4.6], [210, 130, 4]]) big += star(starPts(x, y, 4, s, s * 0.17));
  return { out, big };
})();

/** Etoiles filantes : tete (x, y), longueur de la trainee, echelle, depart */
const SHOOT: [number, number, number, number][] = [[52, 66, 1.25, 0], [9, 150, 0.5, 1.4], [176, 96, 1, 2.5], [112, 30, 0.8, 3.4], [203, 150, 0.5, 4.4]];

export function PerseiDefs(): ReactElement {
  return (
    <>
      <linearGradient id="fw-tail" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#9fe4ff" stopOpacity="0" />
        <stop offset="0.6" stopColor="#bff0ff" stopOpacity="0.75" />
        <stop offset="1" stopColor="#fffbe0" />
      </linearGradient>
      <radialGradient id="fw-moon" cx="0.36" cy="0.32" r="0.8">
        <Stops s={[[0, "#fffdf0"], [0.6, "#ffeeb0"], [1, "#e0b060"]]} />
      </radialGradient>
      <linearGradient id="fw-hill" gradientUnits="userSpaceOnUse" x1="0" y1="180" x2="0" y2="262">
        <Stops s={[[0, "#7a7fe0"], [1, "#2c2f86"]]} />
      </linearGradient>
      <linearGradient id="fw-ground" gradientUnits="userSpaceOnUse" x1="0" y1="256" x2="0" y2="307">
        <Stops s={[[0, "#2a5a6a"], [0.35, "#173a58"], [1, "#0a1438"]]} />
      </linearGradient>
      <linearGradient id="fw-tent" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffb84a"], [0.6, "#ff8a3a"], [1, "#e04a3a"]]} />
      </linearGradient>
      <linearGradient id="fw-fire" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#fff6b0"], [0.4, "#ffc62a"], [1, "#ff5a1a"]]} />
      </linearGradient>
      <symbol id="fw-shot" viewBox="0 -10 120 20" overflow="visible">
        <path d="M8 -3.4 Q60 -2 118 0 Q60 2 8 3.4 Z" fill="url(#fw-tail)" />
        <path d={star(starPts(6, 0, 5, 9.4, 4.2, Math.PI))} fill="#ffe45a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M1 -1.6 L4.6 -3.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </symbol>
      <symbol id="fw-sky" viewBox="0 0 220 307">
        {MILK.out.map((d, i) => (
          <path key={i} d={d} fill={["#ffffff", "#ffe6b8", "#bfe0ff"][i]} />
        ))}
        <path d={MILK.big} fill="#fffbe0" />
      </symbol>
      <symbol id="fw-land" viewBox="0 0 220 307">
        {/* Montagnes */}
        <path d={poly([[-8, 270], [-8, 206], [10, 176], [24, 196], [34, 186], [58, 226], [72, 238], [88, 262], [88, 270]])} fill="url(#fw-hill)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d={poly([[228, 270], [228, 200], [212, 168], [196, 192], [184, 182], [160, 224], [146, 238], [130, 262], [130, 270]])} fill="url(#fw-hill)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M10 176 L-2 196 L4 193 L9 199 L14 192 L24 196 Z M34 186 L26 198 L32 197 L36 202 L44 202 Z M212 168 L198 189 L206 187 L211 195 L218 188 L226 196 Z M184 182 L175 197 L181 195 L186 201 L192 192 Z" fill="#f2f4ff" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        <path d={FAR.body} fill="#1f6a72" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d={FAR.lit} fill="#4ab0a0" />
        <path d={trace([[-8, 262, 1], [40, 256], [110, 262], [180, 256], [228, 262, 1], [228, 312, 1], [-8, 312, 1]])} fill="url(#fw-ground)" stroke={INK} strokeWidth="1.6" />
        <path d={NEAR.body} fill="#123f52" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d={NEAR.lit} fill="#3a9a96" />
        {/* Tente */}
        <g strokeLinejoin="round">
          <path d="M42 276 L64 238 L92 276 Z" fill="url(#fw-tent)" stroke={INK} strokeWidth="1.9" />
          <path d="M64 238 L92 276 H76 Z" fill="#c23a3a" stroke={INK} strokeWidth="1.5" />
          <path d="M64 238 L58 276 H70 Z" fill="#fff3b0" stroke={INK} strokeWidth="1.3" />
          <path d="M62 236 L66 240 M66 236 L62 240 M42 276 l-6 3 M92 276 l6 3" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </g>
        {/* Telescope */}
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M152 256 L143 279 M152 256 L161 279 M152 256 V280" stroke={INK} strokeWidth="4" />
          <path d="M152 256 L143 279 M152 256 L161 279 M152 256 V280" stroke="#c8935a" strokeWidth="2" />
          <g transform="rotate(-38 152 254)">
            <path d="M134 249 H160 V259 H134 Z M160 247 H176 V261 H160 Z M126 251 H134 V257 H126 Z" fill="#e8ecff" stroke={INK} strokeWidth="1.6" />
            <path d="M160 247 H164 V261 H160 Z M172 247 H176 V261 H172 Z" fill="#e0485c" stroke={INK} strokeWidth="1.1" />
            <path d="M136 251.4 H158" stroke="#fff" strokeWidth="1.4" />
          </g>
        </g>
        {/* Foyer */}
        <path d="M102 279 L124 273 M102 273 L124 279" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
        <path d="M102 279 L124 273 M102 273 L124 279" stroke="#9a5a34" strokeWidth="3" strokeLinecap="round" />
      </symbol>
    </>
  );
}

export function Persei({ card }: P) {
  return (
    <div className="sk sk-fw">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="fw-night" />
      <Layer className="fw-sky">
        <use href="#fw-sky" />
      </Layer>
      {SHOOT.map(([x, y, s, d], i) => (
        <div key={i} className="fw-shot" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, scale: s, "--d": `${d}s` } as CSSProperties}>
          <svg viewBox="0 -10 120 20" aria-hidden>
            <use href="#fw-shot" y="-10" width="120" height="20" />
          </svg>
        </div>
      ))}
      <div className="fw-moon" title="Rang de favori AniList">
        <i />
        <svg viewBox="-28 -28 56 56" aria-hidden>
          <circle r="25" fill="url(#fw-moon)" stroke={INK} strokeWidth="1.8" />
          <path d={disc(-14, -8, 3.4) + disc(13, 12, 4) + disc(-8, 15, 2.6) + disc(15, -10, 2.2) + disc(2, -17, 2.4)} fill="#e0b870" opacity="0.65" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.6, 4.4, 1.05) }}>{rankTxt(card.rank)}</b>
      </div>
      <i className="fw-glow" />
      <Layer>
        <use href="#fw-land" />
      </Layer>
      <div className="fw-fire">
        <svg viewBox="-12 -28 24 30" aria-hidden>
          <path className="fw-f0" d="M0 0 C-12 -3 -9 -14 -3 -20 C-3 -14 2 -14 1 -27 C10 -18 12 -4 0 0 Z" fill="url(#fw-fire)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
          <path className="fw-f1" d="M0 -1 C-5.4 -3 -4 -9 0 -13 C4.4 -9 5.4 -3 0 -1 Z" fill="#fff6b0" />
        </svg>
      </div>
      <div className="fw-name fr-line" style={{ fontSize: fit(card.name, 2.5, 11.5, 1.3) }}>
        {card.name}
      </div>
      <div className="fw-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
