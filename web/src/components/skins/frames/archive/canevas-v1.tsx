import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./canevas-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Point de croix » (id broderie), refaite le 2026-12-12.
// Avant (1/4 et 1/1) : le perso, ramene a de gros carres, n'etait plus lisible ;
// la broderie n'existait qu'au pied.
// Theme : l'ouvrage de grand-mere, couvert de roses. Emotion : la tendresse.
//   - le perso reste net, avec juste la trame des fils ;
//   - les quatre bords : une guirlande de fleurs, feuilles, oiseaux et coeurs,
//     brodee croix par croix sur une grille de 4 u ;
//   - bas : la toile, la frise de coeurs (gardee), le nom, l'aiguille et son
//     fil ; le rang est dans la pelote.
// Animation : l'aiguille coud, les coeurs battent, la pelote roule.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#3a1420";

/** Grille : 55 colonnes, 77 rangs, case de 4 u */
const W = 55;
const H = 77;
const C = 4;
const grid: (string | undefined)[] = Array.from({ length: W * H });
const set = (x: number, y: number, c: string) => {
  if (x >= 0 && y >= 0 && x < W && y < H) grid[y * W + x] = c;
};
/** Couleurs de fil : clair, moyen, fonce, tres fonce */
const ROSE = ["#ffd0dc", "#ff7a9c", "#e8284c", "#9c0c30"];
const CORAL = ["#ffe6b0", "#ffb04a", "#f2702a", "#b03a14"];
const VIOLET = ["#ecdcff", "#b48cf0", "#7a4ad0", "#46228c"];
const BLUE = ["#d8f2ff", "#74c0f0", "#2f7fd0", "#16407e"];
const LEAF = ["#c8ec8a", "#5cb850", "#2a8048", "#12503a"];

/** Fleur : petales par angle, ombres par distance et cote */
function flower(cx: number, cy: number, R: number, n: number, pal: string[], turn = 0) {
  for (let y = -R - 1; y <= R + 1; y++)
    for (let x = -R - 1; x <= R + 1; x++) {
      const d = Math.hypot(x, y);
      const a = Math.atan2(y, x) + turn;
      const p = Math.abs(Math.cos((n * a) / 2));
      const edge = R * (0.72 + 0.32 * p);
      if (d > edge) continue;
      const k = d / edge;
      let c = pal[1];
      if (d <= R * 0.26) c = (x + y) % 2 ? "#ffd23a" : "#f09a1a";
      else if (k > 0.82 && p > 0.5) c = pal[0];
      else if (p < 0.3) c = pal[3];
      else if (k < 0.5 || x + y > R * 0.75) c = pal[2];
      set(cx + x, cy + y, c);
    }
}
/** Feuille : ellipse penchee, nervure foncee */
function leaf(cx: number, cy: number, l: number, w: number, deg: number) {
  const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  for (let y = -l; y <= l; y++)
    for (let x = -l; x <= l; x++) {
      const u = (x * c + y * s) / l;
      const v = (-x * s + y * c) / w;
      if (Math.abs(u) > 1 || Math.abs(v) > 1 - u * u) continue;
      set(cx + x, cy + y, Math.abs(v * w) < 0.55 ? LEAF[3] : v < 0 ? (u > 0 ? LEAF[0] : LEAF[1]) : LEAF[2]);
    }
}
/** Motif dessine case par case */
function sprite(cx: number, cy: number, rows: string[], pal: Record<string, string>, flip = false) {
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (pal[ch]) set(cx + (flip ? row.length - 1 - x : x), cy + y, pal[ch]);
    }),
  );
}
const BIRD = ["...bbb......", "..bbkbb.....", "oobbbbbb....", "..wwbbbbb..d", ".rwwbddbbbdd", ".rrwddddbdd.", "..rrwddbbd..", "...rrwww....", "....o.o....."];
const BIRDS = { b: BLUE[1], d: BLUE[2], k: "#1a1030", o: "#f09a1a", w: "#fffaf0", r: "#ff8a5a" };
const HEART = [".rr.rr.", "rprrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];
const HEARTS = { r: "#e8284c", p: "#ffd0dc" };

(() => {
  // Feuillage d'abord, fleurs dessus
  const leaves: [number, number, number, number, number][] = [
    [14, 3, 5, 2.4, 10], [20, 6, 4, 2, 40], [3, 16, 5, 2.3, 80], [8, 18, 4, 2, 60], [26, 2, 4, 2, -20], [34, 3, 4, 2, 15], [41, 5, 5, 2.3, 160], [47, 14, 5, 2.4, 110], [52, 18, 4, 2, 90],
    [2, 29, 5, 2.2, 100], [5, 37, 4, 2, 50], [3, 47, 5, 2.3, 80], [51, 28, 5, 2.2, 80], [49, 36, 4, 2, 130], [52, 47, 5, 2.3, 100], [8, 53, 5, 2.3, 30], [46, 53, 5, 2.3, 150], [15, 57, 4, 2, 10], [39, 57, 4, 2, 170],
  ];
  leaves.forEach((l) => leaf(...l));
  flower(7, 7, 7, 5, ROSE, 0.3);
  flower(47, 6, 6, 5, VIOLET, 0.9);
  flower(19, 2, 4, 5, CORAL, 0.2);
  flower(35, 1, 4, 6, BLUE, 0.4);
  flower(28, 0, 3, 5, ROSE, 0.1);
  flower(2, 22, 4, 5, VIOLET, 0.4);
  flower(53, 21, 4, 5, CORAL, 0);
  flower(3, 41, 4, 6, BLUE, 0.2);
  flower(52, 41, 5, 5, ROSE, 0.6);
  flower(4, 55, 6, 5, CORAL, 0.5);
  flower(50, 56, 6, 5, ROSE, 0.1);
  flower(12, 59, 3, 5, BLUE, 0.2);
  flower(42, 59, 3, 5, VIOLET, 0.8);
  sprite(0, 28, BIRD, BIRDS, true);
  sprite(43, 27, BIRD, BIRDS);
  // Frise du bas : coeurs entre deux lignes
  for (let x = 0; x < W; x++) {
    set(x, 62, x % 4 < 2 ? LEAF[2] : LEAF[1]);
    set(x, 76, x % 4 < 2 ? "#e8284c" : "#ffb04a");
  }
})();

/** Une croix par case, regroupees par couleur : brin du dessous, brin du dessus, reflet */
const STITCH = (() => {
  const r = rng(2);
  const lots: Record<string, [string, string, string, string]> = {};
  grid.forEach((c, i) => {
    if (!c) return;
    const [x, y] = [(i % W) * C, Math.floor(i / W) * C];
    const j = () => (r() - 0.5) * 0.3;
    const l = (lots[c] ??= ["", "", "", ""]);
    l[0] += `M${x} ${y}h${C}v${C}h-${C}Z`;
    l[1] += `M${(x + 3.4 + j()).toFixed(1)} ${(y + 0.6 + j()).toFixed(1)}L${(x + 0.6 + j()).toFixed(1)} ${(y + 3.4 + j()).toFixed(1)}`;
    l[2] += `M${(x + 0.6 + j()).toFixed(1)} ${(y + 0.6 + j()).toFixed(1)}L${(x + 3.4 + j()).toFixed(1)} ${(y + 3.4 + j()).toFixed(1)}`;
    l[3] += `M${x + 0.9} ${y + 0.5}L${x + 2.9} ${y + 2.5}`;
  });
  return Object.entries(lots);
})();
/** Contour sombre commun, pour detacher la broderie de l'image */
const SHAPE = STITCH.map(([, l]) => l[0]).join("");
/** Bord de la toile vers l'image : cases pas finies */
const CLOTH = (() => {
  const r = rng(58);
  let d = `M0 ${62 * C}H220V307H0Z`;
  for (let x = 0; x < W; x++) d += `M${x * C} ${62 * C}v-${Math.floor(r() * 3) * C}h${C}V${62 * C}Z`;
  return d;
})();
const tile = (inner: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' width='24' height='24'>${inner}</svg>`)}`;
/** Trame des fils posee sur le perso */
const THREAD = tile("<path d='M0.6 0.6L7.4 7.4' stroke='#fff' stroke-width='1.6' stroke-linecap='round' opacity='0.5'/><path d='M7.4 0.6L0.6 7.4' stroke='#000' stroke-width='1.1' stroke-linecap='round' opacity='0.28'/><g fill='#000' opacity='0.4'><circle r='1'/><circle cx='8' r='1'/><circle cy='8' r='1'/><circle cx='8' cy='8' r='1'/></g>");

export function CanevasDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-nm{--nm-thread:url("${THREAD}")}`}</style>
      <pattern id="nm-aida" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#fff3dc" />
        <path d="M1.2 0 V4 M2.6 0 V4" stroke="#ecd6ae" strokeWidth="0.35" />
        <path d="M0 1.2 H4 M0 2.6 H4" stroke="#fffdf4" strokeWidth="0.4" />
        <path d="M0 0 h0.9 v0.9 h-0.9 Z" fill="#c09a66" />
      </pattern>
      <linearGradient id="nm-steel" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffffff"], [0.45, "#c0cad8"], [1, "#5c6880"]]} />
      </linearGradient>
      <radialGradient id="nm-wool" cx="0.35" cy="0.3" r="0.8">
        <Stops s={[[0, "#ff8aa8"], [0.5, "#e8284c"], [1, "#8a0c2c"]]} />
      </radialGradient>
      <symbol id="nm-work" viewBox="0 0 220 307">
        <path d={CLOTH} fill="url(#nm-aida)" stroke={INK} strokeWidth="1.2" />
        <path d={SHAPE} fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        {STITCH.map(([c, l]) => (
          <g key={c} fill="none" strokeLinecap="round">
            <path d={l[0]} fill={c} opacity="0.62" />
            <path d={l[1]} stroke={c} strokeWidth="1.5" />
            <path d={l[2]} stroke={c} strokeWidth="1.7" />
            <path d={l[3]} stroke="#fff" strokeWidth="0.5" opacity="0.6" />
          </g>
        ))}
      </symbol>
      <symbol id="nm-needle" viewBox="-40 -14 80 28" overflow="visible">
        <path d="M-40 10 C-30 -14 -22 14 -12 0" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
        <path d="M-40 10 C-30 -14 -22 14 -12 0" fill="none" stroke="#ff4a70" strokeWidth="2" strokeLinecap="round" />
        <path d="M-16 0 C-16 -4 -8 -3.6 0 -2.8 L38 0 L0 2.8 C-8 3.6 -16 4 -16 0 Z M-12.6 0 C-12.6 1.4 -6 1.2 -4 0 C-6 -1.2 -12.6 -1.4 -12.6 0 Z" fillRule="evenodd" fill="url(#nm-steel)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      </symbol>
      <symbol id="nm-ball" viewBox="-26 -26 52 52" overflow="visible">
        <circle r="23" fill="url(#nm-wool)" stroke={INK} strokeWidth="2.2" />
        <path d="M-21 -8 C-8 -22 10 -22 20 -10 M-22 -1 C-8 -16 12 -16 22 -3 M-19 12 C-6 22 12 20 21 8 M-14 18 C-2 24 10 22 17 15 M-8 -21 C-20 -8 -22 6 -15 17 M14 -18 C23 -6 23 6 17 15" fill="none" stroke="#ffb4c6" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M-21 -8 C-8 -22 10 -22 20 -10 M-19 12 C-6 22 12 20 21 8" transform="translate(0 2)" fill="none" stroke="#8a0c2c" strokeWidth="1.1" strokeLinecap="round" />
      </symbol>
      <symbol id="nm-heart" viewBox="0 0 28 24" overflow="visible">
        {HEART.map((row, y) =>
          [...row].map((ch, x) =>
            ch === "." ? null : (
              <g key={`${x}-${y}`} transform={`translate(${x * C} ${y * C})`}>
                <path d="M-0.5 -0.5 H4.5 V4.5 H-0.5 Z" fill={ch === "r" ? "#b01034" : "#ff9ab0"} />
                <path d="M3.4 0.6 L0.6 3.4 M0.6 0.6 L3.4 3.4" stroke={HEARTS[ch as "r" | "p"]} strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ),
          ),
        )}
      </symbol>
    </>
  );
}

export function Canevas({ card }: P) {
  return (
    <div className="sk sk-nm">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="nm-thread" />
      <Layer>
        <use href="#nm-work" />
      </Layer>
      {[7, 93].map((x, i) => (
        <svg key={x} className="nm-heart" viewBox="0 0 28 24" style={{ left: `${x}%`, "--i": i } as CSSProperties} aria-hidden>
          <use href="#nm-heart" width="28" height="24" />
        </svg>
      ))}
      <svg className="nm-needle" viewBox="-40 -14 80 28" aria-hidden>
        <use href="#nm-needle" x="-40" y="-14" width="80" height="28" />
      </svg>
      <div className="nm-rank" title="Rang de favori AniList">
        <svg viewBox="-26 -26 52 52" aria-hidden>
          <use href="#nm-ball" x="-26" y="-26" width="52" height="52" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.5, 4.2, 0.95) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="nm-name fr-line" style={{ fontSize: fit(card.name, 2.1, 9.8, 0.86) }}>
        {card.name}
      </div>
      <div className="nm-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
