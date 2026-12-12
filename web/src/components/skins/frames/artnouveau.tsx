import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import { bez, rad, type Pt } from "./trace";
import "./artnouveau.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Art nouveau » (id tarot), refaite le 2026-12-12 d'apres la version
// du 7 decembre (5/4). Sigeir : « mettre mosaïque partout » ; Urrikki : la
// lumiere qui tournait l'enervait. Elle est supprimee.
// Theme : une facade de 1900 couverte de mosaique. Emotion : le luxe calme.
// Tout le tour de l'image est une vraie mosaique : des tesselles posees en
// rangs autour de l'arche (comme un mosaiste), et le motif nait de leur couleur :
//   - haut : deux lys blancs sur fond d'or, leurs tiges en coup de fouet ;
//   - cotes : les tiges descendent le long du perso ;
//   - bas : des feuillages, et le nom sur une plaque d'email vert.
// Animation : les tesselles d'or s'allument l'une apres l'autre, comme un mur
// de mosaique quand on passe devant.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CX = 110;
const CY = 104;
const R = 96;
const FOOT = 236;
const ARCH = `M${CX - R} ${FOOT} V${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY} V${FOOT} Z`;
/** Plaque du nom et medaillon du rang : la mosaique s'arrete autour */
const PLATE = { x: 18, y: 247, w: 184, h: 34 };

const PAL: Record<string, string[]> = {
  gold: ["#f7dd8c", "#e3b650", "#c8922f", "#efcb6c", "#b07a22"],
  teal: ["#1f5f5c", "#17504f", "#2a7470", "#123f42", "#23696a"],
  deep: ["#0f2f3a", "#143a45", "#0c2832", "#1a4650"],
  leaf: ["#7fa75a", "#5f8d48", "#97ba6c", "#4c763c"],
  stem: ["#a9cf6a", "#8fbd58", "#bcdc84"],
  line: ["#153f3a", "#0f332f", "#1c4a42"],
  petal: ["#fff8e8", "#f6ead0", "#ffffff", "#ecdcba"],
  blush: ["#f0b7a0", "#e89c86", "#f6cdb8"],
  heart: ["#f0a024", "#d97d14"],
  red: ["#a5342c", "#8a2622", "#bd4a36"],
};

/** Motifs (moitie gauche, repetes en miroir) : lys, tiges, feuilles */
const curve = (p: Pt[], w: (u: number) => number) => bez(p, 60).map((q, i) => ({ x: q[0], y: q[1], w: w(i / 60) }));
const STEMS = [curve([[26, 40], [-6, 92], [20, 150], [4, 262]], () => 2.6), curve([[58, 12], [30, 22], [6, 60], [8, 120]], () => 2.2)];
const LEAFS = [
  curve([[6, 150], [16, 130], [10, 108]], (u) => Math.sin(Math.PI * u) * 6),
  curve([[6, 214], [18, 196], [10, 170]], (u) => Math.sin(Math.PI * u) * 6.4),
  curve([[4, 258], [26, 246], [60, 240]], (u) => Math.sin(Math.PI * u) * 7),
  curve([[6, 300], [40, 284], [84, 296]], (u) => Math.sin(Math.PI * u) * 9),
  curve([[10, 60], [2, 44], [4, 26]], (u) => Math.sin(Math.PI * u) * 5.4),
];
/** x, y, rayon, angle */
const LILIES: [number, number, number, number][] = [[25, 33, 24, 12], [9, 190, 9, 0], [9, 132, 8, 30], [30, 294, 12, 0], [94, 296, 10, 30]];
const near = (c: { x: number; y: number; w: number }[], x: number, y: number) => c.some((q) => Math.hypot(q.x - x, q.y - y) < q.w);
function tint(x0: number, y: number): string {
  const x = Math.min(x0, 220 - x0);
  for (const [cx, cy, s, a] of LILIES) {
    const t = rad(-a);
    const [u, v] = [((x - cx) * Math.cos(t) - (y - cy) * Math.sin(t)) / s, ((x - cx) * Math.sin(t) + (y - cy) * Math.cos(t)) / s];
    const d = Math.hypot(u, v);
    if (d < 0.22) return "heart";
    const ang = Math.atan2(v, u);
    const pet = Math.abs(Math.sin(ang * 3));
    if (d < 0.3 + pet * 0.7) return d < 0.42 || pet > 0.985 ? "blush" : "petal";
    if (d < 0.52 + pet * 0.72 && d < 1.2) return "line";
  }
  if (LEAFS.some((c) => near(c, x, y))) return "leaf";
  if (STEMS.some((c) => near(c, x, y))) return "stem";
  const out = y < CY ? Math.hypot(x - CX, y - CY) - R : CX - x - R;
  if (y < FOOT && out < 4) return "gold";
  if (y < FOOT && out < 7) return "red";
  if (y > FOOT + 2 && y < FOOT + 7) return "gold";
  const edge = Math.min(x, y, 307 - y);
  if (edge < 3.6) return "gold";
  if (y < CY - 8) return "gold";
  return y > FOOT ? "deep" : "teal";
}

/** Tesselles : en rangs autour de l'arche, puis en rangs droits sous elle */
const TILES = (() => {
  const r = rng(1900);
  const paths = new Map<string, string>();
  const spark = ["", "", ""];
  const put = (x: number, y: number, a: number, w: number, h: number) => {
    if (x < -2 || x > 222 || y < -2 || y > 309) return;
    if (x > PLATE.x - 3 && x < PLATE.x + PLATE.w + 3 && y > PLATE.y - 3 && y < PLATE.y + PLATE.h + 3) return;
    const kind = tint(x, y);
    const set = PAL[kind];
    const c = set[Math.floor(r() * set.length)];
    const t = a + (r() - 0.5) * 0.16;
    const [cs, sn] = [Math.cos(t), Math.sin(t)];
    const q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Pt[]).map(([u, v]) => {
      const [dx, dy] = [u * w * 0.5 * (0.86 + r() * 0.16), v * h * 0.5 * (0.86 + r() * 0.16)];
      return `${(x + dx * cs - dy * sn).toFixed(1)} ${(y + dx * sn + dy * cs).toFixed(1)}`;
    });
    const d = `M${q.join("L")}Z`;
    paths.set(c, (paths.get(c) ?? "") + d);
    if (kind === "gold" && r() < 0.36) spark[Math.floor(r() * 3)] += d;
  };
  const s = 3;
  for (let k = 0; k < 30; k++) {
    const rad0 = R + s * (k + 0.62);
    const n = Math.round((Math.PI * rad0) / s);
    for (let i = 0; i < n; i++) {
      const a = Math.PI + ((i + 0.5) / n) * Math.PI;
      put(CX + Math.cos(a) * rad0, CY + Math.sin(a) * rad0, a + Math.PI / 2, s * 0.9, s * 0.9);
    }
    if (k < 6)
      for (let y = CY + s / 2; y < FOOT; y += s) {
        put(CX - rad0, y, 0, s * 0.9, s * 0.9);
        put(CX + rad0, y, 0, s * 0.9, s * 0.9);
      }
  }
  for (let y = FOOT + s * 0.7; y < 309; y += s) for (let x = s / 2; x < 221; x += s) put(x, y, 0, s * 0.9, s * 0.9);
  return { paths: [...paths], spark };
})();

export function ArtNouveauDefs(): ReactElement {
  return (
    <>
      <linearGradient id="an-metal" x1="0" y1="0" x2="1" y2="0.8">
        <Stops s={[[0, "#fff3c0"], [0.2, "#d9a744"], [0.42, "#7c5018"], [0.6, "#f4d684"], [0.8, "#a8742a"], [1, "#f9e6a6"]]} />
      </linearGradient>
      <linearGradient id="an-email" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#2b6a52"], [0.4, "#174634"], [1, "#0b2a20"]]} />
      </linearGradient>
      <linearGradient id="an-joint" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#3a2a16"], [1, "#1c1209"]]} />
      </linearGradient>
      <clipPath id="an-arch">
        <path d={ARCH} />
      </clipPath>
      <symbol id="an-mosaic" viewBox="0 0 220 307">
        {/* Ombre du mur sur l'image */}
        <g clipPath="url(#an-arch)" fill="none" stroke="#1a0f04">
          <path d={ARCH} strokeWidth="18" opacity="0.14" />
          <path d={ARCH} strokeWidth="11" opacity="0.2" />
          <path d={ARCH} strokeWidth="5.4" opacity="0.34" />
        </g>
        <path d={`M0 0 H220 V307 H0 Z ${ARCH}`} fillRule="evenodd" fill="url(#an-joint)" />
        {TILES.paths.map(([c, d]) => (
          <path key={c} d={d} fill={c} />
        ))}
        {/* Lumiere d'en haut sur tout le mur */}
        <path d={ARCH} fill="none" stroke="#2a1806" strokeWidth="4.6" />
        <path d={ARCH} fill="none" stroke="url(#an-metal)" strokeWidth="3" />
        <rect x={PLATE.x} y={PLATE.y} width={PLATE.w} height={PLATE.h} rx="15" fill="url(#an-email)" stroke="#2a1806" strokeWidth="4.6" />
        <rect x={PLATE.x} y={PLATE.y} width={PLATE.w} height={PLATE.h} rx="15" fill="none" stroke="url(#an-metal)" strokeWidth="3" />
        <rect x={PLATE.x + 4} y={PLATE.y + 4} width={PLATE.w - 8} height={PLATE.h - 8} rx="11" fill="none" stroke="#e6c069" strokeWidth="0.6" opacity="0.8" />
        {/* Medaillon du rang, cle de l'arche */}
        <ellipse cx="110" cy="13" rx="26" ry="12" fill="url(#an-email)" stroke="#2a1806" strokeWidth="4.2" />
        <ellipse cx="110" cy="13" rx="26" ry="12" fill="none" stroke="url(#an-metal)" strokeWidth="2.6" />
      </symbol>
    </>
  );
}

export function ArtNouveau({ card }: P) {
  return (
    <div className="sk sk-artnouveau">
      <Win x={0} y={0} w={220} h={FOOT + 4} className="an-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#an-mosaic" />
      </Layer>
      {TILES.spark.map((d, i) => (
        <Layer key={i} className="an-spark">
          <path d={d} fill="#fffbe0" />
        </Layer>
      ))}
      <b className="an-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </b>
      <div className="an-name fr-line" style={{ fontSize: fit(card.name, 2, 13, 1.1) }}>
        {card.name}
      </div>
      <div className="an-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
