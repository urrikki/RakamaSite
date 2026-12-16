import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./chasse-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques ». Version 7 (2026-12-15) : la chasse aux oeufs.
// Les versions 5 et 6 pendaient les oeufs a un arbre : « ca n'a aucun sens »
// (Urrikki). Retour a sa planche de tendance : le chocolat, les oeufs, le
// lapin, et dehors, dans l'herbe, ou on cache les oeufs ; les decors peints.
// Idee : le perso vu au ras de l'herbe, un matin de Paques, pendant la chasse
// aux oeufs. Construction (pas de cadre, pas d'arbre) :
//   - la prairie : herbe en trois plans, haute sur les cotes, basse sous le
//     visage ; quelques paquerettes ; le plan de devant est flou ;
//   - les oeufs caches : peints a la main et en chocolat sous papier d'alu,
//     a moitie dans l'herbe, en bas a droite et dans les hautes herbes des cotes ;
//     le rang est ecrit sur le gros oeuf en alu dore ;
//   - le lapin : ses oreilles sortent des hautes herbes de temps en temps ;
//   - la lumiere : soleil doux en haut a gauche ; le nom en bas a gauche, sur
//     l'ombre de l'herbe.
// Animations :
//   - entree : l'herbe se dresse, les oeufs sortent de l'herbe un a un ;
//   - boucle : l'herbe ondule, un oeuf remue toutes les quelques secondes,
//     les oreilles du lapin sortent, tournent et redescendent ;
//   - survol : coup de vent dans l'herbe, l'oeuf dore brille.
// Version 8 (Urrikki : « un peu vide en haut, et mets le prenom en chocolat ») :
//   - le haut : rais du soleil du matin depuis le coin gauche ;
//   - le nom en lettres de chocolat au lait moule, liseré creme.
// Version 9 (Urrikki : « pourquoi des fleurs en haut ? aucun rapport avec
// Paques ») : fleurs, pollen et paquerettes retires. Le haut prend les
// cloches de Paques, celles qui reviennent de Rome et laissent tomber les
// oeufs dans les jardins : une grande cloche doree, enrubannee, vole en haut
// a droite en se balancant ; une petite traverse le haut a gauche toutes les
// 12 s et lache un oeuf, qui tombe dans l'herbe.
// Version 11 (Urrikki, apres l'oeuf en sucre « horrible » : « l'ancienne idee
// n'etait pas mauvaise ; en dessous l'herbe, un jardin, des oeufs ; au-dessus
// du chocolat qui fond un peu sur le cote, une bordure fine, surtout pas
// rectangulaire ; a droite il descend tres loin, a gauche pas trop ; et un
// lapin qui passe de temps en temps ») :
//   - cloches retirees ; en haut, une coulee de chocolat au lait fine, au bord
//     ondule, avec des gouttes de longueurs inegales, courtes au-dessus du
//     visage ; a droite elle descend jusqu'au bas de l'image, a gauche elle
//     s'arrete vite ; une goutte se detache de temps en temps ;
//   - le lapin traverse le jardin en sautant toutes les 14 s, dans l'herbe ;
//     au survol, il repasse.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Rais du soleil, du coin haut gauche vers le bas a droite */
const SUN: [number, number] = [14, 10];
const SHAFTS = [[-10, 9], [2, 6], [12, 11], [26, 7], [38, 5]].map(([off, w]) => {
  const a = ((40 + off * 0.7) * Math.PI) / 180;
  const L = 300;
  const n: [number, number] = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
  const e: [number, number] = [SUN[0] + Math.cos(a) * L, SUN[1] + Math.sin(a) * L];
  return `M${SUN[0]} ${SUN[1]} L${(e[0] + n[0] * w * 2.4).toFixed(1)} ${(e[1] + n[1] * w * 2.4).toFixed(1)} L${(e[0] - n[0] * w).toFixed(1)} ${(e[1] - n[1] * w).toFixed(1)} Z`;
});
const f2 = (n: number) => n.toFixed(2);

/** Contour d'oeuf (plus etroit en haut), centre en 0, demi-hauteur 13, demi-largeur 10 */
const EGG_D = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const x = 10 * Math.sin(t) * (1 - 0.16 * Math.cos(t));
    const y = -13 * Math.cos(t);
    pts.push(`${f2(x)} ${f2(y)}`);
  }
  return `M${pts.join(" L")} Z`;
})();
const zig = (y: number, h: number, n: number) => {
  let d = `M-12 ${y}`;
  for (let i = 0; i < n; i++) d += ` L${f2(-12 + (24 * (i + 0.5)) / n)} ${y - h} L${f2(-12 + (24 * (i + 1)) / n)} ${y}`;
  return d;
};
/** Motifs peints : fond, puis decor ; palette de printemps (rose, jaune, bleu ciel, blanc) */
const EGG_PAINT: { base: [string, string]; deco: ReactElement }[] = [
  {
    base: ["#ffd1e0", "#f07aa4"],
    deco: (
      <>
        <path d={zig(1, 4, 6)} fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        <path d={zig(7, 4, 6)} fill="none" stroke="#ffd84a" strokeWidth="1.4" strokeLinejoin="round" />
        {[-6, 0, 6].map((x) => (
          <circle key={x} cx={x} cy={-7} r="1.3" fill="#fff" />
        ))}
      </>
    ),
  },
  {
    base: ["#d4ecff", "#6fb2ee"],
    deco: (
      <>
        <rect x="-12" y="-4" width="24" height="2.2" fill="#fff" />
        <rect x="-12" y="2.2" width="24" height="2.2" fill="#fff" />
        {[-7, -3.5, 0, 3.5, 7].map((x) => (
          <circle key={x} cx={x} cy={-0.9} r="0.9" fill="#f07aa4" />
        ))}
      </>
    ),
  },
  {
    base: ["#fff3b0", "#f2c230"],
    deco: (
      <>
        {[-10, -4, 2, 8].map((x) => (
          <path key={x} d={`M${x} -14 L${x + 4} -14 L${x - 6} 14 L${x - 10} 14 Z`} fill="#f9a0bf" opacity="0.9" />
        ))}
      </>
    ),
  },
  {
    base: ["#ffffff", "#e8e2f4"],
    deco: (
      <>
        <path d={`${zig(-5, 3.4, 7)} L12 -14 L-12 -14 Z`} fill="#6fb2ee" />
        <path d={`${zig(5, -3.4, 7)} L12 14 L-12 14 Z`} fill="#6fb2ee" />
        <rect x="-12" y="-1.6" width="24" height="3.2" fill="#f07aa4" opacity="0.9" />
      </>
    ),
  },
  {
    base: ["#e6f8d2", "#8fd06a"],
    deco: (
      <>
        {[
          [-4, -6],
          [4, -2],
          [-3, 4],
          [5, 8],
          [-6, 9],
        ].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-1.3" rx="0.9" ry="1.3" fill="#fff" transform={`rotate(${a})`} />
            ))}
            <circle r="0.7" fill="#ffd84a" />
          </g>
        ))}
      </>
    ),
  },
];

/** Cloche de Paques, centre en 0 : corps evase, bord, battant */

/** Brins d'herbe : plus hauts sur les cotes, bas au centre (sous le visage) */
type Blade = { d: string; c: number; t: number; dl: number };
function meadow(seed: number, n: number, base: number, hSide: number, hMid: number, w0: number): Blade[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = -8 + r() * 236;
    const side = Math.pow(Math.min(1, Math.abs(x - 110) / 104), 2.4);
    const h = (hMid + (hSide - hMid) * side) * (0.65 + r() * 0.55);
    const lean = (x < 110 ? 1 : -1) * r() * 10 + (r() - 0.5) * 8;
    const w = w0 * (0.7 + r() * 0.6);
    const by = base + r() * 8;
    return {
      d: `M${f2(x - w / 2)} ${f2(by)} Q${f2(x + lean * 0.25)} ${f2(by - h * 0.6)} ${f2(x + lean)} ${f2(by - h)} Q${f2(x + lean * 0.25 + w * 0.25)} ${f2(by - h * 0.55)} ${f2(x + w / 2)} ${f2(by)} Z`,
      c: Math.floor(r() * 3),
      t: 3.2 + r() * 2.6,
      dl: -r() * 5,
    };
  });
}
const BACK = meadow(11, 110, 300, 190, 32, 3.2);
const MID = meadow(23, 80, 308, 130, 26, 4);
const FRONT = meadow(37, 30, 318, 96, 18, 7);

/** Oeufs caches : x, y, taille, rotation, motif (index peint) ou alu, retard d'apparition */
type Hid = { x: number; y: number; s: number; a: number; m: number | "gold" | "blue" | "pink"; d: number };
const NEST: Hid[] = [
  { x: 172, y: 292, s: 1.05, a: -16, m: 1, d: 0.9 },
  { x: 214, y: 296, s: 1.1, a: 22, m: "blue", d: 1.15 },
  { x: 156, y: 306, s: 0.9, a: 64, m: 3, d: 1.3 },
  { x: 14, y: 196, s: 1, a: 12, m: "pink", d: 1.45 },
  { x: 208, y: 180, s: 0.95, a: -10, m: 0, d: 1.6 },
];
/** Le gros oeuf en alu dore, qui porte le rang */
const GOLD = { x: 194, y: 276, s: 1.75, a: 8 };

const FOIL: Record<"gold" | "blue" | "pink", string[]> = {
  gold: ["#fff6c0", "#f2c33a", "#fff0a0", "#c88a10", "#f6d264", "#8a5a06"],
  blue: ["#e6f4ff", "#4aa0ee", "#bfe2ff", "#1e62b8", "#7ec0f6", "#0e3a78"],
  pink: ["#ffe6f0", "#f0609a", "#ffc4dc", "#b82a66", "#f79cc0", "#6e0e36"],
};

/** Lissage d'une suite de points (Catmull-Rom vers Bezier) */
function smooth(pts: [number, number][], closed: boolean): string {
  const n = pts.length;
  const p = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += ` C${f2(b[0] + (c[0] - a[0]) / 6)} ${f2(b[1] + (c[1] - a[1]) / 6)} ${f2(c[0] - (e[0] - b[0]) / 6)} ${f2(c[1] - (e[1] - b[1]) / 6)} ${f2(c[0])} ${f2(c[1])}`;
  }
  return closed ? d + " Z" : d;
}
/** Coulee de chocolat : bord ondule en haut, gouttes, longue coulee a droite, courte a gauche */
const DRIPS: [number, number, number][] = [
  // x, longueur, largeur ; courtes au-dessus du visage
  [196, 34, 6.5], [176, 14, 5], [156, 22, 5.5], [134, 9, 4.5], [112, 13, 5], [90, 8, 4.5], [70, 18, 5], [46, 26, 6], [30, 11, 5],
];
const RIGHT_END = 238;
const LEFT_END = 58;
const edge = (x: number) => 7 + 1.6 * Math.sin(x / 11) + 0.8 * Math.sin(x / 4.3);
const { CHOCO, CHOCO_GLOSS, DRIP_TIPS, DROP } = (() => {
  const pts: [number, number][] = [];
  const tips: [number, number][] = [];
  // bord droit : de haut en bas a l'exterieur, puis remonte par le bord interieur ondule
  pts.push([224, -4], [224, RIGHT_END - 6]);
  for (let a = 0; a <= 4; a++) pts.push([216 + 4 * Math.cos((a / 4) * Math.PI), RIGHT_END + 4 * Math.sin((a / 4) * Math.PI)]);
  tips.push([216, RIGHT_END + 4]);
  for (let y = RIGHT_END - 8; y > 16; y -= 6) pts.push([211 + (y / RIGHT_END) * 4 - 2.6 * Math.sin(y / 14) - 1.3 * Math.sin(y / 5.3) - (y < 50 ? (50 - y) / 6 : 0), y]);
  // bord du haut, de droite a gauche, avec les gouttes
  for (let x = 204; x > 12; x -= 2) {
    const drip = DRIPS.find(([dx]) => Math.abs(dx - x) < 1);
    const y0 = edge(x);
    if (drip) {
      const [dx, len, w] = drip;
      const r = w / 2;
      pts.push([dx + r + 0.6, y0], [dx + r * 0.8, y0 + len * 0.6], [dx + r, y0 + len]);
      pts.push([dx, y0 + len + r * 0.9], [dx - r, y0 + len]);
      pts.push([dx - r * 0.8, y0 + len * 0.6], [dx - r - 0.6, y0]);
      tips.push([dx, y0 + len + r * 0.9]);
    } else if (x % 6 === 0) pts.push([x, y0]);
  }
  // bord gauche : courte coulee
  for (let y = 16; y < LEFT_END - 6; y += 10) pts.push([7 + 1.5 * Math.sin(y / 7), y]);
  for (let a = 0; a <= 4; a++) pts.push([4.5 - 3.2 * Math.cos((a / 4) * Math.PI), LEFT_END + 3 * Math.sin((a / 4) * Math.PI) * -1 + 3]);
  tips.push([4.5, LEFT_END + 3]);
  pts.push([-4, LEFT_END - 4], [-4, -4]);
  const gloss = smooth(
    Array.from({ length: 22 }, (_, i) => {
      const x = 14 + i * 9;
      return [x, 3 + 0.8 * Math.sin(x / 11)] as [number, number];
    }),
    false,
  );
  const side = smooth(Array.from({ length: 18 }, (_, i) => { const y = 20 + i * 12; return [218 - 0.8 * Math.sin(y / 14), y] as [number, number]; }), false);
  return { CHOCO: smooth(pts, true), CHOCO_GLOSS: gloss + " " + side, DRIP_TIPS: tips, DROP: [196, edge(196) + 34 + 3] as [number, number] };
})();

/** Le lapin, de profil, tourne vers la droite */
function Bunny() {
  return (
    <>
      <ellipse cx="6" cy="-16" rx="2.4" ry="8" transform="rotate(-22 6 -16)" fill="url(#eh-fur)" />
      <ellipse cx="10" cy="-16" rx="2.4" ry="8.4" transform="rotate(-10 10 -16)" fill="url(#eh-fur)" />
      <ellipse cx="10.2" cy="-16.5" rx="1.1" ry="6" transform="rotate(-10 10.2 -16.5)" fill="#f2a8b8" />
      <ellipse cx="-4" cy="0" rx="12" ry="8.5" fill="url(#eh-fur)" />
      <ellipse cx="-8" cy="2" rx="7.5" ry="6.8" fill="#9a7656" />
      <ellipse cx="9" cy="-5" rx="6.4" ry="5.4" fill="url(#eh-fur)" />
      <ellipse cx="7" cy="6.6" rx="3.4" ry="1.6" fill="#7a5a40" />
      <ellipse cx="-12" cy="7.4" rx="5" ry="1.8" fill="#6a4c34" />
      <circle cx="-15.5" cy="-2" r="3.2" fill="#fffaf2" />
      <circle cx="11.6" cy="-6.4" r="1.05" fill="#1a1008" />
      <circle cx="11.9" cy="-6.7" r="0.35" fill="#fff" />
      <circle cx="15.2" cy="-4" r="0.8" fill="#e88a9a" />
    </>
  );
}

export function ChasseDefs(): ReactElement {
  return (
    <>
      {(Object.keys(FOIL) as (keyof typeof FOIL)[]).map((k) => (
        <linearGradient key={k} id={`eh-foil-${k}`} x1="0" y1="0" x2="1" y2="1">
          <Stops s={FOIL[k].map((c, i) => [[0, 0.2, 0.38, 0.55, 0.72, 1][i], c])} />
        </linearGradient>
      ))}
      {[
        ["#2a6e18", "#86cc4c"],
        ["#357e1e", "#a2dc60"],
        ["#205e14", "#6cb63e"],
      ].map(([a, b], i) => (
        <linearGradient key={i} id={`eh-grass-${i}`} x1="0" y1="1" x2="0" y2="0">
          <Stops s={[[0, a], [1, b]]} />
        </linearGradient>
      ))}
      <linearGradient id="eh-grass-front" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#143e0c"], [1, "#3e8a22"]]} />
      </linearGradient>
      <linearGradient id="eh-shaft" gradientUnits="userSpaceOnUse" x1="14" y1="10" x2="180" y2="200">
        <Stops s={[[0, "rgba(255,246,200,0.95)"], [0.35, "rgba(255,236,170,0.5)"], [1, "rgba(255,230,160,0)"]]} />
      </linearGradient>
      <radialGradient id="eh-sun" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,248,214,0.95)"], [0.3, "rgba(255,236,170,0.5)"], [0.7, "rgba(255,220,140,0.12)"], [1, "rgba(255,220,140,0)"]]} />
      </radialGradient>
      <linearGradient id="eh-choco" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="40" y2="60" spreadMethod="reflect">
        <Stops s={[[0, "#8a4a1e"], [0.35, "#6a3412"], [0.6, "#a8683a"], [1, "#5a2a0c"]]} />
      </linearGradient>
      <linearGradient id="eh-fur" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#8a6a4e"], [0.5, "#c9a886"], [1, "#7a5a40"]]} />
      </linearGradient>
      <clipPath id="eh-egg-clip">
        <path d={EGG_D} />
      </clipPath>
      {EGG_PAINT.map((e, i) => (
        <radialGradient key={i} id={`eh-egg-${i}`} cx="0.36" cy="0.32" r="0.8">
          <Stops s={[[0, "#ffffff"], [0.25, e.base[0]], [0.85, e.base[1]], [1, e.base[1]]]} />
        </radialGradient>
      ))}
      <radialGradient id="eh-egg-shade" cx="0.36" cy="0.3" r="0.85">
        <Stops s={[[0, "rgba(255,255,255,0.55)"], [0.3, "rgba(255,255,255,0)"], [0.75, "rgba(30,50,20,0)"], [1, "rgba(30,50,20,0.35)"]]} />
      </radialGradient>
    </>
  );
}

/** Un oeuf pose dans l'herbe, peint ou en papier d'alu */
function Egg({ m, rank }: { m: Hid["m"]; rank?: string }) {
  return (
    <>
      <ellipse cx="1" cy="12" rx="9" ry="2.6" fill="#0e2a08" opacity="0.35" />
      {typeof m === "number" ? (
        <>
          <path d={EGG_D} fill={`url(#eh-egg-${m})`} />
          <g clipPath="url(#eh-egg-clip)">{EGG_PAINT[m].deco}</g>
        </>
      ) : (
        <>
          <path d={EGG_D} fill={`url(#eh-foil-${m})`} />
          {/* plis du papier d'alu */}
          <path d="M-8 -6 L-3 -2 L-6 3 M2 -10 L4 -4 L0 1 L5 6 M-4 8 L1 5 L6 10 M-9 2 L-5 6" fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.6" />
          <path d="M-7 -5 L-2 -1 M3 -9 L5 -3 M0 2 L5 7" fill="none" stroke="#000" strokeWidth="0.4" opacity="0.22" />
        </>
      )}
      <path d={EGG_D} fill="url(#eh-egg-shade)" />
      <ellipse cx="-3.6" cy="-6" rx="1.6" ry="3.4" fill="#fff" opacity="0.65" transform="rotate(18 -3.6 -6)" />
      {rank && (
        <text y="2" textAnchor="middle" fontFamily="Sora" fontWeight="800" fontSize={rank.length > 4 ? 4.4 : 5.6} fill="#6a3e02" stroke="#fff6c8" strokeWidth="0.7" paintOrder="stroke">
          {rank}
        </text>
      )}
    </>
  );
}

const blades = (list: Blade[], fill: (b: Blade) => string) =>
  list.map((b, i) => (
    <path key={i} className="eh-blade" d={b.d} fill={fill(b)} style={{ "--t": `${b.t.toFixed(1)}s`, "--d": `${b.dl.toFixed(1)}s` } as CSSProperties} />
  ));

export function Chasse({ card, day }: P) {
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-eh">
      <Win x={0} y={0} w={220} h={307} className="eh-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="eh-morning" />
      <Layer className="eh-light">
        <g className="eh-shafts">
          {SHAFTS.map((d, i) => (
            <path key={i} d={d} fill="url(#eh-shaft)" />
          ))}
        </g>
        <circle cx={SUN[0]} cy={SUN[1]} r="96" fill="url(#eh-sun)" />
      </Layer>
      <i className="eh-shade" />
      <Layer className="eh-field">
        <g className="eh-rise">{blades(BACK, (b) => `url(#eh-grass-${b.c})`)}</g>
        <g className="eh-rise">{blades(MID, (b) => `url(#eh-grass-${b.c})`)}</g>
        {/* le lapin traverse le jardin en sautant */}
        <g className="eh-run">
          <g className="eh-hop">
            <g transform="scale(1.7)">
              <Bunny />
            </g>
          </g>
        </g>
        {NEST.map((e, i) => (
          <g key={i} transform={`translate(${e.x} ${e.y}) rotate(${e.a}) scale(${e.s})`}>
            <g className={`eh-egg ${i === 0 || i === 3 ? "eh-wobble" : ""}`} style={{ "--d": `${e.d}s`, "--w": `${4 + i * 1.7}s` } as CSSProperties}>
              <Egg m={e.m} />
            </g>
          </g>
        ))}
        <g transform={`translate(${GOLD.x} ${GOLD.y}) rotate(${GOLD.a}) scale(${GOLD.s})`}>
          <g className="eh-egg eh-gold" style={{ "--d": "0.7s" } as CSSProperties}>
            <Egg m="gold" rank={rank} />
            <path className="eh-glint" d="M-6 -9 L-5 -6 L-2 -5 L-5 -4 L-6 -1 L-7 -4 L-10 -5 L-7 -6 Z" fill="#fff" />
          </g>
        </g>
      </Layer>
      {/* Herbe de premier plan, floue */}
      <Layer className="eh-front">
        <g className="eh-rise">{blades(FRONT, () => "url(#eh-grass-front)")}</g>
      </Layer>
      {/* la coulee de chocolat, en haut et sur les cotes */}
      <Layer className="eh-choco">
        <path d={CHOCO} fill="url(#eh-choco)" />
        <path d={CHOCO_GLOSS} fill="none" stroke="#e8b48a" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
        {DRIP_TIPS.map(([x, y], i) => (
          <ellipse key={i} cx={x - 1} cy={y - 2.2} rx="0.9" ry="1.4" fill="#f6d2b0" opacity="0.75" />
        ))}
        <g className="eh-drip">
          <path d="M0 -3.4 C1.6 -1 2.4 0.6 2.4 1.6 C2.4 3 1.3 3.8 0 3.8 C-1.3 3.8 -2.4 3 -2.4 1.6 C-2.4 0.6 -1.6 -1 0 -3.4 Z" fill="url(#eh-choco)" transform={`translate(${DROP[0]} ${DROP[1]})`} />
        </g>
      </Layer>
      <div className="eh-txt">
        <div className="eh-name fr-line" style={{ fontSize: fit(card.name, 1.9, 12, 1) }}>
          {card.name}
        </div>
        <div className="eh-anime fr-line">
          {card.anime || "—"} · jour {day}
        </div>
      </div>
    </div>
  );
}
