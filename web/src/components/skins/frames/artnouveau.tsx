import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Mat, Stops, Win, fit, rankTxt } from "./kit";
import "./artnouveau.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Art nouveau » (id tarot), version 2 du 2026-12-10.
// La version 1 (fenetre en arc, halo de mosaique, arabesques et lys) avait
// « un petit effet » mais une composition « bizarre, les elements ne vont
// pas ensemble » : frames/archive/artnouveau-v1.tsx.
// Theme : une affiche 1900 facon Mucha, lithographie en couleurs douces.
// Une seule idee porte tout : deux iris poussent des deux bouts du
// cartouche du titre et montent le long des bords, en coup de fouet.
// Emotion : l'elegance, la nature stylisee.
// Elements qui vont ensemble :
//   - l'image en lithographie (couleurs adoucies, papier chaud, grain) et
//     les rayons dores de l'affiche qui tombent du haut, sans halo autour
//     de la tete ;
//   - le cartouche du titre en bas, borde d'or, termine par deux volutes
//     d'ou sortent les tiges ; au milieu, un medaillon qui porte le rang ;
//   - de chaque volute, un iris : tige en coup de fouet, trois feuilles en
//     lame (calculees le long d'une courbe, nervure doree), un bouton
//     ferme et la fleur ouverte (trois petales dresses, deux retombants,
//     barbe doree), le tout cerne de brun comme une lithographie.
// Animation : les iris poussent et la fleur s'ouvre a l'apparition, puis
// ils se balancent doucement ; les rayons tournent lentement ; l'or des
// tiges, des feuilles et du cartouche accroche la lumiere avec la souris.
// L'image couvre toute la carte.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = readonly [number, number];

const f2 = (n: number) => n.toFixed(2);

/** Point d'une cubique */
function cub(p: readonly Pt[], t: number): [number, number] {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
}
const cubD = (p: readonly Pt[]) => `M${p[0][0]} ${p[0][1]} C${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]} ${p[3][0]} ${p[3][1]}`;

/** Feuille en lame le long d'une cubique : large a la base, pointue au bout */
function blade(p: readonly Pt[], w: number): string {
  const N = 26;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = cub(p, t);
    const [x2, y2] = cub(p, Math.min(1, t + 0.01));
    const [x1, y1] = cub(p, Math.max(0, t - 0.01));
    const l = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = -(y2 - y1) / l;
    const ny = (x2 - x1) / l;
    const hw = (w / 2) * (1 - Math.pow(t, 1.7)) * (0.8 + 0.2 * Math.sin(Math.PI * t));
    left.push(`${f2(x + nx * hw)} ${f2(y + ny * hw)}`);
    right.push(`${f2(x - nx * hw)} ${f2(y - ny * hw)}`);
  }
  return `M${left.join(" L")} L${right.reverse().join(" L")} Z`;
}

/** Iris de gauche (la droite est son reflet), qui sort de la volute en (22, 258) */
const STEM: Pt[] = [[22, 258], [8, 226], [34, 206], [26, 182]];
const STEM2: Pt[] = [[26, 182], [18, 160], [32, 150], [30, 137]];
const LEAVES: { p: Pt[]; w: number }[] = [
  { p: [[21, 257], [30, 220], [12, 182], [21, 128]], w: 5 },
  { p: [[18, 257], [-6, 214], [22, 166], [2, 94]], w: 10 },
  { p: [[16, 257], [2, 247], [-7, 230], [-3, 200]], w: 8 },
  { p: [[24, 257], [52, 236], [26, 210], [50, 182]], w: 9 },
  { p: [[26, 258], [42, 254], [54, 244], [62, 228]], w: 6.5 },
];
const LEAF_PATHS = LEAVES.map((l) => ({ body: blade(l.p, l.w), rib: cubD(l.p) }));
const BUD_STALK = "M24.5 205 C18 199 12 195 12 187";
const BUD = "M12 187 C7.5 181 8.5 172 13 167 C16.5 172.5 16.5 180.5 12 187 Z";
const BUD_SHEATH = "M12 189 C8.6 185 8.8 180 11 176.5 L13.4 187.5 Z";

/** La fleur, posee sur le haut de la tige : petales dresses, petales retombants, barbe */
const STANDARDS = [
  "M0 0 C-6 -6 -5 -16 0 -23 C5 -16 6 -6 0 0 Z",
  "M-1 -2 C-8 -6 -15 -14 -11 -23 C-6.5 -16.5 -3 -9.5 -1 -2 Z",
  "M1 -2 C8 -6 15 -14 11 -23 C6.5 -16.5 3 -9.5 1 -2 Z",
];
const FALLS = ["M-1 0 C-8 -4 -19 -2 -21 6 C-19 13 -10 10 -1 2 Z", "M1 0 C8 -4 19 -2 21 6 C19 13 10 10 1 2 Z"];
const BEARDS = "M-3 1.5 Q-9 1 -14 4.5 M3 1.5 Q9 1 14 4.5";
const CALYX = "M-3.6 2 C-2.6 7 2.6 7 3.6 2 Z";
const FLOWER_AT = { x: 30, y: 137, rot: -8, s: 1.25 };

/** Cartouche du titre, ses volutes et son medaillon */
const CART =
  "M24 258 C62 248 158 248 196 258 C206 261 210 270 208 279 C206 290 200 296 192 298 C154 306 66 306 28 298 C20 296 14 290 12 279 C10 270 14 261 24 258 Z";
const CART_IN =
  "M27 261.5 C64 252 156 252 193 261.5 C202 264 205.5 271 204 279 C202.5 288 197.5 292.5 190.5 294.5 C153 302.5 67 302.5 29.5 294.5 C22.5 292.5 17.5 288 16 279 C14.5 271 18 264 27 261.5 Z";
const VOLUTE = "M13 281 C4 279 1 267 8 262 C13 258.5 19 262 16.5 266.5 C14.8 269.5 10.8 268 11.6 265.4";
const MEDAL = { x: 110, y: 250, rx: 17, ry: 10.5 };
const MEDAL_LEAVES = "M93 252 C86 246 78 247 72 252 C79 254.5 86 255 93 252 Z M127 252 C134 246 142 247 148 252 C141 254.5 134 255 127 252 Z";

/** Silhouette de tout l'or (tiges, feuilles, fleurs, cartouche) : masque du reflet */
const GOLD_MASK = (() => {
  const side =
    `<path d='${cubD(STEM)} ${cubD(STEM2)}' fill='none' stroke='#000' stroke-width='3'/>` +
    LEAF_PATHS.map((l) => `<path d='${l.body}'/>`).join("") +
    `<path d='${BUD}'/><path d='${VOLUTE}' fill='none' stroke='#000' stroke-width='3'/>` +
    `<g transform='translate(${FLOWER_AT.x} ${FLOWER_AT.y}) rotate(${FLOWER_AT.rot}) scale(${FLOWER_AT.s})'>${[...STANDARDS, ...FALLS].map((d) => `<path d='${d}'/>`).join("")}</g>`;
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none'>" +
    `<path d='${CART}'/><ellipse cx='${MEDAL.x}' cy='${MEDAL.y}' rx='${MEDAL.rx}' ry='${MEDAL.ry}'/><path d='${MEDAL_LEAVES}'/>` +
    side +
    `<g transform='matrix(-1 0 0 1 220 0)'>${side}</g></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();

/** Un iris complet (cote gauche) */
function Iris() {
  return (
    <g className="nv-sway">
      <g className="nv-grow">
        {LEAF_PATHS.map((l, i) => (
          <g key={i}>
            <path d={l.body} fill="url(#nv-leaf)" stroke="#3b2a1a" strokeWidth="0.75" strokeLinejoin="round" />
            <path d={l.rib} fill="none" stroke="url(#nv-gold)" strokeWidth="0.55" opacity="0.85" />
          </g>
        ))}
        <path d={`${cubD(STEM)} ${cubD(STEM2)}`} fill="none" stroke="#3b2a1a" strokeWidth="3.4" strokeLinecap="round" />
        <path d={`${cubD(STEM)} ${cubD(STEM2)}`} fill="none" stroke="url(#nv-stem)" strokeWidth="1.9" strokeLinecap="round" />
        <path d={BUD_STALK} fill="none" stroke="#3b2a1a" strokeWidth="1.8" strokeLinecap="round" />
        <path d={BUD_STALK} fill="none" stroke="url(#nv-stem)" strokeWidth="0.8" strokeLinecap="round" />
        <path d={BUD} fill="url(#nv-fall)" stroke="#3b2a1a" strokeWidth="0.6" />
        <path d={BUD_SHEATH} fill="url(#nv-leaf)" stroke="#3b2a1a" strokeWidth="0.5" />
        <g transform={`translate(${FLOWER_AT.x} ${FLOWER_AT.y}) rotate(${FLOWER_AT.rot}) scale(${FLOWER_AT.s})`}>
          <g className="nv-bloom">
            {STANDARDS.map((d, i) => (
              <path key={i} d={d} fill="url(#nv-std)" stroke="#3b2a1a" strokeWidth="0.6" strokeLinejoin="round" />
            ))}
            <path d="M0 -3 V-19" fill="none" stroke="#5a4a86" strokeWidth="0.5" opacity="0.7" />
            {FALLS.map((d, i) => (
              <path key={i} d={d} fill="url(#nv-fall)" stroke="#3b2a1a" strokeWidth="0.6" strokeLinejoin="round" />
            ))}
            <path d={BEARDS} fill="none" stroke="url(#nv-gold)" strokeWidth="1.3" strokeLinecap="round" />
            <path d={CALYX} fill="url(#nv-leaf)" stroke="#3b2a1a" strokeWidth="0.5" />
          </g>
        </g>
      </g>
    </g>
  );
}

export function ArtNouveauDefs(): ReactElement {
  return (
    <>
      <Mat id="nv-gold" s={[[0, "#6b4a18"], [0.2, "#c99a3a"], [0.34, "#f6e2a0"], [0.5, "#b08030"], [0.7, "#e8c878"], [0.86, "#7a5420"], [1, "#d8b060"]]} />
      <Mat id="nv-leaf" s={[[0, "#b7cfa9"], [0.35, "#8fb08c"], [0.7, "#5f8466"], [1, "#3f5f4a"]]} />
      <Mat id="nv-stem" s={[[0, "#9cbc94"], [0.5, "#6f9474"], [1, "#4a6e54"]]} />
      <Mat id="nv-std" s={[[0, "#efe2f2"], [0.35, "#cdb8de"], [0.7, "#a48cc6"], [1, "#8a72b0"]]} />
      <Mat id="nv-fall" s={[[0, "#a690cc"], [0.4, "#7a64ac"], [0.75, "#5a4888"], [1, "#46386e"]]} />
      <linearGradient id="nv-cream" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f6ecd2"], [0.5, "#efe0bc"], [1, "#e2cc9c"]]} />
      </linearGradient>
      <radialGradient id="nv-medal" cx="0.4" cy="0.35" r="0.75">
        <Stops s={[[0, "#fbf3dc"], [0.6, "#efdcae"], [1, "#d9bd84"]]} />
      </radialGradient>
      {/* Le cartouche, ses volutes et son medaillon */}
      <symbol id="nv-cart" viewBox="0 0 220 307" overflow="visible">
        <path d={CART} fill="#000" opacity="0.28" transform="translate(0 2)" />
        <path d={CART} fill="url(#nv-cream)" stroke="#3b2a1a" strokeWidth="1.8" />
        <path d={CART} fill="url(#gth-grain)" opacity="0.12" />
        <path d={CART_IN} fill="none" stroke="url(#nv-gold)" strokeWidth="0.9" />
        {[1, -1].map((s) => (
          <g key={s} transform={s < 0 ? "matrix(-1 0 0 1 220 0)" : undefined}>
            <path d={VOLUTE} fill="none" stroke="#3b2a1a" strokeWidth="2.8" strokeLinecap="round" />
            <path d={VOLUTE} fill="none" stroke="url(#nv-gold)" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        ))}
        <path d={MEDAL_LEAVES} fill="url(#nv-leaf)" stroke="#3b2a1a" strokeWidth="0.6" />
        <ellipse cx={MEDAL.x} cy={MEDAL.y} rx={MEDAL.rx} ry={MEDAL.ry} fill="url(#nv-medal)" stroke="#3b2a1a" strokeWidth="1.6" />
        <ellipse cx={MEDAL.x} cy={MEDAL.y} rx={MEDAL.rx - 2.4} ry={MEDAL.ry - 2.4} fill="none" stroke="url(#nv-gold)" strokeWidth="0.9" />
      </symbol>
    </>
  );
}

export function ArtNouveau({ card }: P) {
  return (
    <div className="sk sk-nv" style={{ "--fr-mask": GOLD_MASK } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="nv-litho">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Papier chaud et grain de la lithographie, rayons dores de l'affiche */}
      <Layer className="nv-paper">
        <rect width="220" height="307" fill="#ecd7aa" />
      </Layer>
      <Layer className="nv-grain">
        <rect width="220" height="307" fill="url(#gth-grain)" />
      </Layer>
      <div className="nv-rays" />

      {/* Les deux iris, puis le cartouche d'ou ils sortent */}
      <Layer className="nv-iris">
        <Iris />
        <g transform="matrix(-1 0 0 1 220 0)">
          <Iris />
        </g>
      </Layer>
      <Layer className="nv-cartouche">
        <use href="#nv-cart" />
      </Layer>
      <i className="fr-sheen" />

      <div className="nv-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
      <div className="nv-name fr-line" style={{ fontSize: fit(card.name, 1.55, 14, 0.85) }}>
        {card.name}
      </div>
      <div className="nv-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
