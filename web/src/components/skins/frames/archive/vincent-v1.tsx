import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, disc, f2, rad, taper, type Pt } from "../trace";
import { REACH, T, brushTiles } from "../touches";
import "./vincent-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Impressionnisme » (id fiche), refaite le 2026-12-12.
// Avant (3/2 et 3/2) : les touches etaient trop grosses, le visage tombait bien
// ou mal selon le perso ; et rien n'etait peint autour.
// Theme : le perso dans un tableau de Van Gogh. Emotion : le vertige de la nuit.
//   - le perso : touches fines, memes partout, les yeux restent lisibles ;
//   - haut : la nuit qui tourne, ses etoiles en spirale, la lune (le rang) ;
//   - gauche : le cypres ; droite et bas : les tournesols, le champ de ble ;
//   - le nom signe au pinceau dans le ble.
// Tout le decor est fait de vraies touches calculees, couleur par couleur.
// Animation : les etoiles tournent, les tournesols se balancent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#10163e";

type Lot = Record<string, string>;
const put = (o: Lot, c: string, d: string) => {
  o[c] = (o[c] ?? "") + d;
};
/** Une touche : centre, angle, longueur, courbure */
const dab = (x: number, y: number, a: number, l: number, b = 0) => {
  const [c, s] = [Math.cos(a) * l * 0.5, Math.sin(a) * l * 0.5];
  return `M${f2(x - c)} ${f2(y - s)} Q${f2(x - s * b)} ${f2(y + c * b)} ${f2(x + c)} ${f2(y + s)} `;
};

/** Etoiles : x, y, rayon du halo */
const STARS: [number, number, number][] = [[30, 24, 17], [78, 12, 12], [126, 18, 14], [14, 66, 11], [208, 92, 11], [156, 6, 8]];
const MOON: [number, number, number] = [185, 34, 21];
/** Ciel : le courant tourne autour de chaque astre, ondule ailleurs */
const SKY = (() => {
  const r = rng(90);
  const lot: Lot = {};
  const pick = (a: string[]) => a[Math.floor(r() * a.length)];
  for (let i = 0; i < 1500; i++) {
    const [x, y] = [r() * 232 - 6, r() * r() * 190 - 4];
    const edge = Math.hypot((x - 110) / 88, (y - 150) / 116);
    if (edge < 1 + r() * 0.14) continue;
    let a = Math.sin(x * 0.035 + 0.6) * 0.8 + Math.cos(y * 0.06) * 0.5;
    let c = pick(["#1c3a9c", "#2554c4", "#16246c", "#3a7ce0", "#4fa0e8", "#1e6aa8"]);
    for (const [sx, sy, R] of [...STARS, MOON]) {
      const d = Math.hypot(x - sx, y - sy);
      if (d > R * 1.75) continue;
      a = Math.atan2(y - sy, x - sx) + Math.PI / 2;
      c = d < R * 0.95 ? pick(["#fff2a0", "#ffe05a", "#ffd23a", "#fffbe0"]) : d < R * 1.35 ? pick(["#d8f0b0", "#8ad0d8", "#ffe88a", "#62b4e0"]) : pick(["#4f9ae8", "#2f68d0", "#86c8ee"]);
      break;
    }
    put(lot, c, dab(x, y, a, 8 + r() * 6, (r() - 0.3) * 0.36));
  }
  return lot;
})();
/** Cypres : touches qui montent en flamme */
const CYPRESS = (() => {
  const r = rng(12);
  const lot: Lot = {};
  const spine = bez([[4, 320], [22, 200], [0, 150], [15, 84]], 40);
  const w = (u: number) => 25 * Math.sin(Math.PI * (0.22 + u * 0.78)) ** 0.9 + 0.5;
  for (let i = 0; i < 560; i++) {
    const u = r();
    const p = spine[Math.floor(u * 40)];
    const s = r() * 2 - 1;
    const side = s * w(u);
    const lit = s > 0.25;
    put(lot, ["#0c2a34", "#123f3a", lit ? "#4f9a4a" : "#1c5a40", lit ? "#86c050" : "#0f3440"][Math.floor(r() * 4)], dab(p[0] + side * 0.95, p[1], -Math.PI / 2 + s * 0.42 * (1 - u * 0.5) + Math.sin(u * 22 + s * 3) * 0.28, 12 + r() * 8, (r() - 0.5) * 0.5));
  }
  return { lot, base: taper(spine, (u) => w(u) * 2.1) };
})();
/** Champ de ble */
const WHEAT = (() => {
  const r = rng(54);
  const lot: Lot = {};
  for (let i = 0; i < 900; i++) {
    const x = r() * 236 - 8;
    const top = 262 - (Math.abs(x - 110) / 110) ** 2 * 26;
    const y = top + r() ** 0.8 * (314 - top);
    const far = (y - top) / 50;
    const a = -Math.PI / 2 + Math.sin(x * 0.05 + y * 0.03) * 0.75;
    put(lot, (far < 0.16 ? ["#3c68c0", "#5aa0a8", "#8ac078"] : ["#ffd84a", "#f2aa22", "#ffec90", "#d87a1a", "#a8641c", "#7a9a3a"])[Math.floor(r() * (far < 0.16 ? 3 : 6))], dab(x, y, a, 9 + r() * 7, (r() - 0.5) * 0.5));
  }
  return lot;
})();
const Dabs = ({ lot, w }: { lot: Lot; w: number }) => (
  <g fill="none" strokeLinecap="round" strokeWidth={w}>
    {Object.entries(lot).map(([c, d]) => (
      <path key={c} d={d} stroke={c} />
    ))}
  </g>
);

/** Tournesol : deux rangs de petales en flamme, coeur en spirale */
const BLOOM = (() => {
  const r = rng(6);
  const ray = (n: number, l: number, w: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = rad((i / n) * 360 + r() * 9);
      const L = l * (0.88 + r() * 0.26);
      const k = (r() - 0.5) * 5;
      const c: Pt = [Math.cos(a), Math.sin(a)];
      return taper(bez([[c[0] * 5, c[1] * 5], [c[0] * L * 0.6 - c[1] * k, c[1] * L * 0.6 + c[0] * k], [c[0] * L, c[1] * L]], 10), (u) => w * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)));
    });
  let seeds = "";
  for (let i = 0; i < 70; i++) {
    const d = 0.98 * Math.sqrt(i);
    seeds += disc(Math.cos(i * 2.4) * d, Math.sin(i * 2.4) * d, 0.62);
  }
  return { back: ray(15, 21, 7.4), front: ray(13, 17.4, 6), seeds };
})();
/** x, y, taille, variante de balancement */
const FLOWERS: [number, number, number][] = [[203, 176, 0.86], [187, 209, 0.98], [209, 238, 1.12], [168, 243, 0.72], [44, 252, 0.8], [17, 264, 1.1]];
const STEMS = FLOWERS.map(([x, y]) => taper(bez([[x + (x > 110 ? 6 : -4), 320], [x + (x > 110 ? 9 : -6), y + 34], [x, y]], 12), () => 4.4)).join("");

/** Spirale de touches d'une etoile */
const HALO = [0, 1, 2].map((k) => Array.from({ length: 7 + k * 3 }, (_, i) => dab(Math.cos(rad((i * 360) / (7 + k * 3) + k * 20)) * (6 + k * 4.6), Math.sin(rad((i * 360) / (7 + k * 3) + k * 20)) * (6 + k * 4.6), rad((i * 360) / (7 + k * 3) + k * 20) + Math.PI / 2, 4.4 + k, -0.3)).join(""));

export function VincentDefs(): ReactElement {
  const t = brushTiles();
  const k = 0.36;
  return (
    <>
      <style>{`.sk-gm{--gm-relief:url(${t.relief})}`}</style>
      <filter id="gm-oil" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feImage href={t.map} x="0" y="0" width={T * k} height={T * k} preserveAspectRatio="none" result="t" />
        <feTile in="t" result="m" />
        <feDisplacementMap in="SourceGraphic" in2="m" scale={REACH * k} xChannelSelector="R" yChannelSelector="G" result="o" />
        {/* Moitie touches, moitie dessin : le visage reste le meme d'un perso a l'autre */}
        <feComposite in="o" in2="SourceGraphic" operator="arithmetic" k2="0.6" k3="0.4" result="mix" />
        <feColorMatrix in="mix" type="saturate" values="1.35" />
      </filter>
      <radialGradient id="gm-moon" cx="0.4" cy="0.35" r="0.75">
        <Stops s={[[0, "#fffbd0"], [0.6, "#ffdc4a"], [1, "#f09a1a"]]} />
      </radialGradient>
      <radialGradient id="gm-core" cx="0.45" cy="0.4" r="0.7">
        <Stops s={[[0, "#c8742a"], [0.6, "#7a3814"], [1, "#3a1608"]]} />
      </radialGradient>
      <symbol id="gm-sky" viewBox="0 0 220 307">
        <Dabs lot={SKY} w={3.7} />
      </symbol>
      <symbol id="gm-tree" viewBox="0 0 220 307">
        <path d={CYPRESS.base} fill="#0c2a34" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <Dabs lot={CYPRESS.lot} w={3.2} />
      </symbol>
      <symbol id="gm-wheat" viewBox="0 0 220 307">
        <Dabs lot={WHEAT} w={3.1} />
        <path d={STEMS} fill="#4f8a3a" stroke={INK} strokeWidth="1.5" />
      </symbol>
      <symbol id="gm-bloom" viewBox="-24 -24 48 48" overflow="visible">
        {BLOOM.back.map((d, i) => (
          <path key={i} d={d} fill={i % 3 ? "#f2981a" : "#e8741a"} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        ))}
        {BLOOM.front.map((d, i) => (
          <path key={i} d={d} fill={i % 3 ? "#ffd42a" : "#fff08a"} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        ))}
        <circle r="9" fill="url(#gm-core)" stroke={INK} strokeWidth="1.5" />
        <path d={BLOOM.seeds} fill="#ffb43a" />
      </symbol>
      <symbol id="gm-halo" viewBox="-20 -20 40 40" overflow="visible">
        <circle r="4.4" fill="#fffbe0" stroke="#ffce3a" strokeWidth="1.6" />
        {HALO.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={["#fff6b0", "#ffe05a", "#bfe8e0"][i]} strokeWidth="2.2" strokeLinecap="round" />
        ))}
      </symbol>
    </>
  );
}

export function Vincent({ card }: P) {
  return (
    <div className="sk sk-gm">
      <Win x={0} y={0} w={220} h={307} className="gm-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gm-relief" />
      <Layer>
        <use href="#gm-sky" />
      </Layer>
      {STARS.map(([x, y, R], i) => (
        <svg key={i} className="gm-star" viewBox="-20 -20 40 40" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": f2(R / 14), "--i": i } as CSSProperties} aria-hidden>
          <use href="#gm-halo" x="-20" y="-20" width="40" height="40" />
        </svg>
      ))}
      <div className="gm-moon" title="Rang de favori AniList">
        <svg viewBox="-24 -24 48 48" aria-hidden>
          <circle r="21" fill="url(#gm-moon)" stroke={INK} strokeWidth="1.8" />
          <path d={[15, 18].map((d, k) => Array.from({ length: 12 }, (_, i) => dab(Math.cos(rad(i * 30 + k * 15)) * d, Math.sin(rad(i * 30 + k * 15)) * d, rad(i * 30 + k * 15) + Math.PI / 2, 6, -0.25)).join("")).join("")} fill="none" stroke="#fff6b8" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.6, 4.2, 0.98) }}>{rankTxt(card.rank)}</b>
      </div>
      <Layer>
        <use href="#gm-tree" />
        <use href="#gm-wheat" />
      </Layer>
      {FLOWERS.map(([x, y, s], i) => (
        <svg key={i} className="gm-bloom" viewBox="-24 -24 48 48" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": s, "--i": i } as CSSProperties} aria-hidden>
          <use href="#gm-bloom" x="-24" y="-24" width="48" height="48" />
        </svg>
      ))}
      <div className="gm-name fr-line" style={{ fontSize: fit(card.name, 2.8, 10.5, 1.45) }}>
        {card.name}
      </div>
      <div className="gm-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
