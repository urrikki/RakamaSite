import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "../kit";
import { bez, disc, f2, poly, rad, star, taper, trace, type Pt } from "../trace";
import "./sorts-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Grimoire » (id polaroid), refaite le 2026-12-12.
// Avant (3/3 et 4/3) : une couverture de livre percee d'une fenetre, une sangle
// sur l'image, le nom dans un rectangle.
// Theme : le grimoire ouvert, la nuit, au moment ou le sort fait apparaitre le
// perso. Emotion : la magie qui reussit.
//   - haut : le cercle d'invocation qui tourne, les runes qui brulent ;
//   - cotes : les bougies qui coulent, les cristaux, la potion ;
//   - bas : le livre ouvert, ses pages ecrites ; le nom est ecrit a la plume en
//     travers des deux pages ;
//   - la boule de cristal porte le rang.
// Animation : le cercle tourne, les flammes dansent, les etincelles montent du
// livre, des pages s'envolent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#1c0c2e";

/** Cercle d'invocation : anneaux, hexagramme, runes */
const RUNES = ["M0 -5 V5 M0 -5 L4 -1 M0 -1 L4 3", "M-3 5 V-5 L3 5 V-5", "M0 5 V-5 M0 -5 L-4 -1 M0 -5 L4 -1", "M-3 -5 L3 0 L-3 5", "M-3 -5 V5 M3 -5 V5 M-3 -2 L3 2", "M0 -5 L4 0 L0 5 L-4 0 Z", "M-3 5 V-5 L3 -1 L-3 2", "M0 -5 V5 M-4 -3 L4 3"];
const tri = (r: number, a: number) => poly([0, 1, 2].map((i) => [Math.cos(rad(a + i * 120)) * r, Math.sin(rad(a + i * 120)) * r] as Pt));

/** Bougie : pied, hauteur, demi-largeur */
function candle(x: number, y: number, h: number, w: number, seed: number) {
  const r = rng(seed);
  const top = y - h;
  const drip: Pt[] = [[x - w, top + 2]];
  for (let i = 0; i < 4; i++) {
    const cx = x - w + (i + 0.5) * (w / 2);
    const l = 6 + r() * h * 0.42;
    drip.push([cx - w * 0.2, top + l * 0.5], [cx, top + l], [cx + w * 0.2, top + l * 0.5]);
  }
  drip.push([x + w, top + 2], [x, top - 2.4]);
  return { body: `M${f2(x - w)} ${f2(top)} Q${x} ${f2(top - 3)} ${f2(x + w)} ${f2(top)} V${y} H${f2(x - w)} Z`, drip: trace(drip), x, top, w };
}
const CANDLES = [candle(13, 252, 98, 9, 3), candle(33, 252, 62, 7.6, 9), candle(-1, 256, 46, 8, 5)];

/** Cristal : prisme a facettes */
const gem = (x: number, y: number, h: number, w: number, a: number) => ({ x, y, h, w, a });
const GEMS = [gem(188, 254, 70, 8, -12), gem(204, 256, 104, 10.5, 3), gem(217, 258, 66, 8, 14)];

/** Livre ouvert : deux pages bombees, tranche, lignes d'ecriture */
const PAGE: Pt[] = [[110, 254, 1], [92, 243], [58, 240], [22, 245], [-8, 252, 1], [-8, 314, 1], [110, 314, 1]];
const LINES = (() => {
  const r = rng(19);
  let d = "";
  for (let row = 0; row < 2; row++) {
    const y0 = 250 + row * 4.6;
    let x = 8;
    while (x < 94) {
      const w = 3 + r() * 8;
      const u = (x - 8) / 94;
      const y = y0 - Math.sin(u * Math.PI) * 4 + u * 3;
      d += `M${f2(x)} ${f2(y)} q${f2(w / 4)} -2 ${f2(w / 2)} 0 t${f2(w / 2)} 0 `;
      x += w + 2.4;
    }
  }
  return d;
})();
const SPARKS = (() => {
  const r = rng(88);
  return Array.from({ length: 22 }, () => ({ x: 8 + r() * 84, s: 0.35 + r() * 0.75, t: 3.4 + r() * 3.6, d: -r() * 7, w: (r() - 0.5) * 5, g: r() < 0.5 }));
})();

/** Pages qui s'envolent : x %, y %, taille, angle */
const LEAVES: [number, number, number, number][] = [[7, 33, 1, -18], [94, 31, 0.95, 20], [4, 47, 0.62, 24], [97, 45.5, 0.6, -26]];

export function SortsDefs(): ReactElement {
  return (
    <>
      <linearGradient id="zk-wax" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#fffbea"], [0.4, "#f6e2c0"], [0.8, "#c89a7a"], [1, "#8a5a58"]]} />
      </linearGradient>
      <linearGradient id="zk-flame" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#fffbe0"], [0.4, "#ffd84a"], [1, "#ff6a1a"]]} />
      </linearGradient>
      <linearGradient id="zk-page" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#f6dfae"], [0.6, "#fff4d4"], [0.9, "#ecc98a"], [1, "#a8743c"]]} />
      </linearGradient>
      <linearGradient id="zk-gem" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f4d8ff"], [0.4, "#b46cff"], [1, "#4a1ca8"]]} />
      </linearGradient>
      <radialGradient id="zk-orb" cx="0.36" cy="0.3" r="0.8">
        <Stops s={[[0, "#e8ffff"], [0.3, "#5ae0f0"], [0.65, "#3a5ce0"], [1, "#2c1470"]]} />
      </radialGradient>
      <linearGradient id="zk-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff6c0"], [0.4, "#ffc94a"], [1, "#a8601c"]]} />
      </linearGradient>
      <symbol id="zk-ring" viewBox="-100 -100 200 200" overflow="visible">
        {[[INK, 5, 0.55], ["#ffcf5a", 1.9, 1]].map(([c, w, o], i) => (
          <g key={i} fill="none" stroke={c as string} strokeWidth={w} opacity={o} strokeLinejoin="round" strokeLinecap="round">
            {i === 0 && <circle r="96" fill="#3a1478" stroke="none" opacity="0.9" />}
            <circle r="96" />
            <circle r="76" />
            <circle r="71" strokeWidth={(w as number) * 0.6} />
            <path d={tri(71, -90) + tri(71, 90)} />
            <circle r="36" />
            <circle r="31" strokeWidth={(w as number) * 0.6} />
            <path d={star(starPts(0, 0, 8, 27, 9))} />
            {Array.from({ length: 24 }, (_, k) => (
              <path key={k} d={RUNES[k % 8]} transform={`rotate(${k * 15}) translate(0 -86) scale(1.15)`} />
            ))}
            {Array.from({ length: 12 }, (_, k) => (
              <path key={k} d="M0 -71 V-64" transform={`rotate(${k * 30 + 7})`} />
            ))}
          </g>
        ))}
      </symbol>
      <symbol id="zk-leafy" viewBox="-20 -26 40 52" overflow="visible">
        <path d="M-16 -22 C-6 -26 6 -18 17 -22 C14 -8 19 6 16 21 C6 25 -6 17 -17 22 C-13 8 -19 -6 -16 -22 Z" fill="url(#zk-page)" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M-10 -15 q3 -2 6 0 t6 0 t6 0 M-10 -10 q3 -2 6 0 t6 0 t4 0 M-10 13 q3 -2 6 0 t6 0 t6 0" fill="none" stroke="#8a5a34" strokeWidth="1.2" strokeLinecap="round" />
        <g fill="none" stroke="#a03a6a" strokeWidth="1.2" transform="translate(0 1.4)">
          <circle r="8" />
          <path d={tri(8, -90) + tri(8, 90)} />
        </g>
      </symbol>
      <symbol id="zk-candles" viewBox="0 0 220 307">
        {GEMS.map((g, i) => (
          <g key={i} transform={`translate(${g.x} ${g.y}) rotate(${g.a})`} stroke={INK} strokeLinejoin="round">
            <path d={poly([[-g.w, 0], [-g.w, -g.h * 0.72], [0, -g.h], [g.w, -g.h * 0.72], [g.w, 0]])} fill="url(#zk-gem)" strokeWidth="1.9" />
            <path d={poly([[-g.w * 0.3, 0], [-g.w * 0.3, -g.h * 0.66], [0, -g.h], [-g.w, -g.h * 0.72], [-g.w, 0]])} fill="#fbeaff" opacity="0.6" strokeWidth="0.9" />
            <path d={poly([[g.w * 0.5, 0], [g.w * 0.5, -g.h * 0.68], [0, -g.h], [g.w, -g.h * 0.72], [g.w, 0]])} fill="#3c128c" opacity="0.5" strokeWidth="0.9" />
          </g>
        ))}
        {CANDLES.slice(0, 3).reverse().map((c, i) => (
          <g key={i} stroke={INK} strokeWidth="1.9" strokeLinejoin="round">
            <path d={c.body} fill="url(#zk-wax)" />
            <path d={c.drip} fill="#fff8e4" strokeWidth="1.4" />
            <path d={`M${c.x} ${f2(c.top - 2)} v-6`} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}
      </symbol>
      <symbol id="zk-fire" viewBox="-10 -26 20 28" overflow="visible">
        <path d="M0 0 C-9 -2 -8 -11 -3 -16 C-3 -12 1 -14 0 -25 C8 -17 10 -3 0 0 Z" fill="url(#zk-flame)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M0 -1 C-4 -3 -3 -8 0 -11 C3.4 -8 4 -3 0 -1 Z" fill="#fffdf0" />
      </symbol>
      <symbol id="zk-book" viewBox="0 0 220 307">
        {/* Couverture qui depasse */}
        <path d={trace([[-10, 246, 1], [30, 236], [72, 233], [110, 246, 1], [148, 233], [190, 236], [230, 246, 1], [230, 314, 1], [-10, 314, 1]])} fill="#6a1c4a" stroke={INK} strokeWidth="2.2" />
        {["", "translate(220 0) scale(-1 1)"].map((t, i) => (
          <g key={i} transform={t}>
            <path d={trace(PAGE)} transform="translate(0 -3)" fill="#d8a868" stroke={INK} strokeWidth="1.5" />
            <path d={trace(PAGE)} fill="url(#zk-page)" stroke={INK} strokeWidth="1.7" />
            <path d={LINES} fill="none" stroke="#8a5a34" strokeWidth="0.9" strokeLinecap="round" opacity="0.75" />
            <g fill="none" stroke="#a03a6a" strokeWidth="1.1">
              <circle cx="20" cy="294" r="9" />
              <path d={tri(9, -90) + tri(9, 90)} transform="translate(20 294)" />
            </g>
          </g>
        ))}
        <path d="M110 252 V312" stroke="#5a2c1c" strokeWidth="2" />
        <path d={taper(bez([[113, 250], [116, 276], [112, 312]], 12), (u) => 4 + u * 2)} fill="#e0284c" stroke={INK} strokeWidth="1.3" />
      </symbol>
      <symbol id="zk-ball" viewBox="-28 -28 56 66" overflow="visible">
        <path d="M-15 22 C-18 30 -21 32 -20 37 H20 C21 32 18 30 15 22 Z" fill="url(#zk-gold)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle r="25" fill="url(#zk-orb)" stroke={INK} strokeWidth="2.2" />
        <path d="M-20 6 C-10 0 -4 16 6 10 C12 6 16 14 22 8 C18 20 8 24 0 24 C-10 24 -18 16 -20 6 Z" fill="#d88aff" opacity="0.7" />
        <path d={taper(bez([[-17, 4], [-18, -14], [-4, -18.6]], 12), (u) => 4 * Math.sin(Math.PI * u))} fill="#fff" opacity="0.9" />
        <path d={star(starPts(14, -11, 4, 5, 1.4))} fill="#fff" />
      </symbol>
      <symbol id="zk-potion" viewBox="-16 -34 32 52" overflow="visible">
        <path d="M-5 -24 V-11 C-14 -7 -15 2 -15 5 C-15 14 -8 17 0 17 C8 17 15 14 15 5 C15 2 14 -7 5 -11 V-24 Z" fill="#d0fff0" fillOpacity="0.45" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-14.4 1 Q-7 -2 0 1 T14.4 1 C16 12 9 16 0 16 C-9 16 -16 12 -14.4 1 Z" fill="#3ce08a" stroke={INK} strokeWidth="1" />
        <path d={disc(-5, 8, 2.2) + disc(4, 11, 1.6) + disc(5, 5, 1.2)} fill="#d8ffd8" />
        <path d="M-6 -32 H6 V-24 H-6 Z" fill="#a8683a" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M-11 0 C-11 -4 -9 -6 -6.4 -8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </symbol>
    </>
  );
}

export function Sorts({ card }: P) {
  return (
    <div className="sk sk-zk">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="zk-night" />
      {[0, 1].map((i) => (
        <svg key={i} className={`zk-ring zk-ring${i}`} viewBox="-100 -100 200 200" aria-hidden>
          <use href="#zk-ring" x="-100" y="-100" width="200" height="200" />
        </svg>
      ))}
      <i className="zk-beam" />
      {LEAVES.map(([x, y, s, a], i) => (
        <div key={i} className="zk-leafy" style={{ left: `${x}%`, top: `${y}%`, rotate: `${a}deg`, "--s": s, "--i": i } as CSSProperties}>
          <svg viewBox="-20 -26 40 52" aria-hidden>
            <use href="#zk-leafy" x="-20" y="-26" width="40" height="52" />
          </svg>
        </div>
      ))}
      <Layer>
        <use href="#zk-candles" />
      </Layer>
      {CANDLES.slice(0, 3).map((c, i) => (
        <div key={i} className="zk-fire" style={{ left: `${f2(c.x / 2.2)}%`, top: `${f2((c.top - 5) / 3.07)}%`, "--i": i } as CSSProperties}>
          <i />
          <svg viewBox="-10 -26 20 28" aria-hidden>
            <use href="#zk-fire" x="-10" y="-26" width="20" height="28" />
          </svg>
        </div>
      ))}
      <svg className="zk-potion" viewBox="-16 -34 32 52" aria-hidden>
        <use href="#zk-potion" x="-16" y="-34" width="32" height="52" />
      </svg>
      <Layer>
        <use href="#zk-book" />
      </Layer>
      <div className="zk-orb" title="Rang de favori AniList">
        <i />
        <svg viewBox="-28 -28 56 66" aria-hidden>
          <use href="#zk-ball" x="-28" y="-28" width="56" height="66" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.6, 4.4, 1) }}>{rankTxt(card.rank)}</b>
      </div>
      {SPARKS.map((s, i) => (
        <svg key={i} className="zk-spark" viewBox="-6 -6 12 12" style={{ left: `${f2(s.x)}%`, width: `${f2(s.s)}em`, height: `${f2(s.s)}em`, "--t": `${f2(s.t)}s`, "--d": `${f2(s.d)}s`, "--w": `${f2(s.w)}em` } as CSSProperties} aria-hidden>
          <path d={star(starPts(0, 0, 4, 6, 1.6))} fill={s.g ? "#ffe27a" : "#e0a8ff"} />
        </svg>
      ))}
      <div className="zk-name fr-line" style={{ fontSize: fit(card.name, 2.7, 10.5, 1.45) }}>
        {card.name}
      </div>
      <div className="zk-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
