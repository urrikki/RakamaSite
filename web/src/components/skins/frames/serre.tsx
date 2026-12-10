import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Mat, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./serre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Serre botanique » (id aquarelle), version 2 du 2026-12-10.
// La v1 (planche aquarelle dans un ovale) ressemblait a l'Art nouveau
// « en moins bien, elements au hasard » : archivee dans frames/archive/.
// Idee : le perso pousse sous la verriere d'une serre victorienne, au
// milieu des fougeres, et porte l'etiquette des plantes de la collection.
// Tout vient de la serre, sur trois plans :
//   - en haut a droite, une suspension victorienne : panier de fil de fer
//     forge sur trois chaines, garni de mousse, d'ou retombent des frondes
//     (une console de fonte au coin lisait comme un coin de cadre) ;
//   - au milieu, le perso dans la lumiere chaude et humide de la verriere,
//     une brume basse qui derive ;
//   - au premier plan, deux touffes de fougeres calculees (rachis effile,
//     pennes alternees, eclairees dessus), une crosse qui se deroule, et
//     l'etiquette noire de jardin botanique plantee sur sa tige : famille
//     (l'anime) et numero d'inventaire (le rang), nom en italique.
// Animation : les fougeres poussent a l'apparition puis se balancent, la
// suspension oscille sur ses chaines ; toutes les 9 s le brumisateur (hors
// champ) lache un voile de brume sur le panier, la rosee s'allume sur les
// frondes et trois gouttes tombent du panier. La lumiere suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = readonly [number, number];

const f2 = (n: number) => n.toFixed(2);

// ── Courbes ──
function cub(p: readonly Pt[], t: number): [number, number] {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
}
/** Tangente unitaire d'une cubique */
function tan(p: readonly Pt[], t: number): [number, number] {
  const [x1, y1] = cub(p, Math.max(0, t - 0.005));
  const [x2, y2] = cub(p, Math.min(1, t + 0.005));
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  return [(x2 - x1) / l, (y2 - y1) / l];
}
/** Ruban d'epaisseur w0 -> w1 le long d'une suite de points */
function ribbon(pts: readonly Pt[], w0: number, w1: number): string {
  const l: string[] = [];
  const r: string[] = [];
  pts.forEach((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    const w = (w0 + ((w1 - w0) * i) / (pts.length - 1)) / 2;
    l.push(`${f2(q[0] + nx * w)} ${f2(q[1] + ny * w)}`);
    r.push(`${f2(q[0] - nx * w)} ${f2(q[1] - ny * w)}`);
  });
  return `M${l.join(" L")} L${r.reverse().join(" L")} Z`;
}
const sample = (p: readonly Pt[], n: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => cub(p, i / n));

// ── Fougeres ──
type Frond = { p: Pt[]; L: number; n: number; lit: 1 | -1; back?: boolean; rise: number; sway: number };

/** Une fronde : pennes alternees, le cote tourne vers la lumiere separe de l'autre */
function frond(f: Frond) {
  let lit = "";
  let dark = "";
  for (let i = 0; i < f.n; i++) {
    for (const s of [1, -1] as const) {
      const t = 0.05 + 0.93 * ((i + (s < 0 ? 0.5 : 0)) / f.n);
      if (t > 0.975) continue;
      const [x, y] = cub(f.p, t);
      const [tx, ty] = tan(f.p, t);
      const a = Math.atan2(ty, tx) + (s * (64 - 26 * t) * Math.PI) / 180;
      const L = f.L * Math.max(0.14, Math.sin(Math.PI * t ** 0.78) ** 0.65);
      const dx = Math.cos(a), dy = Math.sin(a);
      const nx = -dy, ny = dx;
      const w = Math.max(0.7, L * 0.25);
      const ex = x + dx * L + tx * L * 0.16, ey = y + dy * L + ty * L * 0.16;
      const mx = x + dx * L * 0.48, my = y + dy * L * 0.48;
      const d = `M${f2(x)} ${f2(y)} Q${f2(mx + nx * w * 1.1)} ${f2(my + ny * w * 1.1)} ${f2(ex)} ${f2(ey)} Q${f2(mx - nx * w * 0.9)} ${f2(my - ny * w * 0.9)} ${f2(x)} ${f2(y)} Z `;
      if (s === f.lit) lit += d;
      else dark += d;
    }
  }
  const stem = ribbon(sample(f.p, 24), f.back ? 1.6 : 2, 0.3);
  const vein = `M${f.p[0].join(" ")} C${f.p[1].join(" ")} ${f.p[2].join(" ")} ${f.p[3].join(" ")}`;
  return { lit, dark, stem, vein };
}

const FRONDS: Record<string, Frond> = {
  // Derriere l'etiquette : frondes sombres qui s'arquent vers le centre
  l2: { p: [[20, 316], [42, 262], [80, 236], [106, 252]], L: 13, n: 20, lit: 1, back: true, rise: -14, sway: 8.1 },
  r2: { p: [[204, 316], [180, 266], [146, 242], [118, 254]], L: 13, n: 20, lit: -1, back: true, rise: 14, sway: 7.4 },
  l5: { p: [[30, 318], [34, 280], [58, 262], [80, 270]], L: 10, n: 16, lit: 1, back: true, rise: -10, sway: 6.9 },
  r5: { p: [[192, 318], [188, 282], [164, 262], [140, 268]], L: 10, n: 16, lit: -1, back: true, rise: 10, sway: 7.7 },
  // Devant : les grandes frondes le long des bords, deux moyennes, deux basses
  l1: { p: [[12, 314], [0, 250], [24, 176], [58, 184]], L: 16, n: 22, lit: -1, rise: -12, sway: 6.6 },
  l4: { p: [[8, 316], [18, 272], [42, 242], [72, 238]], L: 13, n: 18, lit: -1, rise: -16, sway: 7.2 },
  l3: { p: [[4, 312], [20, 292], [36, 284], [50, 296]], L: 9, n: 12, lit: 1, rise: -18, sway: 5.8 },
  r1: { p: [[208, 314], [222, 252], [198, 180], [164, 172]], L: 16, n: 22, lit: 1, rise: 12, sway: 7 },
  r4: { p: [[212, 316], [200, 272], [178, 246], [150, 240]], L: 13, n: 18, lit: 1, rise: 16, sway: 6.4 },
  r3: { p: [[232, 318], [198, 302], [160, 298], [130, 308]], L: 9, n: 14, lit: -1, rise: 16, sway: 6.2 },
  // La suspension : frondes qui retombent du panier (derriere puis devant)
  b2: { p: [[180, 49], [166, 38], [156, 68], [162, 124]], L: 10, n: 18, lit: -1, back: true, rise: 0, sway: 0 },
  b4: { p: [[204, 49], [220, 44], [230, 92], [224, 152]], L: 10, n: 18, lit: 1, back: true, rise: 0, sway: 0 },
  b1: { p: [[170, 51], [158, 44], [148, 60], [150, 96]], L: 9, n: 16, lit: -1, rise: 0, sway: 0 },
  b3: { p: [[199, 51], [216, 44], [224, 78], [214, 134]], L: 10, n: 18, lit: 1, rise: 0, sway: 0 },
  b5: { p: [[189, 55], [196, 66], [197, 92], [186, 120]], L: 9, n: 16, lit: 1, rise: 0, sway: 0 },
};
const FRONDS_BACK = ["l2", "r2", "l5", "r5"];
const FRONDS_FRONT = ["l1", "l4", "l3", "r1", "r4", "r3"];
const FROND_PATHS = Object.fromEntries(Object.entries(FRONDS).map(([k, f]) => [k, frond(f)]));

/** Crosse de fougere : spirale logarithmique au bout d'une tige */
const CROZIER = { cx: 189, cy: 266, r0: 7.2 };
const CROZIER_PATH = (() => {
  const stalk = sample([[200, 314], [201, 296], [197, 280], [CROZIER.cx + CROZIER.r0, CROZIER.cy]], 12);
  const spiral: Pt[] = Array.from({ length: 40 }, (_, i) => {
    const th = ((i + 1) / 40) * Math.PI * 3.6;
    const r = CROZIER.r0 * Math.exp(-0.21 * th);
    return [CROZIER.cx + r * Math.cos(-th), CROZIER.cy + r * Math.sin(-th)];
  });
  return ribbon([...stalk, ...spiral], 2.4, 0.8);
})();
/** Petites pennes encore enroulees sur le tour exterieur */
const CROZIER_BUDS = Array.from({ length: 9 }, (_, i) => {
  const th = 0.3 + i * 0.42;
  const r = CROZIER.r0 * Math.exp(-0.21 * th) + 1.6;
  return [CROZIER.cx + r * Math.cos(-th), CROZIER.cy + r * Math.sin(-th)] as Pt;
});

// ── La suspension : panier hemispherique de fil de fer forge ──
const BK = { x: 188, y: 50, rx: 24, ry: 4.8, d: 20 };
/** Point de l'hemisphere : th = 0 au bord, pi/2 au fond ; ph = 0 a droite, pi devant a gauche */
const bk = (th: number, ph: number): Pt => [BK.x + BK.rx * Math.cos(th) * Math.cos(ph), BK.y + BK.ry * Math.cos(th) * Math.sin(ph) + BK.d * Math.sin(th)];
const line = (pts: Pt[]) => `M${pts.map((q) => `${f2(q[0])} ${f2(q[1])}`).join(" L")}`;
const BK_BOWL = `M${BK.x - BK.rx} ${BK.y} A${BK.rx} ${BK.d} 0 0 0 ${BK.x + BK.rx} ${BK.y} A${BK.rx} ${BK.ry} 0 0 1 ${BK.x - BK.rx} ${BK.y} Z`;
const BK_RIBS = Array.from({ length: 7 }, (_, i) => line(Array.from({ length: 11 }, (_, j) => bk((j / 10) * (Math.PI / 2), ((i + 1) / 8) * Math.PI)))).join(" ");
const BK_RINGS = [0.45, 0.95].map((th) => line(Array.from({ length: 17 }, (_, j) => bk(th, (j / 16) * Math.PI)))).join(" ");
const BK_RIM = line(Array.from({ length: 25 }, (_, j) => bk(0, (j / 24) * Math.PI)));
const BK_RIM_BACK = line(Array.from({ length: 25 }, (_, j) => bk(0, -(j / 24) * Math.PI)));
/** Petites boucles de fer le long du bord avant */
const BK_LOOPS = Array.from({ length: 6 }, (_, i) => {
  const [x, y] = bk(0, ((i + 0.5) / 6) * Math.PI);
  return `M${f2(x - 1.6)} ${f2(y + 0.3)} C${f2(x - 1.6)} ${f2(y + 2.6)} ${f2(x + 1.6)} ${f2(y + 2.6)} ${f2(x + 1.6)} ${f2(y + 0.3)}`;
}).join(" ");
const CHAIN_TOP: Pt = [188, -14];
const CHAINS = ([[BK.x - BK.rx, BK.y], [BK.x, BK.y - BK.ry], [BK.x + BK.rx, BK.y]] as Pt[]).map((a) => `M${a[0]} ${a[1]} L${CHAIN_TOP[0]} ${CHAIN_TOP[1]}`).join(" ");
const DRIPS = [184, 192, 188].map((x, i) => ({ x, y: BK.y + BK.d - 0.6 + Math.abs(x - BK.x) * 0.1, delay: 1.4 + i * 0.9 }));

const FrondPaths = ({ k }: { k: string }) => {
  const f = FROND_PATHS[k];
  const back = FRONDS[k].back;
  return (
    <>
      <path d={f.dark} fill={back ? "url(#sb-bdark)" : "url(#sb-dark)"} stroke="#10281a" strokeWidth="0.3" />
      <path d={f.stem} fill={back ? "#30512a" : "#3c6430"} stroke="#10281a" strokeWidth="0.3" />
      <path d={f.lit} fill={back ? "url(#sb-blit)" : "url(#sb-lit)"} stroke="#10281a" strokeWidth="0.3" />
      <path d={f.vein} fill="none" stroke="#d6e8a0" strokeWidth="0.3" opacity={back ? 0.3 : 0.55} />
    </>
  );
};

/** Fines gouttelettes de la brume, semees au hasard dans une tuile (rendue une fois) */
const DROPS = (() => {
  const r = rng(4217);
  const dots = Array.from({ length: 46 }, () => {
    const s = 0.35 + r() * r() * 1.1;
    return `<circle cx='${f2(r() * 60)}' cy='${f2(r() * 60)}' r='${f2(s)}' fill='#fff' fill-opacity='${f2(0.35 + r() * 0.6)}'/>`;
  }).join("");
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'>${dots}</svg>`)}")`;
})();

/** Une petite etoile de rosee */
const glint = (x: number, y: number, r: number) =>
  `M${f2(x)} ${f2(y - r)} Q${f2(x + r * 0.16)} ${f2(y - r * 0.16)} ${f2(x + r)} ${f2(y)} Q${f2(x + r * 0.16)} ${f2(y + r * 0.16)} ${f2(x)} ${f2(y + r)} Q${f2(x - r * 0.16)} ${f2(y + r * 0.16)} ${f2(x - r)} ${f2(y)} Q${f2(x - r * 0.16)} ${f2(y - r * 0.16)} ${f2(x)} ${f2(y - r)} Z`;
const DEW = ([["b1", 0.7], ["b5", 0.55], ["b3", 0.5], ["b3", 0.78], ["b5", 0.88], ["r1", 0.8]] as const).map(([k, t], i) => {
  const [x, y] = cub(FRONDS[k].p, t);
  return { x: x - 2 + (i % 2) * 4, y: y - 2 - (i % 3) * 1.5 };
});

export function SerreDefs(): ReactElement {
  return (
    <>
      <linearGradient id="sb-lit" x1="0" y1="0" x2="0.3" y2="1">
        <Stops s={[[0, "#bcd86e"], [0.35, "#84ae48"], [0.7, "#4c7c35"], [1, "#2a4f25"]]} />
      </linearGradient>
      <linearGradient id="sb-dark" x1="0" y1="0" x2="0.3" y2="1">
        <Stops s={[[0, "#729d44"], [0.4, "#416c32"], [1, "#1c3a1e"]]} />
      </linearGradient>
      <linearGradient id="sb-blit" x1="0" y1="0" x2="0.3" y2="1">
        <Stops s={[[0, "#94b25c"], [0.5, "#587d3c"], [1, "#2a4428"]]} />
      </linearGradient>
      <linearGradient id="sb-bdark" x1="0" y1="0" x2="0.3" y2="1">
        <Stops s={[[0, "#587d3c"], [0.5, "#30512a"], [1, "#17301a"]]} />
      </linearGradient>
      <Mat id="sb-enamel" s={[[0, "#2e352f"], [0.3, "#181d19"], [0.55, "#222823"], [0.8, "#121612"], [1, "#1a1f1b"]]} />
      <Mat id="sb-zinc" s={[[0, "#7e877e"], [0.25, "#d6dbd2"], [0.5, "#959e95"], [0.75, "#c6ccc2"], [1, "#6a726a"]]} />

      {/* Les frondes, une par symbole pour qu'elles se balancent chacune */}
      {[...FRONDS_BACK, ...FRONDS_FRONT].map((k) => (
        <symbol key={k} id={`sb-f-${k}`} viewBox="0 0 220 307">
          <FrondPaths k={k} />
        </symbol>
      ))}
      <radialGradient id="sb-moss" cx="0.4" cy="0.2" r="0.9">
        <Stops s={[[0, "#6e8a3a"], [0.45, "#43602a"], [1, "#1e3318"]]} />
      </radialGradient>
      <symbol id="sb-crozier" viewBox="0 0 220 307">
        <path d={CROZIER_PATH} fill="url(#sb-lit)" stroke="#10281a" strokeWidth="0.35" />
        {CROZIER_BUDS.map(([x, y], i) => (
          <circle key={i} cx={f2(x)} cy={f2(y)} r={i < 3 ? 1.1 : 0.8} fill="#8fb552" stroke="#10281a" strokeWidth="0.25" />
        ))}
      </symbol>

      {/* L'etiquette de jardin botanique, sur sa tige de zinc */}
      <symbol id="sb-label" viewBox="0 0 220 307">
        <g transform="rotate(-2.5 110 272)">
          <rect x="108.6" y="284" width="2.8" height="40" fill="url(#sb-zinc)" stroke="#2a2f2a" strokeWidth="0.4" />
          <rect x="51.6" y="258.4" width="120" height="32" rx="2.4" fill="#000" opacity="0.34" />
          <rect x="50" y="256" width="120" height="32" rx="2.4" fill="url(#sb-enamel)" stroke="#070a08" strokeWidth="0.8" />
          <path d="M52.4 257.1 H167.6" stroke="#ffffff" strokeWidth="0.5" opacity="0.22" />
          <rect x="52.6" y="258.6" width="114.8" height="26.8" rx="1.4" fill="none" stroke="#c9d3c4" strokeWidth="0.45" opacity="0.55" />
          {[54.9, 165.1].map((x) => (
            <g key={x}>
              <circle cx={x} cy="272" r="1.35" fill="url(#sb-zinc)" stroke="#1a1d1a" strokeWidth="0.3" />
              <path d={`M${x - 0.9} ${272 - 0.5} L${x + 0.9} ${272 + 0.5}`} stroke="#3a3f3a" strokeWidth="0.35" />
            </g>
          ))}
        </g>
      </symbol>

      {/* La suspension : chaines, frondes de derriere, panier garni de mousse, frondes de devant */}
      <symbol id="sb-basket" viewBox="0 0 220 307">
        <path d={CHAINS} fill="none" stroke="#1d211d" strokeWidth="1.3" strokeDasharray="1.8 0.9" />
        <path d={CHAINS} fill="none" stroke="#9aa49a" strokeWidth="0.45" strokeDasharray="1.2 1.5" />
        <FrondPaths k="b2" />
        <FrondPaths k="b4" />
        <path d={BK_RIM_BACK} fill="none" stroke="#1d211d" strokeWidth="1.1" />
        <path d={BK_BOWL} fill="url(#sb-moss)" />
        <path d={BK_BOWL} fill="url(#gth-grain)" opacity="0.35" />
        <ellipse cx={BK.x} cy={BK.y} rx={BK.rx - 1} ry={BK.ry - 0.6} fill="#2a4220" opacity="0.6" />
        <path d={`${BK_RIBS} ${BK_RINGS}`} fill="none" stroke="#141814" strokeWidth="1.1" />
        <path d={`${BK_RIBS} ${BK_RINGS}`} fill="none" stroke="#7d887c" strokeWidth="0.35" transform="translate(-0.3 -0.3)" />
        <path d={BK_RIM} fill="none" stroke="#141814" strokeWidth="1.8" />
        <path d={BK_RIM} fill="none" stroke="#8e998d" strokeWidth="0.5" transform="translate(-0.2 -0.4)" />
        <path d={BK_LOOPS} fill="none" stroke="#141814" strokeWidth="0.8" />
        <circle cx={BK.x} cy={BK.y + BK.d + 0.4} r="1.6" fill="#1d211d" />
        <FrondPaths k="b1" />
        <FrondPaths k="b3" />
        <FrondPaths k="b5" />
      </symbol>
    </>
  );
}

const origin = (p: Pt): CSSProperties => ({ transformOrigin: `${p[0]}px ${p[1]}px` });

function FrondUse({ k, i }: { k: string; i: number }) {
  const f = FRONDS[k];
  return (
    <g className="sb-rise" style={{ ...origin(f.p[0]), "--sb-r": `${f.rise}deg`, animationDelay: `${i * 0.12}s` } as CSSProperties}>
      <g className="sb-sway" style={{ ...origin(f.p[0]), animationDuration: `${f.sway}s`, animationDelay: `${-i * 1.7}s` }}>
        <use href={`#sb-f-${k}`} />
      </g>
    </g>
  );
}

export function Serre({ card }: P) {
  const rank = rankTxt(card.rank).replace("#", "N° ");
  return (
    <div className="sk sk-sb" style={{ "--sb-drops": DROPS } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="sb-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sb-air" />
      <Layer className="sb-back">
        {FRONDS_BACK.map((k, i) => (
          <FrondUse key={k} k={k} i={i} />
        ))}
      </Layer>
      <div className="sb-mist">
        <i />
        <i />
      </div>
      <Layer className="sb-tag">
        <use href="#sb-label" />
      </Layer>
      <div className="sb-label">
        <div className="sb-fam">
          <span>{card.anime || "—"}</span>
          <span title="Rang de favori AniList">{rank}</span>
        </div>
        <div className="sb-name" style={{ fontSize: fit(card.name, 1.6, 14, 0.9) }}>
          {card.name}
        </div>
      </div>
      <Layer className="sb-front">
        {FRONDS_FRONT.map((k, i) => (
          <FrondUse key={k} k={k} i={i + 2} />
        ))}
        <g className="sb-rise sb-croz-in" style={origin([CROZIER.cx, CROZIER.cy])}>
          <g className="sb-croz" style={origin([200, 314])}>
            <use href="#sb-crozier" />
          </g>
        </g>
      </Layer>
      <Layer className="sb-hang">
        <g className="sb-swing" style={origin(CHAIN_TOP)}>
          <use href="#sb-basket" />
          {DRIPS.map((d, i) => (
            <path key={i} className="sb-drip" d={`M${d.x} ${f2(d.y)} C${d.x + 0.9} ${f2(d.y + 1.4)} ${d.x + 0.9} ${f2(d.y + 2.6)} ${d.x} ${f2(d.y + 2.6)} C${d.x - 0.9} ${f2(d.y + 2.6)} ${d.x - 0.9} ${f2(d.y + 1.4)} ${d.x} ${f2(d.y)} Z`} style={{ animationDelay: `${d.delay}s` }} />
          ))}
          {DEW.map((d, i) => (
            <g key={`d${i}`}>
              <circle cx={f2(d.x)} cy={f2(d.y)} r="0.75" fill="#eef8e4" opacity="0.7" />
              <path className="sb-glint" d={glint(d.x, d.y, 2.6)} style={{ animationDelay: `${i * 0.16}s` }} />
            </g>
          ))}
        </g>
      </Layer>
      <div className="sb-spray">
        <i className="sb-fog" />
        <i className="sb-drops" />
      </div>
      <i className="sb-sun" />
    </div>
  );
}
