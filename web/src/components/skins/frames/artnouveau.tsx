import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt } from "./kit";
import "./artnouveau.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Art nouveau » (id tarot) : une affiche 1900 facon Mucha.
// Version 1 amelioree le 2026-12-10 (« passable, un petit effet, mais les
// elements ne vont pas ensemble ») : on garde la fenetre en arc, le halo,
// la mosaique et les rayons, et on relie tout le reste.
// Composition, en anneaux autour de la tete :
//   - le nimbe de Mucha : disque dore derriere l'arc, rang de perles contre
//     le filet de la fenetre, bande de mosaique a deux rangs de tesselles
//     (joints d'or), anneau d'or ; au sommet, le medaillon du rang ;
//   - de chaque bout du cartouche part une tige d'or en coup de fouet,
//     doublee d'une tige verte qui s'y enroule ; elle monte le long du
//     nimbe, porte des feuilles et un bouton, et s'ouvre en lys au-dessus ;
//   - le cartouche : panneau vert aux bouts galbes pour le nom, bande de
//     papier pour l'anime, fleurons de mosaique aux bouts ; coins du cadre
//     en rosaces, comme sur les affiches.
// Animation : les rayons tournent derriere le decor ; l'or accroche la
// lumiere avec la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = "M28 230 V122 A82 82 0 0 1 192 122 V230 Z";

const C = { x: 110, y: 122 };
const f2 = (n: number) => n.toFixed(2);

/** Tesselles du nimbe : deux rangs decales, une couleur par chemin (4 chemins en tout) */
const TILE_COLORS = ["#c99a3a", "#4f8a7e", "#e8c88a", "#9a5a3a", "#7aa08a"];
const TILES: string[] = (() => {
  const out = TILE_COLORS.map(() => "");
  for (const [row, r, n] of [[0, 88.6, 104], [1, 93.6, 110]] as const) {
    for (let i = 0; i < n; i++) {
      const a = ((i + row * 0.5) / n) * Math.PI * 2;
      const tx = -Math.sin(a), ty = Math.cos(a);
      const nx = Math.cos(a), ny = Math.sin(a);
      const cx = C.x + r * nx, cy = C.y + r * ny;
      const hw = 2.35, hh = 2.15;
      const pts = [[hw, hh], [-hw, hh], [-hw, -hh], [hw, -hh]].map(([u, v]) => `${f2(cx + tx * u + nx * v)} ${f2(cy + ty * u + ny * v)}`);
      out[(i * 7 + row * 3 + (i % 3)) % TILE_COLORS.length] += `M${pts.join(" L")} Z `;
    }
  }
  return out;
})();
/** Rang de perles contre le filet de l'arc */
const BEADS = Array.from({ length: 43 }, (_, i) => {
  const a = Math.PI + (i / 42) * Math.PI;
  const x = C.x + 85 * Math.cos(a), y = C.y + 85 * Math.sin(a);
  return `M${f2(x + 1)} ${f2(y)} A1 1 0 1 0 ${f2(x - 1)} ${f2(y)} A1 1 0 1 0 ${f2(x + 1)} ${f2(y)} Z`;
}).join(" ");

/** Point d'une cubique et feuille en lame le long d'une cubique */
type Pt = readonly [number, number];
function cub(p: readonly Pt[], t: number): [number, number] {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
}
function blade(p: readonly Pt[], w: number): string {
  const N = 20;
  const l: string[] = [];
  const r: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = cub(p, t);
    const [x2, y2] = cub(p, Math.min(1, t + 0.01));
    const [x1, y1] = cub(p, Math.max(0, t - 0.01));
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    const hw = (w / 2) * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.04)) ** 0.8;
    l.push(`${f2(x + nx * hw)} ${f2(y + ny * hw)}`);
    r.push(`${f2(x - nx * hw)} ${f2(y - ny * hw)}`);
  }
  return `M${l.join(" L")} L${r.reverse().join(" L")} Z`;
}

/** Tige d'or en coup de fouet (cote gauche) : du cartouche jusqu'au lys */
const VINE = "M24 262 C6 242 22 214 14 190 C7 168 20 144 13 118 C7 94 16 70 32 56";
/** Tige verte qui s'enroule autour, et finit en bouton */
const SAGE = "M30 262 C40 246 12 232 21 208 C27 192 13 180 20 164";
const LEAVES: { p: Pt[]; w: number }[] = [
  { p: [[14, 192], [6, 182], [3, 168], [8, 156]], w: 5.5 },
  { p: [[16, 150], [24, 140], [27, 126], [23, 112]], w: 5 },
  { p: [[18, 84], [24, 72], [33, 66], [44, 66]], w: 4.6 },
];
const LEAF_PATHS = LEAVES.map((l) => blade(l.p, l.w));
const LILY_AT = { x: 32, y: 56, rot: 46, s: 1.4 };
const BUD_AT = { x: 20, y: 164, rot: 10 };

/** Lys de la Madone, vu de profil : petales recourbes, etamines dorees */
function Lily() {
  return (
    <g>
      <path d="M0 0 C-2 -8 -7 -14 -9 -17 C-5 -14 -2 -8 0 0 Z M0 0 C2 -8 7 -14 9 -17 C5 -14 2 -8 0 0 Z" fill="#e2cc9c" stroke="#5a3a18" strokeWidth="0.5" />
      <path d="M0 0 C-5 -6 -11 -12 -15 -11 C-13 -9 -10 -8 -8 -4 C-6 -2 -3 0 0 0 Z M0 0 C5 -6 11 -12 15 -11 C13 -9 10 -8 8 -4 C6 -2 3 0 0 0 Z" fill="url(#an-petal)" stroke="#5a3a18" strokeWidth="0.55" />
      <path d="M0 0 C-3 -8 -2.4 -16 0 -21 C2.4 -16 3 -8 0 0 Z" fill="url(#an-petal)" stroke="#5a3a18" strokeWidth="0.55" />
      <path d="M0 -2 L-4.5 -15 M0 -2 L0 -18 M0 -2 L4.5 -15" fill="none" stroke="#8a6a3a" strokeWidth="0.35" />
      <path d="M-5.2 -15.6 h1.4 M-0.7 -18.6 h1.4 M3.8 -15.6 h1.4" stroke="#c99a3a" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M-2.4 1 C-1.6 4.4 1.6 4.4 2.4 1 Z" fill="url(#an-sage)" stroke="#2e4a3a" strokeWidth="0.4" />
    </g>
  );
}

/** Cartouche : panneau du nom aux bouts galbes, bande de l'anime */
const NAME_PANEL =
  "M30 236 H190 C196 236 198 240 202 242 C206 244 206 254 202 256 C198 258 196 262 190 262 H30 C24 262 22 258 18 256 C14 254 14 244 18 242 C22 240 24 236 30 236 Z";
const ANIME_BAND = "M30 266 H190 L196 275 L190 284 H30 L24 275 Z";
const MEDAL = { x: 110, y: 30, rx: 18, ry: 9.5 };
const CORNERS: [number, number][] = [[10, 10], [210, 10], [10, 297], [210, 297]];

export function ArtNouveauDefs(): ReactElement {
  return (
    <>
      <Mat id="an-paper" s={[[0, "#e8d9b4"], [0.3, "#f4ead2"], [0.6, "#e2cfa4"], [1, "#d6c090"]]} />
      <Mat id="an-gold" s={[[0, "#6b4a18"], [0.2, "#c99a3a"], [0.34, "#f6e2a0"], [0.5, "#b08030"], [0.7, "#e8c878"], [0.86, "#7a5420"], [1, "#d8b060"]]} />
      <linearGradient id="an-sage" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#9ac0a4"], [0.5, "#5a8a6e"], [1, "#2e4a3a"]]} />
      </linearGradient>
      <radialGradient id="an-halo" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "#fff4d0"], [0.6, "#f4dc9a"], [0.84, "#e0b85e"], [0.94, "#c99a3a"], [1, "#8a6a2a"]]} />
      </radialGradient>
      <linearGradient id="an-petal" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fffaf0"], [0.6, "#f4ead2"], [1, "#dcc59a"]]} />
      </linearGradient>
      <linearGradient id="an-green" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3e6450"], [0.5, "#2e4a3a"], [1, "#22382c"]]} />
      </linearGradient>
      <radialGradient id="an-medal" cx="0.4" cy="0.35" r="0.75">
        <Stops s={[[0, "#fbf3dc"], [0.6, "#efdcae"], [1, "#d9bd84"]]} />
      </radialGradient>
      <clipPath id="an-out">
        <path d={`${FULL} ${WIN}`} clipRule="evenodd" />
      </clipPath>
      <clipPath id="an-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="an-poster" viewBox="0 0 220 307">
        {/* Papier d'affiche perce, grain */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#an-paper)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.12" />
        {/* Le nimbe : disque dore, perles, mosaique a deux rangs, anneaux d'or */}
        <g clipPath="url(#an-out)">
          <circle cx={C.x} cy={C.y} r="98" fill="url(#an-halo)" />
          <circle cx={C.x} cy={C.y} r="91.1" fill="none" stroke="#6b4a18" strokeWidth="10.6" opacity="0.55" />
          {TILES.map((d, i) => (
            <path key={i} d={d} fill={TILE_COLORS[i]} stroke="#e8c878" strokeWidth="0.35" />
          ))}
          <circle cx={C.x} cy={C.y} r="97.4" fill="none" stroke="#5a3a18" strokeWidth="2.2" />
          <circle cx={C.x} cy={C.y} r="97.4" fill="none" stroke="url(#an-gold)" strokeWidth="1.1" />
          <circle cx={C.x} cy={C.y} r="85.9" fill="none" stroke="#5a3a18" strokeWidth="0.9" />
        </g>
        <path d={BEADS} fill="url(#an-gold)" stroke="#5a3a18" strokeWidth="0.25" />
        {/* Tiges en coup de fouet, feuilles, bouton et lys, qui sortent du cartouche */}
        {[1, -1].map((s) => (
          <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined}>
            {LEAF_PATHS.map((d, i) => (
              <g key={i}>
                <path d={d} fill="url(#an-sage)" stroke="#2e4a3a" strokeWidth="0.5" />
                <path d={`M${LEAVES[i].p[0][0]} ${LEAVES[i].p[0][1]} C${LEAVES[i].p[1].join(" ")} ${LEAVES[i].p[2].join(" ")} ${LEAVES[i].p[3].join(" ")}`} fill="none" stroke="#e8c878" strokeWidth="0.35" opacity="0.8" />
              </g>
            ))}
            <path d={SAGE} fill="none" stroke="#2e4a3a" strokeWidth="2.4" strokeLinecap="round" />
            <path d={SAGE} fill="none" stroke="url(#an-sage)" strokeWidth="1.3" strokeLinecap="round" />
            <g transform={`translate(${BUD_AT.x} ${BUD_AT.y}) rotate(${BUD_AT.rot})`}>
              <path d="M0 0 C-3.4 -4 -3 -10 0 -14 C3 -10 3.4 -4 0 0 Z" fill="url(#an-petal)" stroke="#8a6a3a" strokeWidth="0.45" />
              <path d="M-2.2 0.6 C-2 -3 -1 -5 0 -6.5 C1 -5 2 -3 2.2 0.6 Z" fill="url(#an-sage)" stroke="#2e4a3a" strokeWidth="0.4" />
            </g>
            <path d={VINE} fill="none" stroke="#5a3a18" strokeWidth="3" strokeLinecap="round" />
            <path d={VINE} fill="none" stroke="url(#an-gold)" strokeWidth="1.8" strokeLinecap="round" />
            <g transform={`translate(${LILY_AT.x} ${LILY_AT.y}) rotate(${LILY_AT.rot}) scale(${LILY_AT.s})`}>
              <Lily />
            </g>
          </g>
        ))}
        {/* Filet de la fenetre */}
        <InnerShadow d={WIN} clip="an-clip" />
        <path d={WIN} fill="none" stroke="#5a3a18" strokeWidth="2.4" />
        <path d={WIN} fill="none" stroke="url(#an-gold)" strokeWidth="1.2" />
        {/* Medaillon du rang, au sommet du nimbe */}
        <ellipse cx={MEDAL.x} cy={MEDAL.y + 1.6} rx={MEDAL.rx} ry={MEDAL.ry} fill="#000" opacity="0.22" />
        <ellipse cx={MEDAL.x} cy={MEDAL.y} rx={MEDAL.rx} ry={MEDAL.ry} fill="url(#an-medal)" stroke="#5a3a18" strokeWidth="1.6" />
        <ellipse cx={MEDAL.x} cy={MEDAL.y} rx={MEDAL.rx - 2.3} ry={MEDAL.ry - 2.3} fill="none" stroke="url(#an-gold)" strokeWidth="0.8" />
        {/* Cartouche : panneau du nom, bande de l'anime, fleurons de mosaique */}
        <path d={NAME_PANEL} fill="#000" opacity="0.22" transform="translate(0 1.8)" />
        <path d={NAME_PANEL} fill="url(#an-green)" stroke="#5a3a18" strokeWidth="2.2" />
        <path d={NAME_PANEL} fill="none" stroke="url(#an-gold)" strokeWidth="1" />
        <path d="M32 239.4 H188 M32 258.6 H188" stroke="url(#an-gold)" strokeWidth="0.5" opacity="0.7" />
        <path d={ANIME_BAND} fill="url(#an-paper)" stroke="#5a3a18" strokeWidth="1.2" />
        <path d="M33 268.6 H187 M33 281.4 H187" stroke="url(#an-gold)" strokeWidth="0.5" />
        {[1, -1].map((s) => (
          <g key={s} transform={s < 0 ? "translate(220 0) scale(-1 1)" : undefined}>
            <circle cx="13" cy="249" r="4.6" fill="url(#an-medal)" stroke="#5a3a18" strokeWidth="1" />
            <rect x="10.9" y="246.9" width="4.2" height="4.2" fill="#4f8a7e" stroke="#e8c878" strokeWidth="0.35" transform="rotate(45 13 249)" />
            <rect x="21.6" y="273" width="4" height="4" fill="#c99a3a" stroke="#5a3a18" strokeWidth="0.35" transform="rotate(45 23.6 275)" />
          </g>
        ))}
        {/* Cadre du bord, doubles filets, rosaces aux coins */}
        <rect x="4" y="4" width="212" height="299" rx="3" fill="none" stroke="#5a3a18" strokeWidth="1.4" />
        <rect x="7" y="7" width="206" height="293" rx="2" fill="none" stroke="url(#an-gold)" strokeWidth="0.8" />
        {CORNERS.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="4.4" fill="url(#an-paper)" stroke="#5a3a18" strokeWidth="0.9" />
            <circle cx={x} cy={y} r="2.9" fill="none" stroke="url(#an-gold)" strokeWidth="0.8" />
            <circle cx={x} cy={y} r="1.2" fill="#4f8a7e" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function ArtNouveau({ card }: P) {
  return (
    <div className="sk sk-artnouveau" style={{ "--fr-mask": AN_MASK } as CSSProperties}>
      <Win x={28} y={40} w={164} h={190} className="an-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="an-frame">
        <use href="#an-poster" />
      </Layer>
      <i className="an-rays" />
      <div className="an-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
      <div className="an-name fr-line" style={{ fontSize: fit(card.name, 1.3, 15) }}>
        {card.name}
      </div>
      <div className="an-meta fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const AN_MASK = frameMask(WIN);
