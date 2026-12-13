import type { ReactElement, ReactNode } from "react";
import { BOTTOM, CX, archPath, archPoints, cuspedPath, outlinePoints, wave, type Sample } from "./geometry";

// ─────────────────────────────────────────────────────────────
// Cadres gothiques des cartes normales : une niche de cathedrale.
// Le perso est sous un arc brise ; les ecoincons portent le verre et
// le metal. La rarete change la GEOMETRIE (redents, crochets, fleuron,
// pinacles, rosaces, phylactere), pas seulement la couleur.
// Chaque cadre est dessine UNE fois (<symbol>) puis reutilise par chaque
// carte avec <use> : 1 000 cartes ne dupliquent ni chemins ni degrades.
// Repere : viewBox 0 0 220 307 (22em x 30.7em, 10 unites = 1em).
// ─────────────────────────────────────────────────────────────

// NOIR : la semaine Gothique des evenements (fer noirci, verre bleu de Chartres,
// argent), meme structure que le MYTH mais sans cierges ; losanges marques
export type Tier = "C" | "R" | "SR" | "SSR" | "UR" | "MYTH" | "NOIR";
const TIERS: Tier[] = ["C", "R", "SR", "SSR", "UR", "MYTH", "NOIR"];
const LVL: Record<Tier, number> = { C: 0, R: 1, SR: 2, SSR: 3, UR: 4, MYTH: 5, NOIR: 5 };

type Stops = [number, string][];
type Look = {
  /** matiere de la bordure, degrade a 115 degres */
  mat: Stops;
  clair: string;
  profond: string;
  /** fond du champ : uni, ou radial [centre, bord] */
  field: string | [string, string];
  grain: number;
  lozenge?: string;
  /** verre : reflet, couleur, ombre, fond */
  glass?: [string, string, string, string];
  /** second verre, alterne (lapis de l'UR) */
  glass2?: [string, string, string, string];
  glow?: [string, number];
  enamel: string;
  plate: string[];
  plateEdge: string;
  gem: [string, string, string];
};

const GOLD: Stops = [
  [0, "#4a2e08"],
  [0.12, "#a8761f"],
  [0.24, "#f6dc8a"],
  [0.28, "#fff6d6"],
  [0.4, "#c9952f"],
  [0.55, "#7a5212"],
  [0.7, "#e8c063"],
  [0.76, "#fff0bf"],
  [0.88, "#9c6a1a"],
  [1, "#4a2e08"],
];

const LOOK: Record<Tier, Look> = {
  // Ardoise taillee
  C: {
    mat: [
      [0, "#2a2e34"],
      [0.18, "#4a5058"],
      [0.32, "#6e767f"],
      [0.5, "#3a3f46"],
      [0.68, "#5a616a"],
      [0.84, "#2c3036"],
      [1, "#454b53"],
    ],
    clair: "#a9b0b8",
    profond: "#121418",
    field: "#1d2025",
    grain: 0.16,
    enamel: "#121418",
    plate: ["#2e3238", "#24282d"],
    plateEdge: "#6b737d",
    gem: ["#eef2f6", "#9aa3ad", "#3e464f"],
  },
  // Bronze vert-de-gris
  R: {
    mat: [
      [0, "#1d2b22"],
      [0.16, "#4d6b55"],
      [0.3, "#9cc5a4"],
      [0.46, "#3e5e49"],
      [0.62, "#6f9a7c"],
      [0.8, "#23362a"],
      [0.92, "#8a6a48"],
      [1, "#2a3d30"],
    ],
    clair: "#9cc5a4",
    profond: "#08100b",
    field: "#0f1813",
    grain: 0.12,
    glass: ["#7dffb9", "#2ed47a", "#0f5a34", "#072a18"],
    glow: ["#2ed47a", 0.45],
    enamel: "#0b140f",
    plate: ["#1b2a20", "#131e17"],
    plateEdge: "#7fae8f",
    gem: ["#d2ffe1", "#2ed47a", "#0c4d29"],
  },
  // Argent et saphir
  SR: {
    mat: [
      [0, "#3b4352"],
      [0.15, "#9aa5b5"],
      [0.28, "#f2f6fb"],
      [0.42, "#7d8898"],
      [0.58, "#d5dde8"],
      [0.76, "#4a5363"],
      [0.9, "#b9c3d1"],
      [1, "#3b4352"],
    ],
    clair: "#e6ecf5",
    profond: "#070b14",
    field: "#0b1222",
    grain: 0.1,
    glass: ["#bfe3ff", "#2f9bff", "#0e3f8f", "#061a3d"],
    glow: ["#2f9bff", 0.5],
    enamel: "#08101f",
    plate: ["#122040", "#0b1428"],
    plateEdge: "#c9d2e0",
    gem: ["#d6ebff", "#2f9bff", "#0b3370"],
  },
  // Argent noirci, amethyste, velours
  SSR: {
    mat: [
      [0, "#1e1a26"],
      [0.16, "#5c5468"],
      [0.29, "#d9cfe6"],
      [0.44, "#4a4256"],
      [0.6, "#a497b5"],
      [0.78, "#2a2433"],
      [0.92, "#8a7d9c"],
      [1, "#1e1a26"],
    ],
    clair: "#d9cfe6",
    profond: "#0a0810",
    field: ["#2a1440", "#0d0614"],
    grain: 0.09,
    glass: ["#f0d2ff", "#b44cff", "#5a1a8f", "#1f0636"],
    glow: ["#b44cff", 0.55],
    enamel: "#14081e",
    plate: ["#2a0f3d", "#1a0828"],
    plateEdge: "#cfc4dc",
    gem: ["#f3dcff", "#b44cff", "#41106e"],
  },
  // Or a la feuille
  UR: {
    mat: GOLD,
    clair: "#fff0bf",
    profond: "#1e1303",
    field: "#140e05",
    grain: 0.08,
    lozenge: "#4a3612",
    glass: ["#ff8a7a", "#c81d3a", "#5c0716", "#2a0309"],
    glass2: ["#9fc0ff", "#2546a8", "#0b1640", "#050a20"],
    glow: ["#ffc93c", 0.55],
    enamel: "#120d08",
    plate: ["#1a130b", "#0c0905"],
    plateEdge: "#e8c063",
    gem: ["#fff7d4", "#ffc93c", "#7a4e00"],
  },
  // Fer forge, verre de sang, or
  MYTH: {
    mat: [
      [0, "#0d0a0b"],
      [0.2, "#2b2326"],
      [0.34, "#5d5053"],
      [0.5, "#1a1416"],
      [0.66, "#463a3d"],
      [0.82, "#120e0f"],
      [1, "#3a2f32"],
    ],
    clair: "#e8c063",
    profond: "#050304",
    field: ["#2a0610", "#0a0203"],
    grain: 0.08,
    lozenge: "#5a0f1e",
    glass: ["#ffd0d8", "#ff2d55", "#9c0a2a", "#2e0009"],
    glow: ["#ff2d55", 0.6],
    enamel: "#1a0408",
    plate: ["#3a0614", "#6b0d24", "#2a040e"],
    plateEdge: "#e8c063",
    gem: ["#ffd6de", "#ff2d55", "#5c0014"],
  },
  // Fer noirci, verre bleu de Chartres, argent
  NOIR: {
    mat: [
      [0, "#060608"],
      [0.18, "#1c1c22"],
      [0.32, "#46464f"],
      [0.48, "#101014"],
      [0.64, "#303039"],
      [0.82, "#0a0a0d"],
      [1, "#26262d"],
    ],
    clair: "#c9ccd6",
    profond: "#020203",
    field: ["#0c1530", "#020409"],
    grain: 0.1,
    lozenge: "#7d8fbd",
    glass: ["#dbe6ff", "#3a6cff", "#10287a", "#040c2a"],
    glow: ["#4a78ff", 0.5],
    enamel: "#05070d",
    plate: ["#0e1322", "#18213a", "#080b14"],
    plateEdge: "#c9ccd6",
    gem: ["#e6eeff", "#4a78ff", "#0c1f5c"],
  },
};

const LEAD = "#0b0e16";
const MIRROR = "translate(220 0) scale(-1 1)";

/** Metal des ornements : la matiere, sauf le MYTH (fer, ornements d'or) et le NOIR (fer, ornements d'argent) */
const orn = (t: Tier) => (t === "MYTH" ? "url(#gtm-UR)" : t === "NOIR" ? "url(#gtm-SR)" : `url(#gtm-${t})`);
/** Metal precieux des pieces hautes (ronce, volutes, phylactere) */
const accent = (t: Tier) => (t === "NOIR" ? "url(#gtm-SR)" : "url(#gtm-UR)");
const glassFill = (t: Tier, i = 0) => (LOOK[t].glass2 && i % 2 ? `url(#gtg2-${t})` : `url(#gtg-${t})`);

// Fenetre : simple (C, R) ou a redents (SR et plus)
const WIN_PLAIN = archPath(0, true);
const WIN_CUSPED = cuspedPath(6, 4.5, true);
const FIELD_RECT = "M10 10 H210 V297 H10 Z";
/** Zone des rayons de gloire : le champ au-dessus de la plaque (jamais derriere le texte) */
const GLORY_RECT = "M10 10 H210 V240 H10 Z";

// Fleur de lys heraldique (24 x 24) : petales lateraux larges et recourbes,
// pour qu'elle se lise comme une fleur, et pas comme une croix, en petit
export const FLEUR =
  "M12 1.5C14.6 4.4 14.8 8.6 13.2 12.6H10.8C9.2 8.6 9.4 4.4 12 1.5Z" +
  "M10.6 12.6C8.6 12.8 5.6 12 4.4 9.6 3.2 7.2 4.8 4.8 7 5.4 5.6 6.2 5.6 8.4 7.2 9.4 8.4 10.2 9.8 10.4 10.8 11Z" +
  "M13.4 12.6C15.4 12.8 18.4 12 19.6 9.6 20.8 7.2 19.2 4.8 17 5.4 18.4 6.2 18.4 8.4 16.8 9.4 15.6 10.2 14.2 10.4 13.2 11Z" +
  "M7.4 12.6H16.6V14.8H7.4Z" +
  "M10.9 14.8H13.1L12.7 17.6H11.3Z" +
  "M11 15.8C9.6 15.8 8 16.8 7.6 18.8 8.8 18 10 18 11.3 17.8Z" +
  "M13 15.8C14.4 15.8 16 16.8 16.4 18.8 15.2 18 14 18 12.7 17.8Z" +
  "M11.3 17.6L12 21.6 12.7 17.6Z";

// Grain de pierre : bruit rendu une seule fois en image, puis repete
const GRAIN =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='1.9 0 0 0 -.45  1.9 0 0 0 -.45  1.9 0 0 0 -.45  0 0 0 0 1'/></filter><rect width='96' height='96' filter='url(#n)'/></svg>",
  );

function Both({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform={MIRROR}>{children}</g>
    </>
  );
}

// ── Pieces

function Gem({ t, cx, cy, r }: { t: Tier; cx: number; cy: number; r: number }) {
  const pts = (rr: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as const;
    });
  const outer = pts(r);
  const table = pts(r * 0.48);
  return (
    <g>
      <polygon points={outer.map((p) => p.join(",")).join(" ")} fill={`url(#gtgem-${t})`} stroke={LEAD} strokeWidth="0.7" />
      {outer.map((p, i) => {
        const q = outer[(i + 1) % 8];
        const light = i % 2 === 0;
        return (
          <polygon
            key={i}
            points={`${cx},${cy} ${p.join(",")} ${q.join(",")}`}
            fill={light ? "#fff" : "#000"}
            opacity={i < 4 ? (light ? 0.2 : 0.08) : light ? 0.05 : 0.24}
          />
        );
      })}
      <polygon points={table.map((p) => p.join(",")).join(" ")} fill="#fff" opacity="0.16" />
      <circle cx={cx - r * 0.38} cy={cy - r * 0.4} r={r * 0.13} fill="#fff" opacity="0.92" />
    </g>
  );
}

/** Rose heraldique a 5 petales */
function Rose({ cx, cy, r, fill, edge }: { cx: number; cy: number; r: number; fill: string; edge: string }) {
  const lobes = (rr: number, dist: number, rot: number, f: string) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = rot + (i * 2 * Math.PI) / 5 - Math.PI / 2;
      return <circle key={i} cx={cx + dist * Math.cos(a)} cy={cy + dist * Math.sin(a)} r={rr} fill={f} stroke={edge} strokeWidth={r * 0.06} />;
    });
  return (
    <g>
      {/* sepales entre les petales */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = Math.PI / 5 + (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const x = cx + r * 0.98 * Math.cos(a);
        const y = cy + r * 0.98 * Math.sin(a);
        return <circle key={i} cx={x} cy={y} r={r * 0.16} fill={edge} />;
      })}
      {lobes(r * 0.44, r * 0.52, 0, fill)}
      {lobes(r * 0.27, r * 0.3, Math.PI / 5, fill)}
      <circle cx={cx} cy={cy} r={r * 0.2} fill={edge} />
      <circle cx={cx - r * 0.06} cy={cy - r * 0.06} r={r * 0.07} fill="#fff" opacity="0.7" />
    </g>
  );
}

/** Feuille enroulee (crochet) posee sur l'arc, tournee vers la pointe */
function Crocket({ p, fill, edge }: { p: Sample; fill: string; edge: string }) {
  return (
    <path
      d="M0 0 C0 2 1 3.6 3 4.2 C5 4.8 6 3.4 5 2.4 C4.2 1.6 3.2 2.3 3.7 3"
      transform={`matrix(${p.tx * 1.5} ${p.ty * 1.5} ${p.nx * 1.5} ${p.ny * 1.5} ${p.x} ${p.y})`}
      fill={fill}
      stroke={edge}
      strokeWidth="0.45"
      strokeLinejoin="round"
    />
  );
}

/** Lancette i sur n de la rosace : base sur le cercle interieur, pointe sur le cercle exterieur */
function lancet(cx: number, cy: number, i: number, n: number): string {
  const span = (2 * Math.PI) / n;
  const a0 = -Math.PI / 2 + i * span - span / 2;
  const a1 = a0 + span;
  const am = (a0 + a1) / 2;
  const P = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  const rIn = 13.6;
  return `M${P(rIn, a0)} A${rIn} ${rIn} 0 0 1 ${P(rIn, a1)} Q${P(18.6, a1 - span * 0.08)} ${P(19.3, am)} Q${P(18.6, a0 + span * 0.08)} ${P(rIn, a0)} Z`;
}

/** Disque de l'ecoincon : oculus du rang (gauche) ou sceau de rarete (droite) */
function Oculus({ t, cx, inner }: { t: Tier; cx: number; inner: "rank" | "gem" | "rose" }) {
  const L = LOOK[t];
  const lvl = LVL[t];
  const cy = 31;
  const petals = [0, 0, 4, 6, 8, 12][lvl];
  return (
    <g>
      {lvl >= 2 && <circle cx={cx} cy={cy} r="27" fill={`url(#gtw-${t})`} />}
      <circle cx={cx} cy={cy} r="20" fill={orn(t)} stroke={L.profond} strokeWidth="0.9" />
      {petals === 0 ? (
        // Pierre a double cercle incise
        <g fill="none">
          <circle cx={cx} cy={cy} r="17.6" stroke={L.profond} strokeWidth="0.9" opacity="0.85" />
          <circle cx={cx + 0.5} cy={cy + 0.5} r="17.6" stroke="#fff" strokeWidth="0.4" opacity="0.18" />
          <circle cx={cx} cy={cy} r="15.2" stroke={L.profond} strokeWidth="0.9" opacity="0.85" />
          <circle cx={cx + 0.5} cy={cy + 0.5} r="15.2" stroke="#fff" strokeWidth="0.4" opacity="0.18" />
        </g>
      ) : (
        // Rosace : lancettes de verre jointives, plomb continu
        <g>
          {Array.from({ length: petals }, (_, i) => (
            <path key={i} d={lancet(cx, cy, i, petals)} fill={glassFill(t, i)} stroke={LEAD} strokeWidth="1.2" strokeLinejoin="round" />
          ))}
          <circle cx={cx} cy={cy} r="19.3" fill="none" stroke={LEAD} strokeWidth="1.2" />
        </g>
      )}
      <circle cx={cx} cy={cy} r="13" fill={L.enamel} stroke={L.clair} strokeWidth="0.8" />
      {inner === "gem" && <Gem t={t} cx={cx} cy={cy} r={11} />}
      {inner === "rose" && <Rose cx={cx} cy={cy} r={11} fill={`url(#gtg-${t})`} edge={t === "NOIR" ? L.clair : "#e8c063"} />}
    </g>
  );
}

/** Trefle sous l'oculus : incise (C), ajoure sur verre (R et plus) */
function Trefoil({ t }: { t: Tier }) {
  const L = LOOK[t];
  const cx = 22;
  const cy = 67;
  const lobes = [-90, 30, 150].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: cx + 3.5 * Math.cos(a), y: cy + 3.5 * Math.sin(a) };
  });
  if (!L.glass) {
    return (
      <g fill="none">
        {lobes.map((p, i) => (
          <g key={i}>
            <circle cx={p.x + 0.6} cy={p.y + 0.6} r="3.2" stroke="#6b737d" strokeWidth="0.6" opacity="0.7" />
            <circle cx={p.x} cy={p.y} r="3.2" stroke="#0f1114" strokeWidth="1.2" />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r="11" fill={`url(#gtw-${t})`} />
      <circle cx={cx} cy={cy} r="8.6" fill={orn(t)} stroke={L.profond} strokeWidth="0.7" />
      {lobes.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.2" fill={glassFill(t, i)} stroke={LEAD} strokeWidth="0.9" />
      ))}
      <circle cx={cx} cy={cy} r="1.2" fill={orn(t)} stroke={LEAD} strokeWidth="0.5" />
    </g>
  );
}

/** Colonnette le long du piedroit gauche (SR et plus), chapiteau, pinacle (UR et plus) */
function Colonnette({ t }: { t: Tier }) {
  const L = LOOK[t];
  const lvl = LVL[t];
  const m = `url(#gtm-${t})`;
  const o = orn(t);
  return (
    <g>
      <rect x="10.5" y="132" width="5" height={BOTTOM - 132} fill={m} stroke={L.profond} strokeWidth="0.5" />
      <rect x="11.5" y="134" width="0.7" height={BOTTOM - 136} fill="#fff" opacity="0.35" />
      <rect x="14" y="134" width="0.6" height={BOTTOM - 136} fill="#000" opacity="0.35" />
      {/* chapiteau : tailloir et corbeille */}
      <path d="M9.6 124.4 H16.4 L15.3 132 H10.7 Z" fill={o} stroke={L.profond} strokeWidth="0.45" />
      <rect x="8.6" y="122" width="8.8" height="2.6" fill={o} stroke={L.profond} strokeWidth="0.45" />
      {lvl >= 3 && (
        // feuillage du chapiteau
        <g fill={o} stroke={L.profond} strokeWidth="0.35">
          <path d="M10.4 125 C8.4 126 8.2 128.6 9.8 129.4 C10.4 128.2 10.6 126.6 10.4 125 Z" />
          <path d="M15.6 125 C17.6 126 17.8 128.6 16.2 129.4 C15.6 128.2 15.4 126.6 15.6 125 Z" />
        </g>
      )}
      {lvl >= 4 && (
        // pinacle a crochets
        <g fill={o} stroke={L.profond} strokeWidth="0.4">
          <rect x="11" y="106" width="4" height="16" />
          <path d="M9.6 106.6 L13 89 L16.4 106.6 Z" />
          <circle cx="13" cy="87.4" r="1.6" />
          {[93, 97.5, 102].map((y, i) => {
            const hw = (3.4 * (y - 89)) / 17.6 + 0.8;
            return (
              <g key={i}>
                <circle cx={13 - hw} cy={y} r="0.95" />
                <circle cx={13 + hw} cy={y} r="0.95" />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

/** Ronce d'or le long de la colonnette (MYTH) : tige de 1 u, epine tous les 6 u */
function Briar({ t }: { t: Tier }) {
  const y0 = 234;
  const y1 = 134;
  const at = (y: number) => 13 + 3 * Math.sin((y0 - y) / 7.5);
  let d = "";
  for (let y = y0; y >= y1; y -= 1) d += `${y === y0 ? "M" : " L"}${at(y).toFixed(2)} ${y}`;
  const thorns = [];
  for (let k = 0, y = y0 - 3; y > y1 + 2; y -= 6, k++) {
    const x = at(y);
    const dx = at(y - 0.5) - at(y + 0.5);
    const len = Math.hypot(dx, -1);
    const tx = dx / len;
    const ty = -1 / len;
    const side = k % 2 ? 1 : -1;
    const nx = -ty * side;
    const ny = tx * side;
    thorns.push(
      <path
        key={k}
        d={`M${x - tx * 0.6} ${y - ty * 0.6} L${x + nx * 1.9} ${y + ny * 1.9} L${x + tx * 0.6} ${y + ty * 0.6} Z`}
        fill={accent(t)}
      />,
    );
  }
  return (
    <g>
      <path d={d} fill="none" stroke={t === "NOIR" ? "#000" : "#2a1806"} strokeWidth="1.6" opacity="0.6" />
      <path d={d} fill="none" stroke={accent(t)} strokeWidth="1" />
      {thorns}
    </g>
  );
}

/** Ferronnerie des ecoincons (MYTH) : volutes en S et en C */
function Volutes({ t }: { t: Tier }) {
  return (
    <g fill="none" stroke={`url(#gtm-${t})`} strokeWidth="1.6" strokeLinecap="round">
      <path d="M52.5 26 C55 18 62 13.5 70 13.5 C77 13.5 82 17 86.5 16 C89 15.4 89.5 12.4 87.4 12 C85.6 11.7 85 13.8 86.4 14.4" />
      <path d="M52.5 26 C51.8 28.6 54.4 30.2 56 28.6 C57 27.5 55.8 26.2 54.8 26.8" />
      <path d="M13.6 54 C11.6 64 11.6 78 14.6 88 C15.8 92 19.4 91.4 18.8 88.6 C18.4 86.8 16.2 87.2 16.4 88.8" />
      <g stroke={accent(t)} strokeWidth="0.5" opacity="0.8">
        <path d="M52.5 26 C55 18 62 13.5 70 13.5 C77 13.5 82 17 86.5 16" />
        <path d="M13.6 54 C11.6 64 11.6 78 14.6 88" />
      </g>
    </g>
  );
}

/** Cierge pose sur le rouleau du phylactere (MYTH) ; la flamme est en CSS */
function PlateCandle() {
  return (
    <g>
      <rect x="21.4" y="213" width="5.2" height="21" rx="0.8" fill="url(#gth-wax)" stroke="#6a5530" strokeWidth="0.4" />
      <path d="M21.4 214.4 q.65 3 1.3 0 q.65 5 1.3 0 q.65 2.4 1.3 0 q.65 3.6 1.3 0 v-1.4 h-5.2 z" fill="#fffaf0" />
      <line x1="24" y1="213" x2="24" y2="210.6" stroke="#2a1a0a" strokeWidth="0.7" strokeLinecap="round" />
      <path d="M19 234.6 h10 l-1.2 -1.8 h-7.6 z" fill="url(#gtm-UR)" stroke="#050304" strokeWidth="0.4" />
    </g>
  );
}

/** Plaque du nom, selon la rarete */
function Plate({ t }: { t: Tier }) {
  const L = LOOK[t];
  const lvl = LVL[t];
  const o = orn(t);
  if (lvl >= 4) {
    // Phylactere : bande, retours plus sombres, rouleaux d'or (d'argent en NOIR)
    const A = accent(t);
    return (
      <g>
        <Both>
          <path d="M14 238 H26 V266 H14 Z" fill="#000" opacity="0.35" />
          <path d="M15 236.4 H25 V264.6 H15 Z" fill={`url(#gtp-${t})`} stroke={A} strokeWidth="0.8" />
        </Both>
        <rect x="24" y="232" width="172" height="30" fill={`url(#gtp-${t})`} stroke={A} strokeWidth="1.2" />
        <path d="M24 234.6 H196 M24 259.4 H196" stroke={A} strokeWidth="0.7" />
        <path d="M26 233.2 H194" stroke="#fff" strokeWidth="0.5" opacity="0.18" />
        <Both>
          <ellipse cx="24" cy="247" rx="5" ry="15.6" fill={A} stroke="#1e1303" strokeWidth="0.6" />
          <ellipse cx="24.8" cy="247" rx="2.2" ry="12.8" fill="#000" opacity="0.28" />
          <path d="M22 233.6 C20.6 240 20.6 254 22 260.4" stroke="#fff" strokeWidth="0.6" fill="none" opacity="0.5" />
        </Both>
      </g>
    );
  }
  if (lvl >= 2) {
    // Bouts en accolade ; embouts d'argent (SSR)
    const d = "M28 230 H192 Q198 230 204 247 Q198 264 192 264 H28 Q22 264 16 247 Q22 230 28 230 Z";
    return (
      <g>
        <path d={d} fill={`url(#gtp-${t})`} stroke={o} strokeWidth="1.3" />
        <path d="M30 233 H190" stroke="#fff" strokeWidth="0.5" opacity="0.18" />
        {lvl >= 3 && (
          <Both>
            <path d="M16 247 Q20 239.6 27 237.6 L27 256.4 Q20 254.4 16 247 Z" fill={o} stroke={L.profond} strokeWidth="0.5" />
            <circle cx="24" cy="247" r="1.3" fill={`url(#gtg-${t})`} stroke={L.profond} strokeWidth="0.4" />
          </Both>
        )}
      </g>
    );
  }
  // Rectangle chanfreine
  return (
    <g>
      <path d="M26 230 H194 L200 236 V258 L194 264 H26 L20 258 V236 Z" fill={`url(#gtp-${t})`} stroke={L.plateEdge} strokeWidth="1" />
      <path d="M27.4 233 H192.6" stroke="#fff" strokeWidth="0.5" opacity="0.14" />
      <path d="M27 261 H193" stroke="#000" strokeWidth="0.6" opacity="0.4" />
    </g>
  );
}

/** Rinceaux graves sur la bordure (UR et plus) */
function Rinceaux({ color, opacity }: { color: string; opacity: number }) {
  const m = 4.25;
  const sides = [
    wave(16, m, 204, m, 1.5, 20),
    wave(220 - m, 16, 220 - m, 291, 1.5, 20),
    wave(204, 307 - m, 16, 307 - m, 1.5, 20),
    wave(m, 291, m, 16, 1.5, 20),
  ];
  return (
    <g fill="none" stroke={color} strokeWidth="0.6" opacity={opacity}>
      {sides.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
}

/** Gloire des icones : 40 rayons dans le champ, jamais sur l'image */
function Gloire({ cusped }: { cusped: boolean }) {
  const rays = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    if (i % 2 === 0) return <line key={i} x1={CX} y1={128} x2={CX + ux * 240} y2={128 + uy * 240} strokeWidth="1.6" />;
    let d = "";
    for (let s = 0; s <= 240; s += 3) {
      const o = 1.4 * Math.sin(s / 5);
      d += `${s ? " L" : "M"}${(CX + ux * s - uy * o).toFixed(1)} ${(128 + uy * s + ux * o).toFixed(1)}`;
    }
    return <path key={i} d={d} strokeWidth="1" fill="none" />;
  });
  return (
    <g clipPath={`url(#gth-field-${cusped ? "c" : "p"})`} stroke="url(#gth-gloire)" opacity="0.85">
      {rays}
    </g>
  );
}

/** Cle de voute des icones : medaillon emaille sous une couronne fermee */
function IconKeystone({ t }: { t: Tier }) {
  const enamel = t === "MYTH" || t === "NOIR" ? "#120d08" : "#9e1b2f";
  const gold = accent(t);
  return (
    <g>
      <circle cx={CX} cy="27" r="22" fill="url(#gth-icon-glow)" />
      <circle cx={CX} cy="27" r="17" fill={gold} stroke="#1e1303" strokeWidth="0.8" />
      <circle cx={CX} cy="27" r="13.8" fill={enamel} stroke="#fff0bf" strokeWidth="0.6" />
      {/* couronne fermee */}
      <path d="M98.6 12.6 C98.6 6 104 3.9 110 4.4 C116 3.9 121.4 6 121.4 12.6 Z" fill={t === "NOIR" ? "#0f1a3a" : "#6b0d24"} />
      <g fill="none" stroke={gold} strokeWidth="1.3" strokeLinecap="round">
        <path d="M98.8 12.6 C98.8 6.2 104 4.1 110 4.5 C116 4.1 121.2 6.2 121.2 12.6" />
      </g>
      <path d="M110 12.6 V4.5" stroke="#e8c063" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx={CX} cy="2.8" r="1.9" fill={gold} stroke="#1e1303" strokeWidth="0.4" />
      <rect x="97" y="12.4" width="26" height="4.6" rx="0.9" fill={gold} stroke="#1e1303" strokeWidth="0.5" />
      {[
        [102, "#c81d3a"],
        [110, "#2546a8"],
        [118, "#c81d3a"],
      ].map(([x, c], i) => (
        <circle key={i} cx={x as number} cy="14.7" r="1.3" fill={c as string} stroke="#1e1303" strokeWidth="0.3" />
      ))}
      {[98.8, 104.4, 110, 115.6, 121.2].map((x, i) => (
        <circle key={i} cx={x} cy="12" r="1" fill="#fff4cf" stroke="#1e1303" strokeWidth="0.3" />
      ))}
    </g>
  );
}

/** Fleuron de la pointe (SSR et plus) : fleur de lys, cabochon (UR), rose (MYTH) */
function Finial({ t }: { t: Tier }) {
  const L = LOOK[t];
  if (t === "MYTH" || t === "NOIR") return <Rose cx={CX} cy={8.6} r={7} fill={`url(#gtg-${t})`} edge={L.clair} />;
  return (
    <g>
      <path d={FLEUR} transform="translate(102.8 1.4) scale(0.6)" fill={orn(t)} stroke={L.profond} strokeWidth="0.9" />
      {t === "UR" && <circle cx={CX} cy="9.6" r="1.7" fill="url(#gtg-UR)" stroke="#1e1303" strokeWidth="0.4" />}
    </g>
  );
}

function TierFrame({ t, icon }: { t: Tier; icon: boolean }) {
  const L = LOOK[t];
  const lvl = LVL[t];
  const cusped = lvl >= 2;
  const hole = cusped ? WIN_CUSPED : WIN_PLAIN;
  const field = `${FIELD_RECT} ${hole}`;
  const o = orn(t);
  const mould = t === "MYTH" || t === "NOIR" ? accent(t) : `url(#gtm-${t})`;
  return (
    <symbol id={`gth-${t}${icon ? "-icon" : ""}`} viewBox="0 0 220 307">
      {/* Bordure de matiere, rinceaux graves */}
      <path d={`M0 0 H220 V307 H0 Z ${hole}`} fillRule="evenodd" fill={`url(#gtm-${t})`} />
      {lvl >= 4 && <Rinceaux color={t === "MYTH" ? "#c9952f" : t === "NOIR" ? "#8a8d99" : "#7a5212"} opacity={t === "UR" ? 0.6 : 0.5} />}

      {/* Champ perce de la fenetre : couleur, grain, losanges */}
      <path d={field} fillRule="evenodd" fill={`url(#gtf-${t})`} />
      <path d={field} fillRule="evenodd" fill="url(#gth-grain)" opacity={L.grain} />
      {L.lozenge && <path d={field} fillRule="evenodd" fill={`url(#gth-loz-${t})`} />}
      {icon && <Gloire cusped={cusped} />}

      {/* Filets : clair a 2 u, profond a 8.5 u */}
      <rect x="2" y="2" width="216" height="303" rx="4.2" fill="none" stroke={L.clair} strokeWidth="1" opacity="0.7" />
      <rect x="8.5" y="8.5" width="203" height="290" rx="2" fill="none" stroke={L.profond} strokeWidth="1.4" />

      {/* Profondeur : l'image parait en retrait dans la pierre */}
      <g clipPath={`url(#gth-win-${cusped ? "c" : "p"})`} fill="none" stroke="#000">
        <path d={hole} strokeWidth="11" opacity="0.14" />
        <path d={hole} strokeWidth="6.5" opacity="0.18" />
        <path d={hole} strokeWidth="2.8" opacity="0.26" />
      </g>

      {cusped && <path d={`${WIN_PLAIN} ${WIN_CUSPED}`} fillRule="evenodd" fill={mould} />}

      {/* Moulures de l'arc */}
      {lvl >= 1 && <path d={archPath(3)} fill="none" stroke={L.profond} strokeWidth="1" />}
      <path d={archPath(0)} fill="none" stroke={mould} strokeWidth="2.4" />
      <path d={archPath(-0.9)} fill="none" stroke={L.clair} strokeWidth="0.45" opacity="0.7" />
      {cusped && <path d={cuspedPath(6, 4.5, false)} fill="none" stroke={L.clair} strokeWidth="0.7" opacity="0.75" />}

      {/* Crochets (SSR : 5 par cote, UR et plus : 7) */}
      {lvl >= 3 &&
        archPoints(lvl >= 4 ? 7 : 5, 0, 0.04, 0.9).map((p, i) => <Crocket key={i} p={p} fill={o} edge={L.profond} />)}

      {/* Colonnettes (SR et plus), ronce (MYTH) */}
      {lvl >= 2 && (
        <Both>
          <Colonnette t={t} />
          {lvl >= 5 && <Briar t={t} />}
        </Both>
      )}

      {/* Ecoincons : trefle, ferronnerie, oculus du rang, sceau de rarete */}
      <Both>
        <Trefoil t={t} />
        {lvl >= 5 && <Volutes t={t} />}
      </Both>
      <Oculus t={t} cx={31} inner={icon ? "rose" : "rank"} />
      <Oculus t={t} cx={189} inner="gem" />

      {/* Bossettes rivetees aux coins (R et plus) */}
      {lvl >= 1 &&
        [
          [5.4, 5.4],
          [214.6, 5.4],
          [5.4, 301.6],
          [214.6, 301.6],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="2.2" fill={o} stroke={L.profond} strokeWidth="0.5" />
            <circle cx={x - 0.6} cy={y - 0.6} r="0.8" fill="#fff" opacity="0.6" />
          </g>
        ))}

      {/* Pointe : fleuron (SSR et plus) ou cle de voute couronnee (icones) */}
      {icon ? <IconKeystone t={t} /> : lvl >= 3 && <Finial t={t} />}
      {icon &&
        outlinePoints(7, -1.9, 228).map((p, i) => (
          <g key={`p${i}`}>
            <circle cx={p.x + 0.3} cy={p.y + 0.4} r="1.1" fill="#000" opacity="0.45" />
            <circle cx={p.x} cy={p.y} r="1.1" fill="#fff4cf" />
          </g>
        ))}

      {/* Plaque du nom, cierges (MYTH) */}
      <Plate t={t} />
      {t === "MYTH" && (
        <Both>
          <PlateCandle />
        </Both>
      )}
    </symbol>
  );
}

function stops(s: Stops) {
  return s.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />);
}

function Radial({ id, c }: { id: string; c: [string, string, string, string] }) {
  return (
    <radialGradient id={id} cx="35%" cy="30%" r="75%">
      <stop offset="0" stopColor={c[0]} />
      <stop offset="0.35" stopColor={c[1]} />
      <stop offset="0.75" stopColor={c[2]} />
      <stop offset="1" stopColor={c[3]} />
    </radialGradient>
  );
}

function TierGradients({ t }: { t: Tier }) {
  const L = LOOK[t];
  return (
    <>
      {/* matiere a 115 degres */}
      <linearGradient id={`gtm-${t}`} x1="0" y1="0.29" x2="1" y2="0.71">
        {stops(L.mat)}
      </linearGradient>
      {typeof L.field === "string" ? (
        <linearGradient id={`gtf-${t}`}>
          <stop offset="0" stopColor={L.field} />
        </linearGradient>
      ) : (
        <radialGradient id={`gtf-${t}`} cx="50%" cy="38%" r="72%">
          <stop offset="0" stopColor={L.field[0]} />
          <stop offset="1" stopColor={L.field[1]} />
        </radialGradient>
      )}
      <linearGradient id={`gtp-${t}`} x1="0" y1="0" x2="0" y2="1">
        {L.plate.map((c, i) => (
          <stop key={i} offset={L.plate.length > 1 ? i / (L.plate.length - 1) : 0} stopColor={c} />
        ))}
      </linearGradient>
      <radialGradient id={`gtgem-${t}`} cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor={L.gem[0]} />
        <stop offset="0.45" stopColor={L.gem[1]} />
        <stop offset="1" stopColor={L.gem[2]} />
      </radialGradient>
      {L.glass && <Radial id={`gtg-${t}`} c={L.glass} />}
      {L.glass2 && <Radial id={`gtg2-${t}`} c={L.glass2} />}
      {L.glow && (
        <radialGradient id={`gtw-${t}`}>
          <stop offset="0" stopColor={L.glow[0]} stopOpacity={L.glow[1]} />
          <stop offset="1" stopColor={L.glow[0]} stopOpacity="0" />
        </radialGradient>
      )}
      {L.lozenge && (
        <pattern id={`gth-loz-${t}`} width="12" height="12" patternUnits="userSpaceOnUse">
          {t === "NOIR" ? (
            <>
              <path d="M6 0.5 L11.5 6 L6 11.5 L0.5 6 Z" fill="none" stroke="#000" strokeWidth="1.3" opacity="0.7" />
              <path d="M6 0.5 L11.5 6 L6 11.5 L0.5 6 Z" fill="none" stroke={L.lozenge} strokeWidth="0.6" />
              <circle cx="6" cy="0.5" r="0.7" fill="#c9ccd6" />
            </>
          ) : (
            <path d="M6 0.5 L11.5 6 L6 11.5 L0.5 6 Z" fill="none" stroke={L.lozenge} strokeWidth="0.5" opacity="0.6" />
          )}
        </pattern>
      )}
    </>
  );
}

export function GothicDefs(): ReactElement {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <pattern id="gth-grain" width="64" height="64" patternUnits="userSpaceOnUse">
          <image href={GRAIN} width="64" height="64" />
        </pattern>
        <clipPath id="gth-win-p">
          <path d={WIN_PLAIN} />
        </clipPath>
        <clipPath id="gth-win-c">
          <path d={WIN_CUSPED} />
        </clipPath>
        <clipPath id="gth-field-p" clipRule="evenodd">
          <path d={`${GLORY_RECT} ${WIN_PLAIN}`} clipRule="evenodd" />
        </clipPath>
        <clipPath id="gth-field-c" clipRule="evenodd">
          <path d={`${GLORY_RECT} ${WIN_CUSPED}`} clipRule="evenodd" />
        </clipPath>
        <radialGradient id="gth-gloire" gradientUnits="userSpaceOnUse" cx={CX} cy="128" r="190">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="1" stopColor="#c9952f" />
        </radialGradient>
        <radialGradient id="gth-icon-glow">
          <stop offset="0.5" stopColor="#ffd36b" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
        {/* Embleme du dos des cartes */}
        <linearGradient id="card-back-emb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset=".5" stopColor="#c8912b" />
          <stop offset="1" stopColor="#fff3c4" />
        </linearGradient>
        <linearGradient id="gth-wax" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9c39a" />
          <stop offset="0.4" stopColor="#fff8e8" />
          <stop offset="1" stopColor="#bfa678" />
        </linearGradient>
        {TIERS.map((t) => (
          <TierGradients key={t} t={t} />
        ))}
        {TIERS.map((t) => (
          <TierFrame key={t} t={t} icon={false} />
        ))}
        <TierFrame t="UR" icon />
        <TierFrame t="MYTH" icon />
        <TierFrame t="NOIR" icon />
      </defs>
    </svg>
  );
}

/** Fleurons de rarete (sous l'anime) : quatre-feuilles, trefles, fleurs de lys, roses */
export function Fleuron({ t }: { t: Tier }) {
  const lvl = LVL[t];
  if (lvl >= 5) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden>
        <Rose cx={12} cy={12} r={10.5} fill={t === "NOIR" ? "#3a6cff" : "#ff2d55"} edge={t === "NOIR" ? "#c9ccd6" : "#e8c063"} />
      </svg>
    );
  }
  if (lvl >= 3) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d={FLEUR} />
      </svg>
    );
  }
  const n = lvl === 1 ? 3 : 4;
  const pt = (r: number, a: number) => `${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const g2 = a + Math.PI / n;
        return (
          <g key={i}>
            <circle cx={12 + 5 * Math.cos(a)} cy={12 + 5 * Math.sin(a)} r="4.3" />
            <polygon points={`${pt(11.4, g2)} ${pt(5.4, g2 - 0.42)} ${pt(5.4, g2 + 0.42)}`} />
          </g>
        );
      })}
      <circle cx="12" cy="12" r="2.2" fill="#fff" opacity="0.55" />
    </svg>
  );
}
