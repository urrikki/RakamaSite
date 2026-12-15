import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Win, fit, rankTxt, rng } from "../kit";
import "./bonbon-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques ». Version 4 (2026-12-14), faite avec la demarche d'Urrikki :
// planche de tendance, puis construction, puis animations.
//
// Planche de tendance de Paques : chocolat au lait et noir ; oeufs en chocolat,
// oeufs peints, oeufs en papier dore ; decorations des oeufs (glacage, fleurs de
// sucre, rubans) ; lapin (oreilles qui depassent de l'herbe) ; herbe de printemps
// (les oeufs sont caches dehors) ; cloches volantes qui reviennent de Rome ;
// poussins ; jonquilles et paquerettes ; panier ; papier d'alu colore ; noeud de
// satin ; matin de printemps, lumiere doree ; lettres rondes et gourmandes.
//
// Construction : le perso est la surprise cachee dans un grand oeuf en chocolat.
//   - Bordure : cadre de chocolat a filet d'or et perles de glacage, noeud de
//     ruban en haut, fleurs de sucre aux coins (Sigeir : « garde un contour »).
//   - En bas, dans l'herbe : la moitie basse de l'oeuf, petite et bien ronde, on
//     voit l'interieur creux et l'epaisseur de la coquille ; le nom y est ecrit au
//     glacage. Deux petits oeufs en papier dore et rose dans l'herbe. Tout reste
//     sous le menton (v3 : morceau trop gros, cachait le visage, pas un oeuf).
//   - Anime, rang et jour en lettres d'or sur le bas du cadre.
//   - Typo : Shrikhand (ronde, gourmande) au glacage ; Sora pour le reste.
// Animations :
//   - entree : l'oeuf tremble, se fend en zigzag avec des fissures, le haut saute
//     en tournant, le bas tombe, des eclats et des paillettes d'or partent ;
//   - boucle de Paques : l'herbe ondule, les oreilles du lapin sortent de l'herbe
//     et fremissent, une cloche volante traverse le haut et laisse tomber un oeuf ;
//   - survol : le lapin sort, la moitie d'oeuf sautille.
// Au repos (grilles, mouvement reduit) : la carte revelee, sans l'oeuf.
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

/** Ligne de fente en zigzag, a mi-hauteur, et petites fissures qui en partent */
const CRACK: Pt[] = (() => {
  const r = rng(404);
  return Array.from({ length: 13 }, (_, i) => [-4 + i * 19, 150 + (i % 2 ? -9 - r() * 5 : 6 + r() * 5)] as Pt);
})();
const CRACK_D = `M${CRACK.map(f1).join(" L")}`;
const BRANCHES = [2, 5, 8, 10].map((i, k) => {
  const [x, y] = CRACK[i];
  const up = k % 2 ? -1 : 1;
  return `M${f1([x, y])} L${f1([x + 6, y - 12 * up])} L${f1([x + 2, y - 22 * up])}`;
});
const LAST = CRACK[CRACK.length - 1][1].toFixed(1);
const BACK = [...CRACK].reverse().map(f1).join(" L");
const TOP_CLIP = `M-10 -10 H230 V${LAST} L${BACK} V-10 Z`;
const BOT_CLIP = `M-10 320 H230 V${LAST} L${BACK} V320 Z`;

/** Feston de glacage : une vague le long d'une ligne horizontale */
const festoon = (y: number, amp: number, x0 = 0, x1 = 220, step = 16) => {
  let d = `M${x0} ${y}`;
  for (let x = x0; x < x1; x += step) d += ` Q${x + step / 2} ${y + amp} ${x + step} ${y}`;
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

/** Perles de glacage le long du cadre (libres sous le noeud et sous le texte du bas) */
const PEARLS = (() => {
  const p: Pt[] = [];
  for (let x = 28; x <= 192; x += 12) if (Math.abs(x - 110) > 26) p.push([x, 6]);
  for (let y = 28; y <= 280; y += 12) p.push([6, y], [214, y]);
  return p;
})();

/** Eclats de chocolat et paillettes d'or qui partent quand l'oeuf eclate */
const SHARDS = (() => {
  const r = rng(515);
  return CRACK.slice(1, -1).flatMap((p, i) => {
    const s = 5 + r() * 5;
    const pts: Pt[] = [
      [-s, -s * 0.6],
      [s * 0.8, -s],
      [s, s * 0.5],
      [-s * 0.4, s],
    ];
    const shard = { x: p[0], y: p[1], d: pts.map(f1).join(" "), dx: (p[0] - 110) * 0.9 + (r() - 0.5) * 30, dy: -40 - r() * 70, r: (r() - 0.5) * 540, gold: false };
    const spark = { x: p[0], y: p[1] - 4, d: "0,-3 1,-1 3,0 1,1 0,3 -1,1 -3,0 -1,-1", dx: (r() - 0.5) * 120, dy: -60 - r() * 60, r: 180, gold: true };
    return i % 2 ? [shard, spark] : [shard];
  });
})();

/** La moitie basse de l'oeuf : bord casse, creux visible, fond bien rond */
const BOWL = (() => {
  const r = rng(31);
  const [x0, x1, rim] = [46, 174, 254];
  const n = 14;
  // bord avant, en zigzag, un peu plus bas au milieu (on voit le creux par-dessus)
  const front: Pt[] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    front.push([x0 + (x1 - x0) * t, rim + Math.sin(Math.PI * t) * 5 + (k % 2 ? -3 - r() * 2 : 1 + r() * 2)]);
  }
  // paroi du fond, vue de l'interieur : plus haute, en zigzag aussi
  const back: Pt[] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    back.push([x0 + (x1 - x0) * t, rim - Math.sin(Math.PI * t) * 15 + (k % 2 ? -3 - r() * 3 : 1 + r() * 2)]);
  }
  const body = `M${front.map(f1).join(" L")} C${x1 + 2} ${rim + 30} ${x1 - 30} 291 110 291 C${x0 + 30} 291 ${x0 - 2} ${rim + 30} ${x0} ${front[0][1].toFixed(1)} Z`;
  const hollow = `M${back.map(f1).join(" L")} L${[...front].reverse().map(f1).join(" L")} Z`;
  const backLip = `M${back.map(f1).join(" L")}`;
  const frontLip = `M${front.map(f1).join(" L")}`;
  return { body, hollow, backLip, frontLip };
})();

/** Brins d'herbe du bas, en trois touffes qui ondulent chacune a son rythme */
const GRASS = (() => {
  const r = rng(808);
  const greens = ["#6fbf3a", "#4f9e2a", "#9fd655", "#5fb032"];
  const tufts: string[][][] = [[], [], []];
  for (let x = 12; x <= 208; x += 3.2) {
    const side = x < 50 || x > 170;
    const h = side ? 14 + r() * 22 : 5 + r() * 7;
    const lean = (r() - 0.5) * 10;
    const d = `M${(x - 2.2).toFixed(1)} 296 Q${(x + lean / 2).toFixed(1)} ${(296 - h / 2).toFixed(1)} ${(x + lean).toFixed(1)} ${(296 - h).toFixed(1)} Q${(x + 1).toFixed(1)} ${(296 - h / 2).toFixed(1)} ${(x + 2.2).toFixed(1)} 296 Z`;
    tufts[x < 74 ? 0 : x < 146 ? 1 : 2].push([d, greens[Math.floor(r() * greens.length)]]);
  }
  return tufts;
})();

/** Petit oeuf cache dans l'herbe */
function SmallEgg({ x, y, a, b, band, rot }: { x: number; y: number; a: string; b: string; band: string; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx="0" cy="0" rx="7" ry="9.4" fill={a} />
      <path d="M-6.6 -1 Q0 2 6.6 -1 L6.8 2.4 Q0 5.4 -6.8 2.4 Z" fill={band} />
      <ellipse cx="0" cy="0" rx="7" ry="9.4" fill="none" stroke={b} strokeWidth="0.8" />
      <ellipse cx="-2.4" cy="-4" rx="1.6" ry="3" fill="#fff" opacity="0.65" />
    </g>
  );
}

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
      <clipPath id="pb-bowl-clip">
        <path d={BOWL.body} />
      </clipPath>
      {/* Chocolat au lait en volume, lumiere en haut a gauche */}
      <radialGradient id="pb-choc" cx="0.36" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#b5703f" />
        <stop offset="0.35" stopColor="#8a4d26" />
        <stop offset="0.75" stopColor="#5a2e14" />
        <stop offset="1" stopColor="#3a1c0a" />
      </radialGradient>
      <radialGradient id="pb-bowl" cx="0.32" cy="0.15" r="0.95">
        <stop offset="0" stopColor="#b97644" />
        <stop offset="0.4" stopColor="#8a4d26" />
        <stop offset="0.8" stopColor="#552a12" />
        <stop offset="1" stopColor="#3a1c0a" />
      </radialGradient>
      <linearGradient id="pb-inside" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a1206" />
        <stop offset="1" stopColor="#4a2410" />
      </linearGradient>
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
      <linearGradient id="pb-bell" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a87408" />
        <stop offset="0.3" stopColor="#ffe48a" />
        <stop offset="0.6" stopColor="#e2b24a" />
        <stop offset="1" stopColor="#8a5c06" />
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
      <i className="pb-haze" />
      {/* Le lapin, derriere l'herbe : seules ses oreilles sortent */}
      <Layer className="pb-bunny-l">
        <g className="pb-bunny">
          <g className="pb-ear pb-ear-a">
            <path d="M180 300 C172 270 172 246 180 238 C188 246 189 270 186 300 Z" fill="#fbf6ee" />
            <path d="M181 296 C176 272 176 252 180.5 245 C185 252 185 272 184 296 Z" fill="#ffb3c8" />
          </g>
          <g className="pb-ear pb-ear-b">
            <path d="M190 300 C192 272 198 250 206 246 C210 256 202 276 196 300 Z" fill="#f2ebe0" />
            <path d="M191.5 296 C193.5 274 198.5 256 204 252 C206 260 200 278 194.5 296 Z" fill="#ffa6bf" />
          </g>
        </g>
      </Layer>
      {/* Herbe de printemps et petits oeufs caches */}
      <Layer className="pb-grass">
        <SmallEgg x={30} y={284} a="#f4c430" b="#a87408" band="#fff3a8" rot={-14} />
        <SmallEgg x={192} y={286} a="#ff8fb6" b="#c2457a" band="#fff" rot={12} />
        {GRASS.map((tuft, i) => (
          <g key={i} className={`pb-tuft pb-tuft-${i}`}>
            {tuft.map(([d, c], j) => (
              <path key={j} d={d} fill={c} />
            ))}
          </g>
        ))}
        <Flower x={58} y={288} r={5} c="#fffaf0" />
        <Flower x={164} y={290} r={5} c="#ffd23e" />
      </Layer>
      {/* L'oeuf : entier, puis deux moities qui s'envolent, la fente, les fissures */}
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
          {BRANCHES.map((d) => (
            <path key={d} d={d} pathLength={1} fill="none" stroke="#1e0c04" strokeWidth="1.2" strokeLinejoin="round" />
          ))}
        </Layer>
      </div>
      <Layer className="pb-shards">
        {SHARDS.map((s, i) => (
          <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
            <polygon
              className="pb-shard"
              style={{ "--dx": `${s.dx.toFixed(0)}px`, "--dy": `${s.dy.toFixed(0)}px`, "--r": `${s.r.toFixed(0)}deg` } as CSSProperties}
              points={s.d}
              fill={s.gold ? "#ffe48a" : i % 3 ? "#5a2e14" : "#8a4d26"}
              stroke={s.gold ? "none" : "#b5703f"}
              strokeWidth="0.8"
            />
          </g>
        ))}
      </Layer>
      {/* La moitie d'oeuf qui reste, posee dans l'herbe, et le nom au glacage */}
      <div className="pb-bowlbox">
        <Layer className="pb-bowl">
          <ellipse cx="110" cy="293" rx="60" ry="4" fill="#1e0c04" opacity="0.35" />
          <path d={BOWL.hollow} fill="url(#pb-inside)" />
          <path d={BOWL.backLip} fill="none" stroke="#c58a52" strokeWidth="2.2" strokeLinejoin="round" />
          <path d={BOWL.body} fill="url(#pb-bowl)" />
          <g clipPath="url(#pb-bowl-clip)">
            <path d={festoon(286, 4, 40, 180, 10)} stroke="#fffaf0" strokeWidth="1.6" fill="none" />
            <ellipse cx="72" cy="268" rx="5" ry="12" fill="#fff" opacity="0.22" transform="rotate(-30 72 268)" />
            <rect className="pb-sheen" x="-40" y="240" width="18" height="60" fill="#fff" opacity="0.2" transform="skewX(-20)" />
          </g>
          <path d={BOWL.frontLip} fill="none" stroke="#d9a06a" strokeWidth="2.2" strokeLinejoin="round" />
          <Flower x={160} y={262} r={5.5} c="#ffd23e" />
          <Flower x={60} y={264} r={4.5} c="#ff9ec2" />
        </Layer>
        <div className="pb-name fr-line" style={{ fontSize: fit(card.name, 1.4, 12, 0.85) }}>
          {card.name}
        </div>
      </div>
      {/* Cadre de chocolat, filet d'or, perles de glacage, fleurs de sucre, noeud */}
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
        <g transform="translate(110 9)">
          <path d="M-4 2 L-16 22 L-10 20 L-8 26 L0 6 Z" fill="#e8a91c" />
          <path d="M4 2 L16 22 L10 20 L8 26 L0 6 Z" fill="#d1940e" />
          <path d="M-2 0 C-14 -12 -30 -8 -26 2 C-22 10 -8 6 -2 2 Z" fill="#ffd23e" />
          <path d="M2 0 C14 -12 30 -8 26 2 C22 10 8 6 2 2 Z" fill="#f2be2a" />
          <path d="M-22 0 C-18 -5 -10 -4 -5 0" fill="none" stroke="#fff4b0" strokeWidth="1.2" opacity="0.8" />
          <ellipse cx="0" cy="1" rx="5" ry="4.4" fill="#ffcc2e" stroke="#c48a0a" strokeWidth="0.8" />
          <ellipse cx="-1.4" cy="-0.4" rx="1.8" ry="1.2" fill="#fff4b0" opacity="0.9" />
        </g>
      </Layer>
      <div className="pb-meta fr-line">
        {card.anime || "—"} · {rankTxt(card.rank)} · jour {day}
      </div>
      {/* La cloche volante qui revient de Rome et laisse tomber un oeuf */}
      <Layer className="pb-sky">
        <g className="pb-flight">
          <g className="pb-bellbox">
            <path className="pb-wing pb-wing-l" d="M-7 -6 C-18 -16 -26 -10 -24 -4 C-20 -6 -14 -4 -8 -2 Z" fill="#fffaf0" />
            <path className="pb-wing pb-wing-r" d="M7 -6 C18 -16 26 -10 24 -4 C20 -6 14 -4 8 -2 Z" fill="#f4eee2" />
            <path d="M0 -12 C-7 -12 -8 -4 -8 2 C-8 6 -11 8 -12 10 H12 C11 8 8 6 8 2 C8 -4 7 -12 0 -12 Z" fill="url(#pb-bell)" />
            <rect x="-12" y="9" width="24" height="2.4" rx="1.2" fill="#a87408" />
            <circle cx="0" cy="13.4" r="2.4" fill="#8a5c06" />
            <path d="M-3 -12 C-5 -17 5 -17 3 -12" fill="none" stroke="#e8505b" strokeWidth="1.6" />
            <path d="M-4 -3 C-4 -8 -2 -10 0 -10" fill="none" stroke="#fff4b0" strokeWidth="1.2" opacity="0.8" />
          </g>
        </g>
        <g className="pb-drop">
          <SmallEgg x={0} y={0} a="#9fd8ff" b="#3a86c2" band="#fff" rot={0} />
        </g>
      </Layer>
    </div>
  );
}
