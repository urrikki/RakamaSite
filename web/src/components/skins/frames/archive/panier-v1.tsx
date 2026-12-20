import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, rrect } from "../kit";
import "./panier-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques ». Version 13 du 2026-12-16 : le panier d'oeufs.
// Apres douze versions refusees, retour a ce qui fait les fetes acceptees
// (Foret d'automne, Serre botanique, Halloween), regardees cote a cote :
//   - l'image en plein cadre, une lumiere qui la rechauffe ;
//   - un filet dore fin, a peine en retrait du bord ;
//   - des bouquets DENSES d'elements du theme dans les coins, beaucoup de
//     pieces petites et variees qui se chevauchent (feuilles, fleurs), pas
//     trois objets isoles ;
//   - le nom en lettres soignees en bas, le rang sur un objet du theme.
// Planche de tendance : oeufs peints a la main (zigzags, rayures, pois,
// fleurettes), oeufs en papier d'alu dore, rose et bleu, paille du nid,
// lumiere douce du matin, chocolat.
// Construction :
//   - la paille et un tas d'oeufs dans les deux coins du bas, qui monte haut
//     a gauche et moins a droite, et descend au milieu pour laisser le nom ;
//   - un noeud de ruban satine dans le coin haut gauche, noue au filet ;
//   - le rang sur le gros oeuf dore du tas de droite ;
//   - le nom en chocolat moule, en bas au milieu.
// Animations :
//   - entree : les oeufs tombent dans le nid l'un apres l'autre ;
//   - boucle : deux oeufs remuent, l'oeuf dore scintille, la lumiere respire ;
//   - survol : tout le tas remue.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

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


const FOIL: Record<"gold" | "blue" | "pink", string[]> = {
  gold: ["#fff6c0", "#f2c33a", "#fff0a0", "#c88a10", "#f6d264", "#8a5a06"],
  blue: ["#e6f4ff", "#4aa0ee", "#bfe2ff", "#1e62b8", "#7ec0f6", "#0e3a78"],
  pink: ["#ffe6f0", "#f0609a", "#ffc4dc", "#b82a66", "#f79cc0", "#6e0e36"],
};


type M = number | "gold" | "blue" | "pink";
type E = { x: number; y: number; s: number; a: number; m: M; i: number };

/** Le tas d'oeufs : rangees serrees, du fond vers le devant */
const PILE: E[] = (() => {
  const r = rng(2027);
  const out: E[] = [];
  const kinds: M[] = [0, 1, 2, 3, 4, "pink", 0, 2, "blue", 1, 3, 4];
  let k = 0;
  // gauche : monte jusqu'a y 170 ; droite : jusqu'a y 215 ; milieu bas
  const left = (y: number) => 8 + Math.max(0, (y - 205) / 100) * 62;
  const right = (y: number) => 212 - Math.max(0, (y - 235) / 72) * 52;
  for (let y = 206; y < 316; y += 11) {
    const xl = 4;
    const xr = left(y);
    for (let x = xl; x < xr; x += 15 + r() * 4) {
      out.push({ x: x + r() * 5, y: y + r() * 4, s: 0.9 + r() * 0.45, a: (r() - 0.5) * 70, m: kinds[k++ % kinds.length], i: out.length });
    }
    const yl = y + 30;
    if (yl < 316) {
      for (let x = 216; x > right(yl); x -= 15 + r() * 4) {
        out.push({ x: x - r() * 5, y: yl + r() * 4, s: 0.9 + r() * 0.45, a: (r() - 0.5) * 70, m: kinds[k++ % kinds.length], i: out.length });
      }
    }
  }
  return out.sort((a, b) => a.y - b.y);
})();
const GOLD = { x: 190, y: 262, s: 1.9, a: 10 };

/** Paille : brins fins dores le long des tas */
const STRAW = (() => {
  const r = rng(55);
  const out: { d: string; c: number; w: number }[] = [];
  const add = (x: number, y: number) => {
    const len = 10 + r() * 18;
    const a = (r() - 0.5) * 2.2;
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len * 0.6;
    const b = (r() - 0.5) * 8;
    out.push({ d: `M${f2(x)} ${f2(y)} Q${f2((x + x2) / 2)} ${f2((y + y2) / 2 + b)} ${f2(x2)} ${f2(y2)}`, c: Math.floor(r() * 4), w: 0.5 + r() * 0.7 });
  };
  for (const e of PILE) for (let j = 0; j < 4; j++) add(e.x + (r() - 0.5) * 22, e.y + (r() - 0.5) * 16);
  return out;
})();

export function PanierDefs(): ReactElement {
  return (
    <>
      {(Object.keys(FOIL) as (keyof typeof FOIL)[]).map((k) => (
        <linearGradient key={k} id={`oe-foil-${k}`} x1="0" y1="0" x2="1" y2="1">
          <Stops s={FOIL[k].map((c, i) => [[0, 0.2, 0.38, 0.55, 0.72, 1][i], c])} />
        </linearGradient>
      ))}
      <clipPath id="oe-egg-clip">
        <path d={EGG_D} />
      </clipPath>
      {EGG_PAINT.map((e, i) => (
        <radialGradient key={i} id={`oe-egg-${i}`} cx="0.36" cy="0.32" r="0.8">
          <Stops s={[[0, "#ffffff"], [0.25, e.base[0]], [0.85, e.base[1]], [1, e.base[1]]]} />
        </radialGradient>
      ))}
      <radialGradient id="oe-egg-shade" cx="0.36" cy="0.3" r="0.85">
        <Stops s={[[0, "rgba(255,255,255,0.55)"], [0.3, "rgba(255,255,255,0)"], [0.72, "rgba(40,20,10,0)"], [1, "rgba(40,20,10,0.42)"]]} />
      </radialGradient>
      {[
        ["#f6d27a", "#b07a1c"],
        ["#e8c060", "#8a5a14"],
        ["#fff0b0", "#c8962e"],
        ["#d8a440", "#6a4410"],
      ].map(([a, b], i) => (
        <linearGradient key={i} id={`oe-straw-${i}`} x1="0" y1="0" x2="1" y2="1">
          <Stops s={[[0, a], [1, b]]} />
        </linearGradient>
      ))}
      <linearGradient id="oe-ribbon" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffd0e2"], [0.45, "#f07aa4"], [1, "#b83a6e"]]} />
      </linearGradient>
      <radialGradient id="oe-sun" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,250,225,0.9)"], [0.35, "rgba(255,236,180,0.45)"], [1, "rgba(255,230,170,0)"]]} />
      </radialGradient>
    </>
  );
}

function Egg({ m, rank }: { m: M; rank?: string }) {
  return (
    <>
      <ellipse cx="1.5" cy="12.4" rx="9.5" ry="2.6" fill="#2a1404" opacity="0.4" />
      {typeof m === "number" ? (
        <>
          <path d={EGG_D} fill={`url(#oe-egg-${m})`} />
          <g clipPath="url(#oe-egg-clip)">{EGG_PAINT[m].deco}</g>
        </>
      ) : (
        <>
          <path d={EGG_D} fill={`url(#oe-foil-${m})`} />
          <path d="M-8 -6 L-3 -2 L-6 3 M2 -10 L4 -4 L0 1 L5 6 M-4 8 L1 5 L6 10 M-9 2 L-5 6" fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.6" />
          <path d="M-7 -5 L-2 -1 M3 -9 L5 -3 M0 2 L5 7" fill="none" stroke="#000" strokeWidth="0.4" opacity="0.22" />
        </>
      )}
      <path d={EGG_D} fill="url(#oe-egg-shade)" />
      <path d={EGG_D} fill="none" stroke="#3a1c08" strokeWidth="0.35" opacity="0.45" />
      <ellipse cx="-3.6" cy="-6" rx="1.6" ry="3.4" fill="#fff" opacity="0.7" transform="rotate(18 -3.6 -6)" />
      {rank && (
        <text y="2" textAnchor="middle" fontFamily="Cinzel" fontWeight="900" fontSize={rank.length > 4 ? 4.2 : 5.4} fill="#6a3e02" stroke="#fff6c8" strokeWidth="0.6" paintOrder="stroke">
          {rank}
        </text>
      )}
    </>
  );
}

const egg = (e: E, cls = "") => (
  <g key={`${e.x}-${e.y}`} transform={`translate(${f2(e.x)} ${f2(e.y)}) rotate(${f2(e.a)}) scale(${f2(e.s)})`}>
    <g className={`oe-egg ${cls}`} style={{ "--d": `${(0.3 + e.i * 0.05).toFixed(2)}s` } as CSSProperties}>
      <Egg m={e.m} />
    </g>
  </g>
);

export function Panier({ card, day }: P) {
  const rank = rankTxt(card.rank);
  const half = Math.floor(STRAW.length / 2);
  return (
    <div className="sk sk-oe">
      <Win x={0} y={0} w={220} h={307} className="oe-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="oe-warm" />
      <Layer className="oe-light">
        <circle cx="18" cy="14" r="110" fill="url(#oe-sun)" />
      </Layer>
      <Layer className="oe-nest">
        <path d={rrect(4.5, 4.5, 211, 298, 9)} fill="none" stroke="#3a1c08" strokeWidth="1.6" opacity="0.6" />
        <path d={rrect(4.5, 4.5, 211, 298, 9)} fill="none" stroke="#f6d27a" strokeWidth="0.6" opacity="0.9" />
        {STRAW.slice(0, half).map((s, i) => (
          <path key={i} d={s.d} stroke={`url(#oe-straw-${s.c})`} strokeWidth={s.w.toFixed(2)} fill="none" strokeLinecap="round" />
        ))}
        {/* noeud de ruban satine dans le coin haut gauche, noue au filet dore */}
        <g transform="translate(26 22) rotate(-30)" className="oe-bow">
          <path d="M-2 3 C-6 14 -9 26 -6 40 L-1 36 L2 41 C0 28 1 15 3 4 Z" fill="url(#oe-ribbon)" />
          <path d="M2 3 C8 12 14 22 24 30 L25 24 L31 26 C20 18 12 10 5 2 Z" fill="url(#oe-ribbon)" />
          <path d="M0 0 C-8 -14 -26 -14 -24 -3 C-22 6 -8 5 0 0 Z" fill="url(#oe-ribbon)" />
          <path d="M0 0 C8 -14 26 -14 24 -3 C22 6 8 5 0 0 Z" fill="url(#oe-ribbon)" />
          <path d="M-3 -2 C-9 -9 -18 -10 -20 -5" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
          <path d="M3 -2 C9 -9 18 -10 20 -5" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
          <path d="M-14 -4 C-10 -1 -5 0 -1 0 M14 -4 C10 -1 5 0 1 0" fill="none" stroke="#8a2050" strokeWidth="0.6" opacity="0.6" />
          <ellipse rx="4.6" ry="3.8" fill="url(#oe-ribbon)" stroke="#8a2050" strokeWidth="0.5" />
        </g>
        {PILE.map((e, i) => egg(e, i % 9 === 4 ? "oe-wobble" : ""))}
        <g transform={`translate(${GOLD.x} ${GOLD.y}) rotate(${GOLD.a}) scale(${GOLD.s})`}>
          <g className="oe-egg oe-gold" style={{ "--d": "1.4s" } as CSSProperties}>
            <Egg m="gold" rank={rank} />
            <path className="oe-glint" d="M-6 -9 L-5 -6 L-2 -5 L-5 -4 L-6 -1 L-7 -4 L-10 -5 L-7 -6 Z" fill="#fff" />
          </g>
        </g>
        {STRAW.slice(half).map((s, i) => (
          <path key={i} d={s.d} stroke={`url(#oe-straw-${s.c})`} strokeWidth={s.w.toFixed(2)} fill="none" strokeLinecap="round" opacity="0.9" />
        ))}
      </Layer>
      <div className="oe-txt">
        <div className="oe-name fr-line" style={{ fontSize: fit(card.name, 1.9, 12, 1) }}>
          {card.name}
        </div>
        <div className="oe-anime fr-line">
          {card.anime || "—"} · jour {day}
        </div>
      </div>
    </div>
  );
}
