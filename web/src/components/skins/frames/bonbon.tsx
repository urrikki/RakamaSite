import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Win, fit, rankTxt, rng } from "./kit";
import "./bonbon.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques ». Le 2026-12-14, DA refaite de zero : la pysanka rouge, noire
// et safran (dix versions, toutes a 1 ou 2) laisse la place au chocolat de Paques.
// Consigne de Sigeir : un grand oeuf cache toute la carte, il se casse, et il ne
// reste qu'un morceau qui porte le nom.
// Version 2 (notes 2/1 de la confiserie pastel) : « la carte revelee est vide,
// garde un contour », « l'oeuf a un contour blanc, c'est moche », « arrondis le
// morceau pour qu'on croie vraiment a un morceau d'oeuf », « les couleurs ne font
// pas Paques ». Donc :
//   - palette de Paques : chocolat au lait et noir, or, glacage blanc, fleurs de
//     sucre jaune jonquille et rose ;
//   - un cadre de chocolat a filet d'or et perles de glacage borde toute la carte,
//     avant et apres l'eclosion ; fleurs de sucre aux quatre coins ;
//   - l'oeuf est en chocolat brillant, decore de festons de glacage et de fleurs
//     de sucre, sans contour ;
//   - le morceau qui reste est un eclat de coquille de chocolat : bord du haut
//     casse, bas arrondi comme l'oeuf, epaisseur visible ; le nom y est ecrit au
//     glacage blanc.
// Animation : l'oeuf tremble, se fend en zigzag, les deux moities s'envolent et
// des eclats de chocolat partent ; l'eclat du nom se pose en rebondissant. Ensuite
// un reflet d'or court sur le cadre ; au survol, l'eclat sautille. Au repos
// (grilles, mouvement reduit) : la carte revelee, sans l'oeuf.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f1 = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Interieur du cadre de chocolat */
const IN = "M18 12 H202 Q208 12 208 18 V289 Q208 295 202 295 H18 Q12 295 12 289 V18 Q12 12 18 12 Z";

/** Le grand oeuf, dans le cadre */
const EGG = { x: 16, y: 12, w: 188, h: 284 };
const EGG_D = (() => {
  const p = (x: number, y: number) => `${(EGG.x + (x / 100) * EGG.w).toFixed(1)} ${(EGG.y + (y / 100) * EGG.h).toFixed(1)}`;
  return `M${p(50, 0)} C${p(78, 0)} ${p(100, 38)} ${p(100, 63)} C${p(100, 86)} ${p(78, 100)} ${p(50, 100)} C${p(22, 100)} ${p(0, 86)} ${p(0, 63)} C${p(0, 38)} ${p(22, 0)} ${p(50, 0)} Z`;
})();

/** Ligne de fente en zigzag, a mi-hauteur */
const CRACK: Pt[] = (() => {
  const r = rng(404);
  return Array.from({ length: 13 }, (_, i) => [-4 + i * 19, 150 + (i % 2 ? -9 - r() * 5 : 6 + r() * 5)] as Pt);
})();
const CRACK_D = `M${CRACK.map(f1).join(" L")}`;
const LAST = CRACK[CRACK.length - 1][1].toFixed(1);
const BACK = [...CRACK].reverse().map(f1).join(" L");
const TOP_CLIP = `M-10 -10 H230 V${LAST} L${BACK} V-10 Z`;
const BOT_CLIP = `M-10 320 H230 V${LAST} L${BACK} V320 Z`;

/** Feston de glacage : une vague le long d'une ligne horizontale */
const festoon = (y: number, amp: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 220; x += 16) d += ` Q${x + 8} ${y + amp} ${x + 16} ${y}`;
  return d;
};

/** Fleur de sucre a cinq petales */
function Flower({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.55} rx={r * 0.42} ry={r * 0.55} fill={c} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.32} fill="#f2b81c" />
      <circle r={r * 0.14} cx={-r * 0.08} cy={-r * 0.1} fill="#fff6c8" />
    </g>
  );
}

/** Perles de glacage le long du cadre */
const PEARLS = (() => {
  const p: Pt[] = [];
  for (let x = 28; x <= 192; x += 12) if (Math.abs(x - 110) > 26) p.push([x, 6], [x, 301]);
  for (let y = 28; y <= 280; y += 12) p.push([6, y], [214, y]);
  return p;
})();

/** Eclats de chocolat qui partent quand l'oeuf eclate */
const SHARDS = (() => {
  const r = rng(515);
  return CRACK.slice(1, -1).map((p) => {
    const s = 5 + r() * 5;
    const pts: Pt[] = [
      [-s, -s * 0.6],
      [s * 0.8, -s],
      [s, s * 0.5],
      [-s * 0.4, s],
    ];
    return { x: p[0], y: p[1], d: pts.map(f1).join(" "), dx: (p[0] - 110) * 0.9 + (r() - 0.5) * 30, dy: -40 - r() * 70, r: (r() - 0.5) * 540 };
  });
})();

/** L'eclat du nom : bord du haut casse, bas arrondi comme le cul de l'oeuf */
const TAG = (() => {
  const r = rng(31);
  const top: Pt[] = [];
  const n = 12;
  for (let k = 0; k <= n; k++) top.push([20 + (180 * k) / n, 240 + (k % 2 ? -5 - r() * 3 : 2 + r() * 3) - Math.sin((Math.PI * k) / n) * 4]);
  const [l, rr] = [top[0], top[n]];
  // bas : deux courbes de coquille qui se rejoignent au milieu
  const outline = `M${top.map(f1).join(" L")} L${rr[0]} 262 C${rr[0]} 286 ${(rr[0] - 40).toFixed(1)} 296 110 296 C${(l[0] + 40).toFixed(1)} 296 ${l[0]} 286 ${l[0]} 262 Z`;
  // tranche de la coquille : la meme ligne cassee, epaissie vers le bas
  const lip = `M${top.map(f1).join(" L")} L${top
    .slice()
    .reverse()
    .map(([x, y]) => f1([x, y + 3.4]))
    .join(" L")} Z`;
  return { outline, lip };
})();

export function BonbonDefs(): ReactElement {
  return (
    <>
      <clipPath id="pb-egg-clip">
        <path d={EGG_D} />
      </clipPath>
      <clipPath id="pb-top-clip">
        <path d={TOP_CLIP} />
      </clipPath>
      <clipPath id="pb-bot-clip">
        <path d={BOT_CLIP} />
      </clipPath>
      <clipPath id="pb-tag-clip">
        <path d={TAG.outline} />
      </clipPath>
      {/* Chocolat au lait en volume, lumiere en haut a gauche */}
      <radialGradient id="pb-choc" cx="0.36" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#b5703f" />
        <stop offset="0.35" stopColor="#8a4d26" />
        <stop offset="0.75" stopColor="#5a2e14" />
        <stop offset="1" stopColor="#3a1c0a" />
      </radialGradient>
      <linearGradient id="pb-frame" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7a4220" />
        <stop offset="0.5" stopColor="#4e2610" />
        <stop offset="1" stopColor="#2e1508" />
      </linearGradient>
      <linearGradient id="pb-gold" x1="0" y1="0" x2="220" y2="307" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#fff0b0" />
        <stop offset="0.3" stopColor="#e2b24a" />
        <stop offset="0.55" stopColor="#9a6a18" />
        <stop offset="0.8" stopColor="#f0d27a" />
        <stop offset="1" stopColor="#b8862a" />
      </linearGradient>
      <linearGradient id="pb-shell" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a4d26" />
        <stop offset="0.55" stopColor="#5a2e14" />
        <stop offset="1" stopColor="#2e1408" />
      </linearGradient>
      <linearGradient id="pb-spring" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff4c8" />
        <stop offset="1" stopColor="#cfe9a0" />
      </linearGradient>
      {/* L'oeuf en chocolat sur fond de printemps : il sera coupe en deux moities */}
      <symbol id="pb-cover" viewBox="0 0 220 307">
        <rect width="220" height="307" fill="url(#pb-spring)" />
        <path d={EGG_D} fill="#3a1c0a" opacity="0.25" transform="translate(3 6)" />
        <path d={EGG_D} fill="url(#pb-choc)" />
        <g clipPath="url(#pb-egg-clip)">
          {/* festons de glacage blanc et fleurs de sucre */}
          {[96, 206].map((y) => (
            <g key={y}>
              <path d={festoon(y, 9)} stroke="#fffaf0" strokeWidth="3.4" fill="none" strokeLinecap="round" />
              <path d={festoon(y + 7, -6)} stroke="#fffaf0" strokeWidth="1.6" fill="none" opacity="0.85" />
            </g>
          ))}
          {(
            [
              [56, 124, "#ffd23e"],
              [110, 132, "#ff9ec2"],
              [164, 124, "#ffd23e"],
              [82, 180, "#ff9ec2"],
              [138, 180, "#ffd23e"],
            ] as const
          ).map(([x, y, c]) => (
            <Flower key={`${x}-${y}`} x={x} y={y} r={9} c={c} />
          ))}
          {/* reflets du chocolat brillant et ombre du bord */}
          <ellipse cx="70" cy="70" rx="18" ry="40" fill="#fff" opacity="0.3" transform="rotate(24 70 70)" />
          <ellipse cx="62" cy="58" rx="6" ry="14" fill="#fff" opacity="0.5" transform="rotate(24 62 58)" />
          <path d={EGG_D} fill="none" stroke="#2a1206" strokeWidth="6" opacity="0.35" />
        </g>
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
      {/* Lumiere chaude de printemps sur les bords, jamais sur le visage */}
      <i className="pb-haze" />
      {/* L'oeuf : deux moities qui s'envolent, la fente */}
      <div className="pb-egg">
        <Layer className="pb-whole">
          <use href="#pb-cover" />
        </Layer>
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
          <path d={CRACK_D} pathLength={1} fill="none" stroke="#1e0c04" strokeWidth="2" strokeLinejoin="round" />
        </Layer>
      </div>
      {/* Cadre de chocolat, filet d'or, perles de glacage, fleurs de sucre aux coins */}
      <Layer className="pb-frame">
        <path d={`${FULL} ${IN}`} fillRule="evenodd" fill="url(#pb-frame)" />
        <path d={IN} fill="none" stroke="#1e0c04" strokeWidth="3" opacity="0.5" />
        <path d={IN} fill="none" stroke="url(#pb-gold)" strokeWidth="1.6" />
        {PEARLS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.5" fill="#fffaf0" opacity="0.92" />
        ))}
        <path className="pb-glint" d={IN} pathLength={100} fill="none" stroke="#fff6c8" strokeWidth="2" />
        {(
          [
            [13, 13, "#ffd23e"],
            [207, 13, "#ff9ec2"],
            [13, 294, "#ff9ec2"],
            [207, 294, "#ffd23e"],
          ] as const
        ).map(([x, y, c]) => (
          <Flower key={`${x}-${y}`} x={x} y={y} r={9} c={c} />
        ))}
        {/* noeud de ruban de satin jaune au milieu du haut, comme sur un oeuf offert */}
        <g className="pb-bow" transform="translate(110 9)">
          <path d="M-4 2 L-16 22 L-10 20 L-8 26 L0 6 Z" fill="#e8a91c" />
          <path d="M4 2 L16 22 L10 20 L8 26 L0 6 Z" fill="#d1940e" />
          <path d="M-2 0 C-14 -12 -30 -8 -26 2 C-22 10 -8 6 -2 2 Z" fill="#ffd23e" />
          <path d="M2 0 C14 -12 30 -8 26 2 C22 10 8 6 2 2 Z" fill="#f2be2a" />
          <path d="M-22 0 C-18 -5 -10 -4 -5 0" fill="none" stroke="#fff4b0" strokeWidth="1.2" opacity="0.8" />
          <path d="M22 0 C18 -5 10 -4 5 0" fill="none" stroke="#a87408" strokeWidth="1" opacity="0.6" />
          <ellipse cx="0" cy="1" rx="5" ry="4.4" fill="#ffcc2e" stroke="#c48a0a" strokeWidth="0.8" />
          <ellipse cx="-1.4" cy="-0.4" rx="1.8" ry="1.2" fill="#fff4b0" opacity="0.9" />
        </g>
      </Layer>
      <Layer className="pb-shards">
        {SHARDS.map((s, i) => (
          <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
            <polygon
              className="pb-shard"
              style={{ "--dx": `${s.dx.toFixed(0)}px`, "--dy": `${s.dy.toFixed(0)}px`, "--r": `${s.r.toFixed(0)}deg` } as CSSProperties}
              points={s.d}
              fill={i % 2 ? "#5a2e14" : "#8a4d26"}
              stroke="#b5703f"
              strokeWidth="0.8"
            />
          </g>
        ))}
      </Layer>
      <div className="pb-tagbox">
        <Layer className="pb-tag">
          <path d={TAG.outline} fill="#1e0c04" opacity="0.4" transform="translate(2 4)" />
          <path d={TAG.outline} fill="url(#pb-shell)" />
          {/* tranche de la coquille, plus claire, et reflet du chocolat */}
          <path d={TAG.lip} fill="#c58a52" />
          <path d="M34 284 Q110 298 186 284" fill="none" stroke="#c58a52" strokeWidth="1.4" opacity="0.5" />
          <g clipPath="url(#pb-tag-clip)">
            <rect className="pb-sheen" x="-40" y="230" width="22" height="80" fill="#fff" opacity="0.22" transform="skewX(-20)" />
          </g>
          <Flower x={192} y={252} r={7} c="#ffd23e" />
          <Flower x={28} y={254} r={6} c="#ff9ec2" />
        </Layer>
        <div className="pb-name fr-line" style={{ fontSize: fit(card.name, 1.6, 14) }}>
          {card.name}
        </div>
        <div className="pb-meta fr-line">
          {card.anime || "—"} · {rankTxt(card.rank)} · jour {day}
        </div>
      </div>
    </div>
  );
}
