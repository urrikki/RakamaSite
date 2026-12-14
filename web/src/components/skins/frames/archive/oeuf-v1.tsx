import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./oeuf-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de Paques, reprise le 2026-12-14 de la pysanka du 7 decembre (5 chez
// Urrikki, la meilleure note de la semaine) : l'image dans un oeuf peint a
// l'ukrainienne, dents de loup safran, etoiles d'Alatyr, spirales qui coulent.
// Seul ajout, demande de Sigeir (« ou est l'animation de l'oeuf qui se
// casse ? ») : de temps en temps l'oeuf tremble, se fele par les bords et perd
// des eclats de coquille. Au repos, la carte est exactement celle du 7.
// Les feles partent du bord et restent hors du visage.
// 2026-12-14, notes 3/3 : Sigeir voit mal le perso et veut l'oeuf qui casse
// vraiment. Le cycle va donc au bout : l'oeuf tremble, se fele et eclate.
// Notes du 14 au soir (1/1) : la coupe de coquille restee devant le perso est
// « immonde ». Consigne de Sigeir : l'oeuf se casse et devoile toute la carte,
// et un seul morceau de coquille reste, celui ou le nom est ecrit. Donc : tout
// l'oeuf vole en morceaux, l'image remplit l'interieur de la frise, et le nom,
// l'anime et le rang sont peints sur un eclat de coquille en bas, present
// avant comme apres. Au survol, l'oeuf eclate et reste ouvert.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const EGG = "M50 0 C76 0 100 40 100 64 C100 86 78 100 50 100 C22 100 0 86 0 64 C0 40 24 0 50 0 Z";
const BOX = { x: 26.4, y: 18.4, w: 167.2, h: 205.7 };
const toCard = ([x, y]: Pt): Pt => [BOX.x + (x / 100) * BOX.w, BOX.y + (y / 100) * BOX.h];
const EGG_CARD = EGG.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => toCard([+x, +y]).map((v) => v.toFixed(1)).join(" "));

/** L'image occupe tout l'interieur de la frise ; le masque de l'oeuf grossit pour l'ouvrir */
// tout l'interieur de la frise ; l'eclat du nom passe devant
const IN = { x: 12, y: 12, w: 196, h: 283 };
const EGG_MASK: CSSProperties = (() => {
  const m = `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${IN.x} ${IN.y} ${IN.w} ${IN.h}' preserveAspectRatio='none'><path d='${EGG_CARD}'/></svg>`,
  )}")`;
  return { WebkitMaskImage: m, maskImage: m, WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" };
})();

/** Etoile a n branches (points alternes) */
function star(cx: number, cy: number, n: number, r1: number, r2: number, rot = -Math.PI / 2): string {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + (i * Math.PI) / n;
    const r = i % 2 === 0 ? r1 : r2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

/** Dents de loup sur une bande de 12 u le long des quatre bords */
const WOLF_TEETH = (() => {
  const t = 12;
  let d = "";
  const nx = 18;
  const sx = 220 / nx;
  for (let i = 0; i < nx; i++) {
    const x = i * sx;
    d += `M${x.toFixed(1)} 0 L${(x + sx).toFixed(1)} 0 L${(x + sx / 2).toFixed(1)} ${t} Z `;
    d += `M${x.toFixed(1)} 307 L${(x + sx).toFixed(1)} 307 L${(x + sx / 2).toFixed(1)} ${307 - t} Z `;
  }
  const ny = 25;
  const sy = 307 / ny;
  for (let i = 0; i < ny; i++) {
    const y = i * sy;
    d += `M0 ${y.toFixed(1)} L0 ${(y + sy).toFixed(1)} L${t} ${(y + sy / 2).toFixed(1)} Z `;
    d += `M220 ${y.toFixed(1)} L220 ${(y + sy).toFixed(1)} L${220 - t} ${(y + sy / 2).toFixed(1)} Z `;
  }
  return d;
})();

/** Vague a spirales (rinceau courant) le long d'un cote */
function runningSpiral(x: number, y0: number, y1: number, dir: 1 | -1): string {
  const step = 20;
  let d = `M${x} ${y0}`;
  for (let y = y0; y + step <= y1; y += step) {
    const m = y + step / 2;
    d += ` C${x + dir * 6} ${y + 2} ${x + dir * 6} ${m - 4} ${x + dir * 1.6} ${m - 3}`;
    d += ` C${x - dir * 1.4} ${m - 2.4} ${x - dir * 0.6} ${m + 1.2} ${x + dir * 1.8} ${m + 0.6}`;
    d += ` M${x} ${m} C${x - dir * 6} ${m + 2} ${x - dir * 6} ${y + step - 2} ${x} ${y + step}`;
  }
  return d;
}

// ── Feles : chaque fele part d'un point du bord de l'oeuf et avance en zigzag vers le centre

/** Point d'une courbe de Bezier cubique */
const bez = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as Pt;
};
/** Les quatre arcs de l'oeuf, dans sa boite 100 x 100 */
const ARCS: [Pt, Pt, Pt, Pt][] = [
  [[50, 0], [76, 0], [100, 40], [100, 64]],
  [[100, 64], [100, 86], [78, 100], [50, 100]],
  [[50, 100], [22, 100], [0, 86], [0, 64]],
  [[0, 64], [0, 40], [24, 0], [50, 0]],
];
const CENTER = toCard([50, 60]);
/** Point fixe du grossissement du masque, en % de la boite de l'image */
const ORIGIN = `${(((CENTER[0] - IN.x) / IN.w) * 100).toFixed(1)}% ${(((CENTER[1] - IN.y) / IN.h) * 100).toFixed(1)}%`;

const f1 = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Le haut de la coquille vole en gros morceaux peints : un bout de contour et une pointe vers l'interieur */
const SHARDS = Array.from({ length: 12 }, (_, i) => {
  const arc = Math.floor(i / 3);
  const t0 = (i % 3) * 0.3 + 0.02;
  const a = toCard(bez(...ARCS[arc], t0));
  const m = toCard(bez(...ARCS[arc], t0 + 0.13));
  const b = toCard(bez(...ARCS[arc], t0 + 0.26));
  const ox = m[0] - CENTER[0];
  const oy = m[1] - CENTER[1];
  const n = Math.hypot(ox, oy);
  const tip: Pt = [m[0] - (ox / n) * 13 + (i % 2 ? 3 : -3), m[1] - (oy / n) * 13];
  const d = [a, m, b, tip].map((p) => f1([p[0] - m[0], p[1] - m[1]])).join(" ");
  return { x: m[0], y: m[1], d, dx: (ox / n) * 30, dy: (oy / n) * 30 - 10, r: (i % 2 ? 1 : -1) * (120 + i * 31) };
});

/** L'eclat de coquille du nom : bords casses en haut et en bas, peint comme la pysanka */
const TAG = (() => {
  const r = rng(77);
  const top: Pt[] = [];
  const bot: Pt[] = [];
  const n = 14;
  for (let k = 0; k <= n; k++) {
    const x = 16 + (188 * k) / n;
    // le haut se bombe un peu, comme la coquille
    const bow = Math.sin((Math.PI * k) / n) * 5;
    top.push([x, 226 - bow + (k % 2 ? -2.5 - r() * 2 : 1 + r() * 2)]);
    bot.push([x, 290 + (k % 2 ? 2 + r() * 2 : -1 - r() * 2)]);
  }
  const outline = `M${[...top, ...bot.reverse()].map(f1).join(" L")} Z`;
  const nt = 14;
  const step = 176 / nt;
  let teeth = "";
  for (let k = 0; k < nt; k++) {
    const x = 22 + k * step;
    teeth += `M${x.toFixed(1)} 272 L${(x + step).toFixed(1)} 272 L${(x + step / 2).toFixed(1)} 280 Z `;
  }
  return { outline, teeth };
})();

/** Fele de longueur len, en zigzag, depuis le point t de l'arc n */
function crack(arc: number, t: number, len: number, seed: number): { d: string; at: Pt } {
  const p = toCard(bez(...ARCS[arc], t));
  const dx = CENTER[0] - p[0];
  const dy = CENTER[1] - p[1];
  const n = Math.hypot(dx, dy);
  const ux = dx / n;
  const uy = dy / n;
  // Zigzag irregulier : pas et ecarts tires au sort, comme une vraie coquille
  const r = rng(seed * 97 + 13);
  const pts: Pt[] = [p];
  const steps = 8;
  let k = 0;
  for (let i = 1; i <= steps; i++) {
    k += (len / steps) * (0.6 + r() * 0.8);
    const w = (i % 2 ? 1 : -1) * (0.8 + r() * 2.6);
    pts.push([p[0] + ux * k - uy * w, p[1] + uy * k + ux * w]);
  }
  const line = (q: Pt[]) => `M${q.map((v) => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(" L")}`;
  // deux branches plus courtes, de part et d'autre
  const branch = (from: Pt, s: number) => {
    const q: Pt[] = [from];
    for (let i = 1; i <= 3; i++) {
      const a = (len / 6) * i;
      q.push([from[0] + ux * a * 0.6 - uy * a * s + (r() - 0.5) * 2, from[1] + uy * a * 0.6 + ux * a * s + (r() - 0.5) * 2]);
    }
    return line(q);
  };
  return { d: `${line(pts)} ${branch(pts[3], 1)} ${branch(pts[5], -1)}`, at: p };
}

/** Feles sur les cotes et en bas, loin du visage (zone x 25-75 %, y 8-45 % de l'image) */
const CRACKS = [crack(0, 0.72, 24, 1), crack(3, 0.32, 22, 2), crack(2, 0.45, 24, 3), crack(1, 0.4, 22, 4)];

/** Eclats de coquille qui tombent de l'origine des feles */
const CHIPS = CRACKS.flatMap((c, i) =>
  [0, 1].map((j) => ({ x: c.at[0], y: c.at[1], dx: (i % 2 ? -1 : 1) * (4 + j * 5), r: 30 + i * 50 + j * 70, k: j })),
);

export function Oeuf({ card, day }: P) {
  const year = card.eventId?.match(/(\d{4})$/)?.[1] ?? String(new Date().getFullYear());
  return (
    <div className="sk sk-po">
      <Layer className="po-art">
        {/* Frise : fond noir, dents de loup safran, filet creme */}
        <path d="M0 0 H220 V307 H0 Z M12 12 V295 H208 V12 Z" fillRule="evenodd" fill="#1a1110" />
        <path d={WOLF_TEETH} fill="#f2a516" />
        <rect x="12.6" y="12.6" width="194.8" height="281.8" fill="none" stroke="#f7efe1" strokeWidth="1.2" />
        {[
          [0, 0],
          [206, 0],
          [0, 293],
          [206, 293],
        ].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width="14" height="14" fill="#c62828" stroke="#1a1110" strokeWidth="0.8" />
            <polygon points={star(x + 7, y + 7, 8, 6.2, 2.6)} fill="#f2a516" />
          </g>
        ))}
        {/* Etoiles d'Alatyr et vagues a spirales autour de l'oeuf */}
        <g className="po-star">
          <polygon points={star(38, 40, 8, 10, 4.2)} fill="#f2a516" stroke="#1a1110" strokeWidth="0.8" />
          <circle cx="38" cy="40" r="2.6" fill="#c62828" />
        </g>
        <g className="po-star r">
          <polygon points={star(182, 40, 8, 10, 4.2)} fill="#f2a516" stroke="#1a1110" strokeWidth="0.8" />
          <circle cx="182" cy="40" r="2.6" fill="#c62828" />
        </g>
        <g className="po-flow" fill="none" stroke="#f2a516" strokeWidth="1.4" strokeLinecap="round">
          <path d={runningSpiral(19.5, 70, 210, 1)} />
          <path d={runningSpiral(200.5, 70, 210, -1)} />
        </g>
      </Layer>
      {/* L'oeuf tremble d'un bloc : image, contour et feles */}
      <div className="po-egg">
        <Win x={IN.x} y={IN.y} w={IN.w} h={IN.h} className="po-img" style={{ ...EGG_MASK, "--po-o": ORIGIN } as CSSProperties}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer className="po-rim">
          <g className="po-shell">
            <path d={EGG_CARD} fill="none" stroke="#1a1110" strokeWidth="5" />
            <path d={EGG_CARD} fill="none" stroke="#f2a516" strokeWidth="1.2" />
          </g>
          <g className="po-cracks" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {CRACKS.map((c, i) => (
              <g key={i}>
                <path d={c.d} pathLength={1} stroke="#f7efe1" strokeWidth="1.6" opacity="0.7" />
                <path d={c.d} pathLength={1} stroke="#1a1110" strokeWidth="0.9" />
              </g>
            ))}
          </g>
        </Layer>
      </div>
      <Layer className="po-chips">
        {CHIPS.map((c, i) => (
          <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`}>
            <polygon
              className="po-chip"
              style={{ "--dx": `${c.dx}px`, "--r": `${c.r}deg`, "--k": c.k } as CSSProperties}
              points="-2.6,-1.6 2.2,-2.2 1.6,2 -1.8,1.8"
              fill={c.k ? "#c62828" : "#f2a516"}
              stroke="#1a1110"
              strokeWidth="0.6"
            />
          </g>
        ))}
      </Layer>
      <Layer className="po-shards">
        {SHARDS.map((s, i) => (
          <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
            <polygon
              className="po-shard"
              style={{ "--dx": `${s.dx.toFixed(1)}px`, "--dy": `${s.dy.toFixed(1)}px`, "--r": `${s.r}deg` } as CSSProperties}
              points={s.d}
              fill={i % 2 ? "#1a1110" : "#c62828"}
              stroke="#f2a516"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </Layer>
      <Layer className="po-tag">
        <path d={TAG.outline} fill="#000" opacity="0.45" transform="translate(1.5 2.5)" />
        <path d={TAG.outline} fill="#1a1110" stroke="#f2a516" strokeWidth="1.4" strokeLinejoin="round" />
        <rect x="18" y="270" width="184" height="12" fill="#c62828" />
        <path d={TAG.teeth} fill="#f2a516" />
      </Layer>
      <div className="po-band">
        <b className="fr-line" style={{ fontSize: fit(card.name, 1.3, 17) }}>
          {card.name}
        </b>
      </div>
      <div className="po-anime fr-line">{card.anime}</div>
      <div className="po-meta fr-line">
        Pâques {year} · {rankTxt(card.rank)} · jour {day}
      </div>
    </div>
  );
}
