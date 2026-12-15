import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./sucre-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques ». Version 10 du 2026-12-15 : l'oeuf panoramique en sucre.
// Urrikki : « tu as reussi Noel : comment le rendre beau, magique, quels
// elements tiennent a Noel, et une carte construite autour. Paques, tu n'y
// arrives pas. » Les cloches (v9) et l'arbre (v5, v6) n'allaient pas.
// Ce qui fait Noel : un objet de la fete qui contient le perso (la boule de
// verre), le perso flou et chaud tout autour, net seulement dans l'objet, et
// une lumiere qui scintille.
// Planche de tendance de Paques : oeufs (peints, en chocolat, en sucre), nid
// de paille, papier d'alu, ruban, glacage, chocolat, lapin, matin clair.
// L'objet de Paques qui contient une scene : l'oeuf panoramique en sucre,
// perce d'une fenetre ou l'on voit une petite scene a l'interieur.
// Construction :
//   - fond : le perso flou, eclairci en pastel, des reflets ronds ;
//   - au centre, l'oeuf de sucre blanc, grain de sucre, ombre douce ; la
//     fenetre ovale montre le perso net ; un cordon de glacage poche autour
//     de la fenetre, des perles de glacage rose sur le pourtour ;
//   - en haut, le noeud de ruban ; le rang sur une pastille de glacage ;
//   - en bas : l'oeuf est pose dans un nid de paille doree avec trois petits
//     oeufs en alu ; le nom est poche en chocolat sous la fenetre.
// Animations :
//   - entree : l'oeuf se pose dans le nid, la paille se gonfle ;
//   - boucle : le sucre scintille, un reflet passe sur la coquille, la lumiere
//     respire dans la fenetre, l'oeuf se balance un peu dans le nid ;
//   - survol : le sucre scintille plus fort, le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f2 = (n: number) => n.toFixed(2);

/** L'oeuf : centre, demi-largeur, demi-hauteur (plus etroit en haut) */
const EGG = { cx: 110, cy: 146, rx: 106, ry: 142 };
const eggPt = (t: number): [number, number] => [
  EGG.cx + EGG.rx * Math.sin(t) * (1 - 0.14 * Math.cos(t)),
  EGG.cy - EGG.ry * Math.cos(t),
];
const EGG_D = `M${Array.from({ length: 72 }, (_, i) => eggPt((i / 72) * Math.PI * 2).map(f2).join(" ")).join(" L")} Z`;

/** La fenetre ovale */
const WIN = { cx: 110, cy: 128, rx: 84, ry: 104 };
const winPt = (t: number, k = 1): [number, number] => [WIN.cx + WIN.rx * k * Math.cos(t), WIN.cy + WIN.ry * k * Math.sin(t)];

/** Cordon de glacage : des coquilles en goutte, couchees le long du bord */
const PIPING = Array.from({ length: 46 }, (_, i) => {
  const t = (i / 46) * Math.PI * 2;
  const [x, y] = winPt(t, 1.035);
  const a = (Math.atan2(WIN.ry * Math.cos(t), -WIN.rx * Math.sin(t)) * 180) / Math.PI;
  return { x, y, a };
});
/** Perles de glacage sur le pourtour de l'oeuf */
const PEARLS = Array.from({ length: 40 }, (_, i) => eggPt((i / 40) * Math.PI * 2 + 0.04)).map(([x, y]) => [
  EGG.cx + (x - EGG.cx) * 0.93,
  EGG.cy + (y - EGG.cy) * 0.95,
]);
/** Paillettes de sucre : sur la coquille, hors de la fenetre */
const SPARKS = (() => {
  const r = rng(321);
  const out: { x: number; y: number; s: number; d: number }[] = [];
  while (out.length < 22) {
    const t = r() * Math.PI * 2;
    const k = 0.55 + r() * 0.4;
    const [ex, ey] = eggPt(t);
    const x = EGG.cx + (ex - EGG.cx) * k;
    const y = EGG.cy + (ey - EGG.cy) * k;
    const inWin = ((x - WIN.cx) / (WIN.rx * 1.1)) ** 2 + ((y - WIN.cy) / (WIN.ry * 1.08)) ** 2 < 1;
    if (!inWin) out.push({ x, y, s: 0.6 + r() * 0.9, d: -r() * 4 });
  }
  return out;
})();
/** Paille du nid : brins courbes dores */
const STRAW = (() => {
  const r = rng(77);
  return Array.from({ length: 230 }, () => {
    const x = -10 + r() * 240;
    const y = 270 + r() * 44 - Math.max(0, 30 - Math.abs(x - 110) / 4) * 0.2;
    const len = 14 + r() * 22;
    const a = (r() - 0.5) * 1.2;
    const bend = (r() - 0.5) * 10;
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len;
    return { d: `M${f2(x)} ${f2(y)} Q${f2((x + x2) / 2)} ${f2((y + y2) / 2 + bend)} ${f2(x2)} ${f2(y2)}`, c: Math.floor(r() * 4), w: 1.4 + r() * 1.4 };
  });
})();
/** Petits oeufs en alu dans le nid : x, y, taille, rotation, couleur */
const MINI: [number, number, number, number, "gold" | "blue" | "pink"][] = [
  [20, 276, 1.2, -24, "pink"],
  [200, 272, 1.3, 18, "gold"],
  [178, 290, 1, 60, "blue"],
];
const MINI_D = "M0 -13 C7 -13 10 -4 10 3 C10 9 6 13 0 13 C-6 13 -10 9 -10 3 C-10 -4 -7 -13 0 -13 Z";
const FOIL: Record<"gold" | "blue" | "pink", string[]> = {
  gold: ["#fff6c0", "#f2c33a", "#fff0a0", "#c88a10", "#f6d264", "#8a5a06"],
  blue: ["#e6f4ff", "#4aa0ee", "#bfe2ff", "#1e62b8", "#7ec0f6", "#0e3a78"],
  pink: ["#ffe6f0", "#f0609a", "#ffc4dc", "#b82a66", "#f79cc0", "#6e0e36"],
};
/** Reflets ronds du fond */
const BOKEH: [number, number, number][] = [[18, 40, 14], [204, 64, 18], [12, 190, 12], [208, 200, 10], [40, 12, 8], [190, 16, 9]];

const sparkle = "M0 -3 L0.6 -0.6 L3 0 L0.6 0.6 L0 3 L-0.6 0.6 L-3 0 L-0.6 -0.6 Z";

export function SucreDefs(): ReactElement {
  return (
    <>
      {/* coquille de sucre : blanc rose, ombre lilas sur le bord */}
      <radialGradient id="su-shell" cx="0.38" cy="0.3" r="0.85">
        <Stops s={[[0, "#ffffff"], [0.35, "#fff6f8"], [0.65, "#fbe6ee"], [0.85, "#e8d0e6"], [1, "#b8a0c8"]]} />
      </radialGradient>
      {/* grain du sucre, rendu une fois */}
      <pattern id="su-grain" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.45" fill="#fff" opacity="0.9" />
        <circle cx="4" cy="3.2" r="0.35" fill="#d8c0d8" opacity="0.6" />
        <circle cx="2.4" cy="4.8" r="0.4" fill="#fff" opacity="0.7" />
      </pattern>
      <radialGradient id="su-hole" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0.82, "rgba(60,20,50,0)"], [0.95, "rgba(60,20,50,0.45)"], [1, "rgba(40,10,30,0.75)"]]} />
      </radialGradient>
      <linearGradient id="su-ribbon" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff0a8"], [0.45, "#ffd23a"], [1, "#d89a10"]]} />
      </linearGradient>
      <radialGradient id="su-bokeh" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,255,255,0.15)"], [0.8, "rgba(255,250,240,0.35)"], [0.95, "rgba(255,255,255,0.55)"], [1, "rgba(255,255,255,0)"]]} />
      </radialGradient>
      {[
        ["#f2c33a", "#a8740e"],
        ["#e8b84a", "#8a5a14"],
        ["#ffe08a", "#c8901e"],
        ["#d8a030", "#6a4206"],
      ].map(([a, b], i) => (
        <linearGradient key={i} id={`su-straw-${i}`} x1="0" y1="0" x2="1" y2="1">
          <Stops s={[[0, a], [1, b]]} />
        </linearGradient>
      ))}
      {(Object.keys(FOIL) as (keyof typeof FOIL)[]).map((k) => (
        <linearGradient key={k} id={`su-foil-${k}`} x1="0" y1="0" x2="1" y2="1">
          <Stops s={FOIL[k].map((c, i) => [[0, 0.2, 0.38, 0.55, 0.72, 1][i], c])} />
        </linearGradient>
      ))}
    </>
  );
}

export function Sucre({ card, day }: P) {
  const rank = rankTxt(card.rank);
  const box = { x: WIN.cx - WIN.rx, y: WIN.cy - WIN.ry, w: WIN.rx * 2, h: WIN.ry * 2 };
  return (
    <div className="sk sk-su">
      {/* le perso flou et pastel, partout */}
      <Win x={0} y={0} w={220} h={307} className="su-blur">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="su-bokeh">
        {BOKEH.map(([x, y, r], i) => (
          <circle key={i} className="su-bk" cx={x} cy={y} r={r} fill="url(#su-bokeh)" style={{ "--i": i } as CSSProperties} />
        ))}
      </Layer>

      <div className="su-rock">
        {/* la coquille de sucre */}
        <Layer className="su-egg">
          <path d={EGG_D} fill="#3a1830" opacity="0.25" transform="translate(3 6)" />
          <path d={EGG_D} fill="url(#su-shell)" />
          <path d={EGG_D} fill="url(#su-grain)" opacity="0.7" />
          {PEARLS.map(([x, y], i) => (
            <circle key={i} cx={f2(x)} cy={f2(y)} r="2.2" fill={i % 2 ? "#f7a8c6" : "#ffffff"} stroke="#d88aa8" strokeWidth="0.3" />
          ))}
        </Layer>
        {/* la fenetre : le perso net */}
        <Win x={box.x} y={box.y} w={box.w} h={box.h} className="su-win" style={{ clipPath: "ellipse(50% 50% at 50% 50%)" }}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer className="su-rim">
          <ellipse cx={WIN.cx} cy={WIN.cy} rx={WIN.rx} ry={WIN.ry} fill="url(#su-hole)" />
          <ellipse className="su-glow" cx={WIN.cx} cy={WIN.cy - WIN.ry * 0.55} rx={WIN.rx * 0.8} ry={WIN.ry * 0.3} fill="#fffbe8" />
          {/* cordon de glacage poche autour de la fenetre */}
          {PIPING.map((p, i) => (
            <g key={i} transform={`translate(${f2(p.x)} ${f2(p.y)}) rotate(${f2(p.a)})`}>
              <path d="M-5 0 C-3 -3.4 2 -3 5 0 C2 3 -3 3.4 -5 0 Z" fill="#ffffff" stroke="#e2c6d8" strokeWidth="0.35" />
              <path d="M-3 -0.8 C-1 -2 1.5 -1.6 3 -0.6" fill="none" stroke="#e8d4e2" strokeWidth="0.4" />
            </g>
          ))}
          {/* noeud de ruban en haut */}
          <g transform={`translate(${WIN.cx} ${WIN.cy - WIN.ry - 8})`}>
            <path d="M0 0 C-10 -12 -26 -8 -20 2 C-16 8 -6 4 0 0 Z M0 0 C10 -12 26 -8 20 2 C16 8 6 4 0 0 Z" fill="url(#su-ribbon)" stroke="#a8740e" strokeWidth="0.6" />
            <path d="M-2 2 L-12 22 L-7 20 L-5 26 L2 4 Z M2 2 L12 22 L7 20 L5 26 L-2 4 Z" fill="url(#su-ribbon)" stroke="#a8740e" strokeWidth="0.5" />
            <ellipse rx="5" ry="4.4" fill="#ffd23a" stroke="#a8740e" strokeWidth="0.6" />
          </g>
          {/* paillettes de sucre */}
          {SPARKS.map((s, i) => (
            <path key={i} className="su-spark" d={sparkle} fill="#fff" transform={`translate(${f2(s.x)} ${f2(s.y)}) scale(${f2(s.s)})`} style={{ "--d": `${s.d.toFixed(1)}s` } as CSSProperties} />
          ))}
        </Layer>
        <i className="su-gloss" />
        {/* le rang sur une pastille de glacage */}
        <div className="su-rank">{rank}</div>
        {/* le nom poche en chocolat */}
        <div className="su-name fr-line" style={{ fontSize: fit(card.name, 1.6, 12, 0.95) }}>
          {card.name}
        </div>
      </div>

      {/* le nid de paille et les petits oeufs en alu */}
      <Layer className="su-nest">
        {STRAW.slice(0, 110).map((s, i) => (
          <path key={i} d={s.d} stroke={`url(#su-straw-${s.c})`} strokeWidth={s.w.toFixed(2)} fill="none" strokeLinecap="round" />
        ))}
        {MINI.map(([x, y, s, a, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <path d={MINI_D} fill={`url(#su-foil-${c})`} stroke="#00000033" strokeWidth="0.4" />
            <path d="M-6 -6 L-2 -2 L-5 3 M2 -9 L4 -3 L0 2 L5 7" fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.6" />
          </g>
        ))}
        {STRAW.slice(110).map((s, i) => (
          <path key={i} d={s.d} stroke={`url(#su-straw-${s.c})`} strokeWidth={s.w.toFixed(2)} fill="none" strokeLinecap="round" />
        ))}
      </Layer>
      <div className="su-anime fr-line">
        {card.anime || "—"} · jour {day}
      </div>
    </div>
  );
}
