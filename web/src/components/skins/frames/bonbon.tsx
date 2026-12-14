import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt, rng } from "./kit";
import "./bonbon.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques », DA refaite de zero le 2026-12-14 : la confiserie de Paques.
// Toutes les versions d'avant (frise de pysanka rouge, noire et safran) ont eu 1 ;
// Urrikki : « change completement la DA ». Consigne de Sigeir : un grand oeuf
// cache toute la carte, il se casse, et il ne reste qu'un morceau qui porte le nom.
// La DA : un oeuf de confiserie laque, rayures pastel menthe, peche, lilas et citron,
// pois blancs, gros reflet brillant ; des vermicelles de sucre en guise de
// confettis ; le nom en lettres de bonbon (Shrikhand) couleur chocolat.
// Animation : a l'apparition, l'oeuf tremble, se fend en zigzag, les deux moities
// s'envolent et des eclats rayes partent dans tous les sens ; l'image apparait en
// entier. Il reste l'eclat du bas, raye comme l'oeuf, qui rebondit et porte le nom.
// Ensuite des vermicelles tombent doucement ; au survol, l'eclat sautille et une
// gerbe de vermicelles part. Au repos (grilles, mouvement reduit) : l'image en
// entier et l'eclat du nom, sans l'oeuf.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f1 = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Le grand oeuf, qui couvre la carte */
const EGG = { x: 6, y: 4, w: 208, h: 300 };
const eggPt = (x: number, y: number): Pt => [EGG.x + (x / 100) * EGG.w, EGG.y + (y / 100) * EGG.h];
const EGG_D = (() => {
  const p = (x: number, y: number) => eggPt(x, y).map((v) => v.toFixed(1)).join(" ");
  return `M${p(50, 0)} C${p(78, 0)} ${p(100, 38)} ${p(100, 63)} C${p(100, 86)} ${p(78, 100)} ${p(50, 100)} C${p(22, 100)} ${p(0, 86)} ${p(0, 63)} C${p(0, 38)} ${p(22, 0)} ${p(50, 0)} Z`;
})();

/** Ligne de fente en zigzag, a mi-hauteur */
const CRACK: Pt[] = (() => {
  const r = rng(404);
  return Array.from({ length: 13 }, (_, i) => [-4 + i * 19, 150 + (i % 2 ? -9 - r() * 5 : 6 + r() * 5)] as Pt);
})();
const CRACK_D = `M${CRACK.map(f1).join(" L")}`;
const TOP_CLIP = `M-10 -10 H230 V${CRACK[CRACK.length - 1][1].toFixed(1)} L${[...CRACK].reverse().map(f1).join(" L")} V-10 Z`;
const BOT_CLIP = `M-10 320 H230 V${CRACK[CRACK.length - 1][1].toFixed(1)} L${[...CRACK].reverse().map(f1).join(" L")} V320 Z`;

/** Bandes pastel de l'oeuf, de haut en bas : [y debut, y fin, couleur] */
const BANDS: [number, number, string][] = [
  [0, 52, "#ffa8c8"],
  [52, 78, "#86e3c3"],
  [78, 100, "#ffc47e"],
  [100, 148, "#ffa8c8"],
  [148, 176, "#b9a2ff"],
  [176, 204, "#ffe45e"],
  [204, 307, "#86e3c3"],
];

/** Pois blancs sur l'oeuf */
const DOTS = (() => {
  const r = rng(77);
  const d: [number, number, number][] = [];
  for (let y = 14; y < 300; y += 22) for (let x = 14 + ((y / 22) % 2) * 11; x < 210; x += 22) d.push([x + (r() - 0.5) * 4, y + (r() - 0.5) * 4, 2 + r() * 1.6]);
  return d;
})();

/** Vermicelles de sucre (petits batonnets arrondis) */
const SPRINKLE_COLORS = ["#ff7eb0", "#6fd8b0", "#ffb35c", "#a98cff", "#ffe066", "#7fc8ff"];
const SPRINKLES = (() => {
  const r = rng(909);
  return Array.from({ length: 26 }, (_, i) => ({
    // sur les bords seulement, jamais devant le visage
    x: r() < 0.5 ? 2 + r() * 20 : 78 + r() * 20,
    c: SPRINKLE_COLORS[i % SPRINKLE_COLORS.length],
    a: Math.floor(r() * 180),
    t: 7 + r() * 6,
    d: -r() * 13,
  }));
})();

/** Eclats rayes qui partent quand l'oeuf eclate */
const SHARDS = (() => {
  const r = rng(515);
  return CRACK.slice(1, -1).map((p, i) => {
    const s = 5 + r() * 5;
    const pts: Pt[] = [
      [-s, -s * 0.6],
      [s * 0.8, -s],
      [s, s * 0.5],
      [-s * 0.4, s],
    ];
    return {
      x: p[0],
      y: p[1],
      d: pts.map(f1).join(" "),
      dx: (p[0] - 110) * 0.9 + (r() - 0.5) * 30,
      dy: -40 - r() * 70,
      r: (r() - 0.5) * 540,
      c: ["#ffa8c8", "#86e3c3", "#b9a2ff", "#ffe45e", "#ffc47e"][i % 5],
    };
  });
})();

/** L'eclat du nom : bord du haut casse en zigzag, bas arrondi comme le cul de l'oeuf */
const TAG = (() => {
  const r = rng(31);
  const top: Pt[] = [];
  const n = 12;
  for (let k = 0; k <= n; k++) top.push([18 + (184 * k) / n, 232 + (k % 2 ? -5 - r() * 3 : 2 + r() * 3)]);
  const [l, rr] = [top[0], top[n]];
  return `M${top.map(f1).join(" L")} L${rr[0]} 282 Q${rr[0]} 297 ${(rr[0] - 16).toFixed(1)} 297 H${(l[0] + 16).toFixed(1)} Q${l[0]} 297 ${l[0]} 282 Z`;
})();

export function BonbonDefs(): ReactElement {
  return (
    <>
      <clipPath id="pb-egg-clip">
        <path d={EGG_D} />
      </clipPath>
      <clipPath id="pb-tag-clip">
        <path d={TAG} />
      </clipPath>
      <clipPath id="pb-top-clip">
        <path d={TOP_CLIP} />
      </clipPath>
      <clipPath id="pb-bot-clip">
        <path d={BOT_CLIP} />
      </clipPath>
      <radialGradient id="pb-gloss" cx="0.34" cy="0.24" r="0.7">
        <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
        <stop offset="0.25" stopColor="#fff" stopOpacity="0.2" />
        <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#6a3a7a" stopOpacity="0.28" />
      </radialGradient>
      <linearGradient id="pb-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd9ea" />
        <stop offset="1" stopColor="#c9ecff" />
      </linearGradient>
      {/* Rayures de l'eclat du nom : les memes que l'oeuf, en petit */}
      <pattern id="pb-stripes" width="220" height="40" patternUnits="userSpaceOnUse" y="232">
        <rect width="220" height="40" fill="#ffa8c8" />
        <rect y="12" width="220" height="9" fill="#b9a2ff" />
        <rect y="21" width="220" height="7" fill="#ffe45e" />
        <rect y="28" width="220" height="12" fill="#86e3c3" />
      </pattern>
      {/* L'oeuf entier, fond de ciel pastel autour : il sera coupe en deux moities */}
      <symbol id="pb-cover" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#pb-sky)" />
        <path d={EGG_D} fill="#000" opacity="0.14" transform="translate(3 5)" />
        <g clipPath="url(#pb-egg-clip)">
          {BANDS.map(([a, b, c]) => (
            <rect key={a} x="0" y={a} width="220" height={b - a} fill={c} />
          ))}
          {/* liseres sucre entre les bandes */}
          {BANDS.slice(1).map(([a]) => (
            <path key={a} d={`M0 ${a} Q55 ${a - 4} 110 ${a} T220 ${a}`} stroke="#fff" strokeWidth="2.4" fill="none" opacity="0.9" />
          ))}
          {DOTS.map(([x, y, s], i) => (
            <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={s.toFixed(1)} fill="#fff" opacity="0.85" />
          ))}
          <path d={EGG_D} fill="url(#pb-gloss)" />
          <ellipse cx="66" cy="62" rx="20" ry="34" fill="#fff" opacity="0.55" transform="rotate(28 66 62)" />
        </g>
        <path d={EGG_D} fill="none" stroke="#8a4a6a" strokeWidth="2.4" opacity="0.55" />
        <path d={EGG_D} fill="none" stroke="#fff" strokeWidth="1" opacity="0.9" />
      </symbol>
    </>
  );
}

export function Bonbon({ card, day }: P) {
  return (
    <div className="sk sk-pb">
      <Win x={0} y={0} w={220} h={307} className="pb-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Lumiere de printemps : un voile pastel tres leger sur les bords, jamais sur le visage */}
      <i className="pb-haze" />
      <Layer className="pb-sprinkles">
        {SPRINKLES.map((s, i) => (
          <g key={i} transform={`translate(${((s.x / 100) * 220).toFixed(1)} 0)`}>
            <rect
              className="pb-sprinkle"
              style={{ "--t": `${s.t.toFixed(1)}s`, "--d": `${s.d.toFixed(1)}s`, "--a": `${s.a}deg` } as CSSProperties}
              x="-4"
              y="-1.4"
              width="8"
              height="2.8"
              rx="1.4"
              fill={s.c}
            />
          </g>
        ))}
      </Layer>
      {/* L'oeuf : deux moities qui s'envolent, des eclats, la fente */}
      <div className="pb-egg">
        <Layer className="pb-half pb-top">
          <g clipPath="url(#pb-top-clip)">
            <use href="#pb-cover" />
          </g>
        </Layer>
        <Layer className="pb-half pb-bot">
          <g clipPath="url(#pb-bot-clip)">
            <use href="#pb-cover" />
          </g>
        </Layer>
        <Layer className="pb-crack">
          <path d={CRACK_D} pathLength={1} fill="none" stroke="#7a3a52" strokeWidth="1.6" strokeLinejoin="round" />
        </Layer>
      </div>
      <Layer className="pb-shards">
        {SHARDS.map((s, i) => (
          <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
            <polygon
              className="pb-shard"
              style={{ "--dx": `${s.dx.toFixed(0)}px`, "--dy": `${s.dy.toFixed(0)}px`, "--r": `${s.r.toFixed(0)}deg` } as CSSProperties}
              points={s.d}
              fill={s.c}
              stroke="#fff"
              strokeWidth="1"
            />
          </g>
        ))}
      </Layer>
      <div className="pb-tagbox">
        <Layer className="pb-tag">
          <path d={TAG} fill="#000" opacity="0.22" transform="translate(2 4)" />
          <path d={TAG} fill="url(#pb-stripes)" />
          {[30, 62, 94, 126, 158, 190].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 288 : 276} r="2.2" fill="#fff" opacity="0.85" />
          ))}
          <path d={TAG} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="46" cy="244" rx="16" ry="3" fill="#fff" opacity="0.6" />
          {/* reflet de sucre glace qui passe sur l'eclat */}
          <g clipPath="url(#pb-tag-clip)">
            <rect className="pb-sheen" x="-40" y="220" width="26" height="90" fill="#fff" opacity="0.5" transform="skewX(-20)" />
          </g>
        </Layer>
        <div className="pb-name fr-line" style={{ fontSize: fit(card.name, 1.55, 14) }}>
          {card.name}
        </div>
        <div className="pb-meta fr-line">
          {card.anime || "—"} · {rankTxt(card.rank)} · jour {day}
        </div>
      </div>
    </div>
  );
}
