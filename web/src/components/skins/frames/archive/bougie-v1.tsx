import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, rankTxt, rng } from "../kit";
import { f2, type Pt } from "../trace";
import "./bougie-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de la Chandeleur, version du 2026-12-13 : le clair-obscur.
// Avis : la version du matin du 12 (la bougie seule) avait 4 chez Sigeir et 1
// chez Urrikki (« ca fait mega vide »).
// La phrase : le perso est un portrait de maitre, eclaire a la bougie dans une
// piece sombre.
// Construction B : une lumiere (la flamme, en bas a gauche, qui vacille) et un
// motif fin d'une seule famille qui passe sur toute l'image : les craquelures
// du vieux vernis. Le visage reste clair.
// Le nom est l'inscription peinte en or des vieux portraits, en haut a gauche
// (« Aetatis suae » : l'age du modele) ; le rang prend la place de l'age.
// Animation : la flamme vacille et la lumiere bouge avec elle, une fumee fine
// monte. A la souris, on souffle : la flamme se couche et la piece s'assombrit,
// puis elle se redresse.
// Squelette : l'inscription en haut a gauche, la bougie au coin oppose, rien
// d'autre ; pas de cadre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Craquelures : un reseau de cellules, chaque germe relie a ses voisins */
const CRACKS = (() => {
  const r = rng(1617);
  const seeds: Pt[] = Array.from({ length: 110 }, () => [r() * 236 - 8, r() * 323 - 8]);
  const seen = new Set<string>();
  let d = "";
  seeds.forEach((a, i) => {
    const near = seeds
      .map((b, j) => ({ j, d: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 }))
      .filter((n) => n.j !== i)
      .sort((x, y) => x.d - y.d)
      .slice(0, 3);
    for (const n of near) {
      const key = i < n.j ? `${i}-${n.j}` : `${n.j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const b = seeds[n.j];
      const m: Pt = [(a[0] + b[0]) / 2 + (r() - 0.5) * 4, (a[1] + b[1]) / 2 + (r() - 0.5) * 4];
      d += `M${f2(a[0])} ${f2(a[1])} L${f2(m[0])} ${f2(m[1])} L${f2(b[0])} ${f2(b[1])} `;
    }
  });
  return d.trim();
})();

/** Fumee : trois volutes fines qui montent de la meche */
const SMOKE = [
  "M33 250 C27 232 41 220 33 202 C26 186 40 172 34 154",
  "M34 250 C40 236 28 222 36 206 C44 190 31 178 38 160",
  "M33 250 C30 240 36 228 31 216 C26 204 34 194 30 182",
];

export function BougieDefs(): ReactElement {
  return (
    <>
      <radialGradient id="bj-flame" cx="0.5" cy="0.7" r="0.6">
        <Stops s={[[0, "#fffef2"], [0.35, "#ffe08a"], [0.7, "#ff9a2a"], [1, "rgba(255,120,20,0)"]]} />
      </radialGradient>
      <linearGradient id="bj-wax" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#5a3c22"], [0.35, "#e8cfa0"], [0.6, "#f6e4c0"], [1, "#7a5634"]]} />
      </linearGradient>
      <linearGradient id="bj-brass" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#4a2c0a"], [0.28, "#c8963c"], [0.45, "#ffe3a0"], [0.62, "#b07a28"], [1, "#3a2006"]]} />
      </linearGradient>
      <linearGradient id="bj-wax-shade" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(255,220,150,0.25)"], [0.35, "rgba(40,20,6,0)"], [1, "rgba(18,8,2,0.85)"]]} />
      </linearGradient>
      <linearGradient id="bj-ink" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f6dc92"], [0.5, "#c99a42"], [1, "#8a6420"]]} />
      </linearGradient>
      <symbol id="bj-cracks" viewBox="0 0 220 307">
        <path d={CRACKS} fill="none" stroke="#1c0d04" strokeWidth="0.5" opacity="0.4" />
        <path d={CRACKS} fill="none" stroke="#fff3d6" strokeWidth="0.3" opacity="0.16" transform="translate(0.45 0.45)" />
      </symbol>
    </>
  );
}

export function Bougie({ card }: P) {
  const rank = rankTxt(card.rank);
  const size = Math.min(15, 150 / (card.name.length * 0.72));
  return (
    <div className="sk sk-bj">
      <Win x={0} y={0} w={220} h={307} className="bj-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Vernis jauni, craquelures */}
      <i className="bj-varnish" />
      <Layer className="bj-crackle">
        <use href="#bj-cracks" />
      </Layer>
      {/* La piece sombre, et la lumiere de la flamme qui vacille */}
      <i className="bj-dark" />
      <i className="bj-light" />
      <i className="bj-halo" />

      {/* Inscription peinte en haut a gauche */}
      <Layer className="bj-inscr">
        <text x="13" y={f2(20 + size * 0.8)} fontSize={f2(size)} className="bj-name">
          {card.name.toUpperCase()}
        </text>
        <text x="13" y={f2(31 + size * 0.8)} className="bj-age">
          ÆTATIS SVÆ {rank}
        </text>
        <text x="13" y={f2(41 + size * 0.8)} className="bj-anime">
          {(card.anime || "—").length > 34 ? (card.anime || "").slice(0, 32).trimEnd() + "…" : card.anime || "—"}
        </text>
      </Layer>

      {/* La bougie, en bas a gauche, devant le tableau */}
      <Layer className="bj-candle">
        <ellipse cx="33" cy="300" rx="34" ry="10" fill="rgba(255,180,80,0.18)" />
        {/* Bougeoir en laiton : pied, balustre, bobeche */}
        <path d="M6 307 C8 299 20 296 33 296 C46 296 58 299 60 307 Z" fill="url(#bj-brass)" />
        <path d="M10 304 C16 300 26 299 33 299 C40 299 50 300 56 304" fill="none" stroke="#3a2208" strokeWidth="0.5" opacity="0.7" />
        <path d="M13 306 C20 302.5 27 302 33 302 C39 302 46 302.5 53 306" fill="none" stroke="#fff0c0" strokeWidth="0.35" opacity="0.5" />
        <path d="M29 296 C28 292 26 290 26.5 287 C27 284 30 283.5 30 281 L36 281 C36 283.5 39 284 39.5 287 C40 290 38 292 37 296 Z" fill="url(#bj-brass)" />
        <path d="M27 287 H39 M28.5 292 H37.5" stroke="#3a2208" strokeWidth="0.45" opacity="0.7" />
        <ellipse cx="33" cy="280" rx="13" ry="3.2" fill="url(#bj-brass)" />
        <path d="M20.5 280.4 C26 282.6 40 282.6 45.5 280.4" fill="none" stroke="#3a2208" strokeWidth="0.45" opacity="0.8" />
        <path d="M22 279.2 C27 277.6 39 277.6 44 279.2" fill="none" stroke="#fff3c8" strokeWidth="0.4" opacity="0.7" />
        {/* La bougie, et ses coulures */}
        <path d="M26.5 280 V262 C26.5 258.8 29.5 257.4 33 257.4 C36.5 257.4 39.5 258.8 39.5 262 V280 Z" fill="url(#bj-wax)" />
        <path d="M26.5 280 V262 C26.5 258.8 29.5 257.4 33 257.4 C36.5 257.4 39.5 258.8 39.5 262 V280 Z" fill="url(#bj-wax-shade)" />
        <path d="M28 261 C29 266 27.4 270 28.8 274 C29.6 276.2 31 275.6 31 272.4 C31 268 30.2 264.6 31.6 260.6" fill="#fbe9c6" opacity="0.7" />
        <path d="M37.6 260.4 C37 263 38.4 264.6 37.8 266.8 C37.4 268.2 36.2 267.8 36.4 266 C36.6 264 35.8 262 36.4 260" fill="#f3dcb0" opacity="0.6" />
        <path d="M33 257.6 V251" stroke="#2a1606" strokeWidth="0.9" strokeLinecap="round" />
        <g className="bj-smoke">
          {SMOKE.map((d, i) => (
            <path key={i} d={d} style={{ animationDelay: `${i * 1.7}s` } as CSSProperties} />
          ))}
        </g>
        <g className="bj-flame">
          <ellipse cx="33" cy="243" rx="10" ry="13" fill="url(#bj-flame)" opacity="0.55" />
          <path d="M33 231 C36.5 238 38 242.5 37 246.5 C36.2 249.6 29.8 249.6 29 246.5 C28 242.5 29.5 238 33 231 Z" fill="url(#bj-flame)" />
          <path d="M33 240 C34.2 243 34.6 245 34 247 C33.6 248.2 32.4 248.2 32 247 C31.4 245 31.8 243 33 240 Z" fill="#9fc4ff" opacity="0.55" />
        </g>
      </Layer>
    </div>
  );
}
