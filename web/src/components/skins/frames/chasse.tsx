import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./chasse.css";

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
//   - le haut : rais du soleil du matin depuis le coin gauche, pollen qui
//     flotte dans la lumiere, et deux branches de forsythia hors du point
//     (le buisson du jardin) dans les coins du haut ;
//   - le nom en lettres de chocolat au lait moule, liseré creme.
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
/** Pollen dans la lumiere : x, y, rayon */
const POLLEN: [number, number, number][] = [
  [40, 40, 1.1], [62, 26, 0.8], [86, 54, 1], [118, 30, 0.7], [150, 48, 0.9], [176, 22, 0.8], [52, 78, 0.7], [104, 70, 0.9], [196, 64, 0.7], [30, 104, 0.8],
];
/** Branches de forsythia floues dans les coins du haut : tige (points), fleurs le long */
const SPRIGS: { d: string; f: [number, number, number][] }[] = [
  {
    d: "M-6 -4 Q24 10 44 4 Q60 0 74 -6",
    f: [[4, 0, 1.3], [14, 6, 1.1], [24, 7, 1.4], [34, 6, 1], [44, 4, 1.3], [54, 2, 1.1], [64, -1, 1.2], [10, -4, 1], [30, 1, 1.1], [48, -3, 0.9]],
  },
  {
    d: "M228 30 Q206 22 190 6 Q182 -2 170 -6",
    f: [[224, 26, 1.3], [214, 22, 1.1], [204, 16, 1.4], [196, 9, 1], [188, 4, 1.2], [180, -1, 1.1], [218, 32, 0.9], [200, 22, 1]],
  },
];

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

/** Paquerettes dans l'herbe du fond : x, y, taille */
const DAISIES: [number, number, number][] = [
  [12, 170, 1], [30, 236, 0.8], [206, 150, 1.1], [192, 230, 0.85], [6, 262, 0.9], [216, 200, 0.8], [20, 120, 0.8],
];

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
      <linearGradient id="eh-forsy" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#e8a400"], [0.5, "#ffd23a"], [1, "#fff2a0"]]} />
      </linearGradient>
      <linearGradient id="eh-shaft" gradientUnits="userSpaceOnUse" x1="14" y1="10" x2="180" y2="200">
        <Stops s={[[0, "rgba(255,246,200,0.95)"], [0.35, "rgba(255,236,170,0.5)"], [1, "rgba(255,230,160,0)"]]} />
      </linearGradient>
      <radialGradient id="eh-sun" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,248,214,0.95)"], [0.3, "rgba(255,236,170,0.5)"], [0.7, "rgba(255,220,140,0.12)"], [1, "rgba(255,220,140,0)"]]} />
      </radialGradient>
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
        {POLLEN.map(([x, y, r], i) => (
          <circle key={i} className="eh-pollen" cx={x} cy={y} r={r} fill="#fff6cc" style={{ "--i": i } as CSSProperties} />
        ))}
      </Layer>
      {/* Le buisson de forsythia du jardin, hors du point, dans les coins du haut */}
      <Layer className="eh-bush">
        {SPRIGS.map((s, k) => (
          <g key={k} transform={k ? "translate(220 4) scale(1.9) translate(-220 0)" : "translate(0 4) scale(1.9)"}>
          <g className="eh-sprig" style={{ transformOrigin: k ? "228px 30px" : "-6px -4px" }}>
            <path d={s.d} fill="none" stroke="#6a4a26" strokeWidth="2" strokeLinecap="round" />
            {s.f.map(([x, y, sc], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 47) % 360}) scale(${sc})`}>
                {[0, 90, 180, 270].map((a) => (
                  <path key={a} d="M0 0 C-2.8 -2 -2.6 -6.8 0 -7.6 C2.6 -6.8 2.8 -2 0 0 Z" fill="url(#eh-forsy)" transform={`rotate(${a + 20})`} />
                ))}
                <circle r="0.9" fill="#c88600" />
              </g>
            ))}
          </g>
          </g>
        ))}
      </Layer>
      <i className="eh-shade" />
      <Layer className="eh-field">
        <g className="eh-rise">{blades(BACK, (b) => `url(#eh-grass-${b.c})`)}</g>
        {DAISIES.map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`} className="eh-daisy">
            <path d="M0 0 V22" stroke="#3e8a22" strokeWidth="0.9" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
              <ellipse key={a} cx="0" cy="-2.6" rx="0.9" ry="2.4" fill="#fff" stroke="#e6dccc" strokeWidth="0.2" transform={`rotate(${a})`} />
            ))}
            <circle r="1.4" fill="#ffcc1e" />
          </g>
        ))}
        {/* le lapin : ses oreilles sortent des hautes herbes */}
        <g transform="translate(22 214)">
          <g className="eh-ears">
            <path d="M-4 0 C-8 -10 -7 -22 -3 -26 C0 -22 0 -10 -1 0 Z" fill="url(#eh-fur)" />
            <path d="M-3.6 -3 C-6 -11 -5.6 -19 -3.2 -22.5 C-1.6 -19 -1.4 -11 -2 -3 Z" fill="#f2a8b8" />
            <path d="M2 0 C3 -11 6 -22 11 -24 C12 -19 8 -9 4 0 Z" fill="url(#eh-fur)" />
            <path d="M3 -3 C4 -10 6.6 -18 9.6 -20.4 C9.8 -16 7.4 -9 4.6 -3 Z" fill="#f2a8b8" />
          </g>
        </g>
        <g className="eh-rise">{blades(MID, (b) => `url(#eh-grass-${b.c})`)}</g>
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
