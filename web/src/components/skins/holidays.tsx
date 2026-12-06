import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { Card as CardT } from "../../types";
import "./holidays.css";
import { Tresor } from "./frames/tresor";
import { Phare } from "./frames/phare";
import { Automne } from "./frames/automne";
import { Lutherie } from "./frames/lutherie";
import { Medaille } from "./frames/medaille";

// ─────────────────────────────────────────────────────────────
// Skins des fetes : chacune imite un objet IMPRIME ou artisanal, dessine
// a plat avec des traits (papier decoupe, carton Art deco, plat de Quimper,
// flash de tatoueur, pysanka, partition, Ouija, herbier...).
// Regles : l'image couvre au moins la moitie de la carte, le visage reste
// libre, le texte est sur un fond plein et jamais sous 0.8em.
// Dessins dans le repere de la carte : viewBox 0 0 220 307 (10 u = 1em).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const rankTxt = (c: CardT) => (c.rank ? `#${c.rank}` : "#5000+");
const rankNum = (c: CardT) => (c.rank ? String(c.rank) : "5000+");
const yearOf = (c: CardT) => c.eventId?.match(/(\d{4})$/)?.[1] ?? String(new Date().getFullYear());
const ORD = (n: number) => (n === 1 ? "1re" : `${n}e`);
/** Taille de police reduite pour les noms longs (jamais sous 0.8em) */
const fit = (s: string, base: number, chars: number) =>
  `${Math.max(0.8, Math.min(base, (base * chars) / Math.max(1, s.length))).toFixed(2)}em`;

function Img({ card }: { card: CardT }) {
  return <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />;
}

/** Dessin plein cadre, dans le repere de la carte */
function Art({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
      {children}
    </svg>
  );
}

/** Masque CSS a partir d'un chemin dessine dans une boite 100 x 100 (etire a la boite de l'image) */
function shapeMask(d: string): CSSProperties {
  const m = `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${d}'/></svg>`,
  )}")`;
  return { WebkitMaskImage: m, maskImage: m, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" };
}

/** Etoile a n branches (points alternes) */
function star(cx: number, cy: number, n: number, r1: number, r2: number, rot = -Math.PI / 2): string {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + (i * Math.PI) / n;
    const r = i % 2 === 0 ? r1 : r2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

// ═════════════════════════════ NOEL : papier decoupe en couches

type Fir = [x: number, h: number, b: number];

/** Rangee de sapins a etages, remplie jusqu'au bas de la carte */
function firRow(trees: Fir[], y0: number): string {
  const f = (n: number) => n.toFixed(1);
  let d = `M-10 307 V${y0}`;
  for (const [x, h, b] of trees) {
    d += ` L${f(x - b)} ${y0} L${f(x - 0.45 * b)} ${f(y0 - 0.36 * h)} L${f(x - 0.74 * b)} ${f(y0 - 0.36 * h)} L${f(x - 0.3 * b)} ${f(y0 - 0.68 * h)}`;
    d += ` L${f(x - 0.52 * b)} ${f(y0 - 0.68 * h)} L${f(x)} ${f(y0 - h)} L${f(x + 0.52 * b)} ${f(y0 - 0.68 * h)} L${f(x + 0.3 * b)} ${f(y0 - 0.68 * h)}`;
    d += ` L${f(x + 0.74 * b)} ${f(y0 - 0.36 * h)} L${f(x + 0.45 * b)} ${f(y0 - 0.36 * h)} L${f(x + b)} ${y0}`;
  }
  return d + ` L230 ${y0} V307 Z`;
}

const FIRS_BACK = firRow(
  [
    [6, 44, 15],
    [34, 36, 13],
    [60, 46, 16],
    [88, 38, 13],
    [116, 42, 15],
    [142, 36, 13],
    [168, 46, 16],
    [196, 38, 14],
    [222, 44, 15],
  ],
  246,
);
const FIRS_MID = firRow(
  [
    [-6, 46, 15],
    [22, 40, 14],
    [48, 52, 18],
    [78, 42, 14],
    [104, 50, 17],
    [132, 40, 14],
    [160, 52, 17],
    [188, 42, 15],
    [214, 48, 16],
  ],
  262,
);
const SNOW_FRONT = "M-10 307 V238 C20 226 52 229 80 235 C108 241 134 224 166 228 C190 231 208 238 230 232 V307 Z";

/** Flocon en papier decoupe (6 bras) */
function PaperFlake({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="#f3ead7" strokeWidth="1.3" strokeLinecap="round">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1={-r} y1="0" x2={r} y2="0" />
          <path d={`M${r * 0.55} 0 l${r * 0.25} ${-r * 0.25} M${r * 0.55} 0 l${r * 0.25} ${r * 0.25} M${-r * 0.55} 0 l${-r * 0.25} ${-r * 0.25} M${-r * 0.55} 0 l${-r * 0.25} ${r * 0.25}`} fill="none" />
        </g>
      ))}
    </g>
  );
}

function Noel({ card, day }: P) {
  // Guirlande : fil en chainette, ornements suspendus
  const at = (t: number) => ({ x: 15 + 190 * t, y: 22 + 4 * 12 * t * (1 - t) });
  const hang = [1, 2, 3, 4, 5, 6, 7].map((k) => at(k / 8));
  return (
    <div className="sk sk-noel">
      <div className="no-img">
        <Img card={card} />
      </div>
      <i className="no-snow s1" />
      <Art className="no-garland">
        <path d="M15 22 Q110 46 205 22" fill="none" stroke="#f3ead7" strokeWidth="0.6" opacity="0.9" />
        {hang.map((p, i) => (
          <g key={i} className="no-orn" style={{ "--i": i } as CSSProperties}>
            <line x1={p.x} y1={p.y} x2={p.x} y2={p.y + 4.6} stroke="#f3ead7" strokeWidth="0.5" />
            {i % 2 === 0 ? (
              <polygon points={star(p.x, p.y + 11, 5, 6.6, 2.9)} fill="#f3ead7" stroke="#b9a684" strokeWidth="0.6" strokeLinejoin="round" />
            ) : (
              <PaperFlake x={p.x} y={p.y + 10.6} r={6} />
            )}
          </g>
        ))}
        {/* Etoile d'or a 8 branches */}
        <circle className="no-halo" cx="110" cy="15" r="20" fill="url(#no-glow)" />
        <g className="no-star">
          <polygon points={star(110, 15, 8, 12, 5)} fill="url(#no-gold)" stroke="#7a4e00" strokeWidth="0.8" strokeLinejoin="round" />
          <polygon points={star(110, 15, 8, 5.4, 2.4, -Math.PI / 2 + Math.PI / 8)} fill="#fff6d0" opacity="0.65" />
        </g>
      </Art>
      {/* Trois couches de papier, ombres portees dessinees (pas de filtre) */}
      <Art className="no-layer l1">
        <path d={FIRS_BACK} transform="translate(0 2.4)" fill="#000" opacity="0.35" />
        <path d={FIRS_BACK} fill="#1f4d3a" />
      </Art>
      <i className="no-snow s2" />
      <Art className="no-layer l2">
        <path d={FIRS_MID} transform="translate(0 2.4)" fill="#000" opacity="0.38" />
        <path d={FIRS_MID} fill="#2f6b4f" />
      </Art>
      <Art className="no-layer l3">
        <path d={SNOW_FRONT} transform="translate(0 2.6)" fill="#000" opacity="0.4" />
        <path d={SNOW_FRONT} fill="#f3ead7" />
      </Art>
      <i className="no-snow s3" />
      <div className="no-name" style={{ fontSize: fit(card.name, 1.5, 15) }}>{card.name}</div>
      <div className="no-anime">{card.anime}</div>
      <div className="no-tag">
        <div className="no-tag-card">
          <b>{rankTxt(card)}</b>
          <span>jour {day}</span>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════ NOUVEL AN : carton du Reveillon, Art deco

/** Image a redans : 3 marches de 0.8em de chaque cote (coordonnees en % de la boite) */
const NYE_STEPS = "polygon(0 13.5%, 8% 13.5%, 8% 9%, 18% 9%, 18% 4.5%, 30% 4.5%, 30% 0, 70% 0, 70% 4.5%, 82% 4.5%, 82% 9%, 92% 9%, 92% 13.5%, 100% 13.5%, 100% 100%, 0 100%)";
const NYE_BOX = { x: 19.8, y: 55.3, w: 180.4, h: 178 };
const NYE_OUTLINE = (() => {
  const pts: [number, number][] = [
    [0, 100], [0, 13.5], [8, 13.5], [8, 9], [18, 9], [18, 4.5], [30, 4.5], [30, 0],
    [70, 0], [70, 4.5], [82, 4.5], [82, 9], [92, 9], [92, 13.5], [100, 13.5], [100, 100],
  ];
  return "M" + pts.map(([px, py]) => `${(NYE_BOX.x + (px / 100) * NYE_BOX.w).toFixed(1)} ${(NYE_BOX.y + (py / 100) * NYE_BOX.h).toFixed(1)}`).join(" L") + " Z";
})();

/** Gerbes du Nouvel An : hors de l'image (coins du haut, coins du bas) */
const FIREWORKS = [
  { x: 34, y: 32, r: 13, c: "#fff0bf" },
  { x: 188, y: 34, r: 11, c: "#ffd36b" },
  { x: 22, y: 262, r: 9, c: "#ffe6a8" },
  { x: 198, y: 268, r: 10, c: "#fff0bf" },
];

function Serpentin({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="url(#ny-gold)" strokeWidth="1.3" strokeLinecap="round" strokeDasharray="0.1 2.6" />;
}

function NouvelAn({ card, day }: P) {
  const cx = 110;
  const cy = NYE_BOX.y;
  const rays = Array.from({ length: 13 }, (_, i) => Math.PI + (i * Math.PI) / 12);
  return (
    <div className="sk sk-nye">
      <Art className="ny-deco">
        {/* Doubles filets d'or */}
        <rect x="8" y="8" width="204" height="291" fill="none" stroke="url(#ny-gold)" strokeWidth="1.2" />
        <rect x="10.8" y="10.8" width="198.4" height="285.4" fill="none" stroke="url(#ny-gold)" strokeWidth="0.5" />
        {/* Eventail a 13 rayons, graduations d'horloge, aiguilles sur XII */}
        <g stroke="url(#ny-gold)" fill="none">
          {rays.map((a, i) => (
            <line key={i} x1={cx + Math.cos(a) * 12} y1={cy + Math.sin(a) * 12} x2={cx + Math.cos(a) * 46} y2={cy + Math.sin(a) * 46} strokeWidth="1" />
          ))}
          <path d={`M${cx - 46} ${cy} A46 46 0 0 1 ${cx + 46} ${cy}`} strokeWidth="1.2" />
          <path d={`M${cx - 31} ${cy} A31 31 0 0 1 ${cx + 31} ${cy}`} strokeWidth="0.6" />
          <path d={`M${cx - 12} ${cy} A12 12 0 0 1 ${cx + 12} ${cy}`} strokeWidth="1" />
          {rays.map((a, i) => {
            const long = i % 3 === 0;
            return (
              <line key={`t${i}`} x1={cx + Math.cos(a) * 46} y1={cy + Math.sin(a) * 46} x2={cx + Math.cos(a) * (long ? 52 : 49.5)} y2={cy + Math.sin(a) * (long ? 52 : 49.5)} strokeWidth={long ? 1.6 : 0.9} />
            );
          })}
        </g>
        <g stroke="url(#ny-gold)" strokeLinecap="round">
          <line x1={cx} y1={cy} x2={cx} y2={cy - 40} strokeWidth="1.1" />
          <line x1={cx} y1={cy} x2={cx} y2={cy - 27} strokeWidth="2.2" />
        </g>
        {/* Serpentins dores, dans les coins seulement */}
        <Serpentin d="M15 46 C14 30 26 18 40 20 C50 22 50 33 41 33 C34 33 36 25 43 26" />
        <Serpentin d="M205 46 C206 30 194 18 180 20 C170 22 170 33 179 33 C186 33 184 25 177 26" />
        <Serpentin d="M16 252 C18 268 30 282 46 284 C56 285 58 276 50 274 C43 272 42 280 48 282" />
        <Serpentin d="M204 252 C202 268 190 282 174 284 C164 285 162 276 170 274 C177 272 178 280 172 282" />
        {/* Feux d'artifice au trait : chaque gerbe se trace, eclate puis s'eteint, en boucle */}
        {FIREWORKS.map((f, k) => (
          <g key={k} className="ny-fw" style={{ "--k": k } as CSSProperties} stroke={f.c} strokeWidth="0.8" strokeLinecap="round">
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2 + k;
              return <line key={i} x1={f.x + Math.cos(a) * 2} y1={f.y + Math.sin(a) * 2} x2={f.x + Math.cos(a) * f.r} y2={f.y + Math.sin(a) * f.r} pathLength={1} />;
            })}
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2 + k;
              return <circle key={`d${i}`} className="ny-ember" cx={f.x + Math.cos(a) * (f.r + 2.4)} cy={f.y + Math.sin(a) * (f.r + 2.4)} r="0.9" fill={f.c} stroke="none" />;
            })}
          </g>
        ))}
      </Art>
      <div className="ny-img" style={{ clipPath: NYE_STEPS }}>
        <Img card={card} />
      </div>
      <Art className="ny-frame">
        <path d={NYE_OUTLINE} fill="none" stroke="url(#ny-gold)" strokeWidth="1.4" />
      </Art>
      <div className="ny-year">{yearOf(card)}</div>
      <div className="ny-name" style={{ fontSize: fit(card.name, 1.35, 17) }}>{card.name}</div>
      <div className="ny-anime">{card.anime}</div>
      <div className="ny-meta">
        N° {rankNum(card)} · {ORD(day)} coupe
      </div>
    </div>
  );
}

// Epiphanie : voir frames/tresor.tsx (Tresor des rois)

// ═════════════════════════════ SAINT-VALENTIN : flash de tatoueur

const HEART = "M50 15 C45 5 36 1 26 1 C11 1 1 13 1 29 C1 52 24 70 50 99 C76 70 99 52 99 29 C99 13 89 1 74 1 C64 1 55 5 50 15 Z";
const HEART_BOX = { x: 19.8, y: 24.6, w: 180.4, h: 218 };
/** Le meme coeur, dans le repere de la carte (pour l'encrer) */
const HEART_CARD = HEART.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) =>
  `${(HEART_BOX.x + (+x / 100) * HEART_BOX.w).toFixed(1)} ${(HEART_BOX.y + (+y / 100) * HEART_BOX.h).toFixed(1)}`,
);

const HEART_MASK = shapeMask(HEART);

function Swallow({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke="#141414" strokeWidth="1.1" strokeLinejoin="round">
      <path d="M-9 1 L-19 -4 L-15 1.6 L-19.5 7 Z" fill="#1b2a4a" />
      <path d="M-10 1.2 C-6 -2 0 -3 6 -2 C10 -1.4 13 0 14.5 1.6 C13 3 10 4.4 6 4.6 C0 5 -6 4 -10 1.2 Z" fill="#1b2a4a" />
      <path d="M-6 3.4 C-2 5 4 5.4 8 4.4 C5 6.4 -2 6.8 -6 3.4 Z" fill="#f7f0dc" />
      <circle cx="11.6" cy="-0.4" r="3.6" fill="#1b2a4a" />
      <path d="M10.4 1.8 C12 2.6 13.6 2.6 14.8 1.8 C13.8 3.8 11.6 4.2 10 3.4 Z" fill="#c8102e" />
      <path d="M14.6 -1 L18.4 -0.2 L14.6 0.8 Z" fill="#141414" />
      <circle cx="12.4" cy="-1.2" r="0.6" fill="#fff" stroke="none" />
      <g className="fl-wing">
        <path d="M-1 -1 C-3 -8 -8 -13 -17 -15 C-11 -10 -8 -6 -7 -1.6 Z" fill="#1b2a4a" />
        <path d="M-4 -3.8 C-7 -7 -10 -9 -13 -10" fill="none" stroke="#f7f0dc" strokeWidth="0.8" />
      </g>
    </g>
  );
}

function TattooRose({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke="#141414" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-6 8 C-14 12 -22 10 -26 4 C-18 2 -11 3 -6 8 Z" fill="#3d7a3a" />
      <path d="M-24 5 C-18 5.6 -12 6.4 -7 8" fill="none" strokeWidth="0.7" />
      <path d="M6 9 C13 14 22 14 26 8 C18 5 11 6 6 9 Z" fill="#3d7a3a" />
      <path d="M24 9 C18 9.4 12 9 7 9" fill="none" strokeWidth="0.7" />
      <path d="M-14 2 C-15 -8 -8 -14 0 -13 C8 -14 15 -8 14 2 C13 10 6 14 0 14 C-6 14 -13 10 -14 2 Z" fill="#c8102e" />
      <path d="M-14 2 C-8 6 -3 6 0 4 C3 6 8 6 14 2" fill="none" strokeWidth="1" />
      <path d="M-7 -2 C-7 -8 0 -10 4 -7 C8 -4 6 2 1 3 C-3 4 -4 0 -1 -1" fill="none" strokeWidth="1" />
      <path d="M-9 -6 C-7 -9 -4 -10 -2 -10" fill="none" stroke="#fff" strokeWidth="1" opacity="0.8" />
    </g>
  );
}

function Valentin({ card, day }: P) {
  return (
    <div className="sk sk-flash">
      <div className="fl-img" style={HEART_MASK}>
        <Img card={card} />
      </div>
      <Art className="fl-ink">
        {/* Coeur : halo qui bat, contour noir et bande rouge traces a l'encre, reflet */}
        <path className="fl-beat" d={HEART_CARD} fill="none" stroke="#ff3d6a" strokeWidth="20" strokeLinejoin="round" />
        <path className="fl-trace" d={HEART_CARD} pathLength={1} fill="none" stroke="#141414" strokeWidth="12" strokeLinejoin="round" />
        <path className="fl-trace t2" d={HEART_CARD} pathLength={1} fill="none" stroke="#c8102e" strokeWidth="5" strokeLinejoin="round" />
        <path d={HEART_CARD} fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="26 300" strokeDashoffset="-16" strokeLinecap="round" opacity="0.9" />
        <g className="fl-pop">
          <Swallow x={24} y={20} />
          <Swallow x={196} y={20} flip />
          <TattooRose x={38} y={226} s={1.05} r={-14} />
          <TattooRose x={182} y={226} s={1.05} r={14} />
        </g>
        {/* Banderole a queues fourchues */}
        <g stroke="#141414" strokeWidth="2" strokeLinejoin="round" transform="translate(0 88)">
          <path d="M26 160 L6 163 L14 171.5 L5 181 L26 180 Z" fill="#e3d9bd" />
          <path d="M194 160 L214 163 L206 171.5 L215 181 L194 180 Z" fill="#e3d9bd" />
          <path d="M22 156 C70 148 150 148 198 156 L198 178 C150 170 70 170 22 178 Z" fill="#f7f0dc" />
        </g>
      </Art>
      <div className="fl-name" style={{ fontSize: fit(card.name, 1.4, 16) }}>{card.name}</div>
      <div className="fl-anime">{card.anime}</div>
      <div className="fl-num">
        <b>№ {rankNum(card)}</b>
        <span>
          Saint-Valentin {yearOf(card)} · jour {day}
        </span>
      </div>
    </div>
  );
}

// ═════════════════════════════ PAQUES : pysanka

const EGG = "M50 0 C76 0 100 40 100 64 C100 86 78 100 50 100 C22 100 0 86 0 64 C0 40 24 0 50 0 Z";
const EGG_BOX = { x: 26.4, y: 18.4, w: 167.2, h: 205.7 };
const EGG_CARD = EGG.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) =>
  `${(EGG_BOX.x + (+x / 100) * EGG_BOX.w).toFixed(1)} ${(EGG_BOX.y + (+y / 100) * EGG_BOX.h).toFixed(1)}`,
);

const EGG_MASK = shapeMask(EGG);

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

function Paques({ card, day }: P) {
  return (
    <div className="sk sk-pysanka">
      <Art className="py-art">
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
        <g className="py-star">
          <polygon points={star(38, 40, 8, 10, 4.2)} fill="#f2a516" stroke="#1a1110" strokeWidth="0.8" />
          <circle cx="38" cy="40" r="2.6" fill="#c62828" />
        </g>
        <g className="py-star r">
          <polygon points={star(182, 40, 8, 10, 4.2)} fill="#f2a516" stroke="#1a1110" strokeWidth="0.8" />
          <circle cx="182" cy="40" r="2.6" fill="#c62828" />
        </g>
        <g className="py-flow" fill="none" stroke="#f2a516" strokeWidth="1.4" strokeLinecap="round">
          <path d={runningSpiral(19.5, 70, 210, 1)} />
          <path d={runningSpiral(200.5, 70, 210, -1)} />
        </g>
        {/* Contour de l'oeuf : noir 0.25em, filet safran */}
        <path d={EGG_CARD} fill="none" stroke="#1a1110" strokeWidth="5" />
        <path d={EGG_CARD} fill="none" stroke="#f2a516" strokeWidth="1.2" />
      </Art>
      <div className="py-img" style={EGG_MASK}>
        <Img card={card} />
      </div>
      <Art className="py-rim">
        <path d={EGG_CARD} fill="none" stroke="#1a1110" strokeWidth="5" />
        <path d={EGG_CARD} fill="none" stroke="#f2a516" strokeWidth="1.2" />
      </Art>
      <div className="py-band">
        <b style={{ fontSize: fit(card.name, 1.3, 17) }}>{card.name}</b>
      </div>
      <div className="py-anime">{card.anime}</div>
      <div className="py-meta">
        Pâques {yearOf(card)} · {rankTxt(card)} · jour {day}
      </div>
    </div>
  );
}

// Fete de la musique : voir frames/lutherie.tsx (Lutherie)
// 14 juillet : voir frames/medaille.tsx (Medaille)

// ═════════════════════════════ HALLOWEEN : planche Ouija

/** Lettres reparties sur un arc de cercle centre en (110, cy), rayon r, demi-ouverture span (rad) */
function arcLetters(letters: string, cy: number, r: number, span: number) {
  const n = letters.length;
  return letters.split("").map((ch, i) => {
    const a = -span + (2 * span * i) / (n - 1);
    const x = 110 + r * Math.sin(a);
    const y = cy - r * Math.cos(a);
    return (
      <text key={ch} x={x.toFixed(1)} y={y.toFixed(1)} transform={`rotate(${((a * 180) / Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}>
        {ch}
      </text>
    );
  });
}

/** Image du Ouija : boite x 9-91 %, y 16-66 %, haut en arc */
const OJ_TOP = 18;
const OJ_BOX = { x: 19.8, y: 49.1, w: 180.4, h: 174 };
const OJ_OUTLINE = `M${OJ_BOX.x} ${OJ_BOX.y + OJ_BOX.h} V${(OJ_BOX.y + (OJ_TOP / 100) * OJ_BOX.h).toFixed(1)} Q110 ${(OJ_BOX.y - 0.06 * OJ_BOX.h).toFixed(1)} ${OJ_BOX.x + OJ_BOX.w} ${(OJ_BOX.y + (OJ_TOP / 100) * OJ_BOX.h).toFixed(1)} V${OJ_BOX.y + OJ_BOX.h} Z`;
const OJ_MASK = shapeMask(`M0 100 V${OJ_TOP} Q50 -6 100 ${OJ_TOP} V100 Z`);

function Ouija({ card, day }: P) {
  const letters1 = "ABCDEFGHIJKLM";
  const letters2 = "NOPQRSTUVWXYZ";
  return (
    <div className="sk sk-ouija">
      <Art className="oj-print">
        <g fill="#1e120a" fontFamily="'IM Fell English SC', serif" fontSize="9.4" textAnchor="middle">
          {arcLetters(letters1, 207.97, 187, 0.47)}
          {arcLetters(letters2, 212.26, 169, 0.4)}
        </g>
        {/* Soleil grave et OUI, lune et NON */}
        <g stroke="#1e120a" strokeWidth="0.8" fill="none">
          <circle cx="16" cy="14" r="4.2" fill="#1e120a" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={16 + Math.cos(a) * 5.6} y1={14 + Math.sin(a) * 5.6} x2={16 + Math.cos(a) * (i % 2 ? 7.4 : 8.6)} y2={14 + Math.sin(a) * (i % 2 ? 7.4 : 8.6)} />;
          })}
          <path d="M207 8 A6.6 6.6 0 1 0 207 20.4 A5 5 0 1 1 207 8 Z" fill="#1e120a" />
        </g>
        <g fill="#1e120a" fontFamily="'IM Fell English SC', serif" fontSize="9.6">
          <text x="27" y="17.6">
            OUI
          </text>
          <text x="193" y="17.6" textAnchor="end">
            NON
          </text>
        </g>
        {/* Lisere de l'image, en arc sous les lettres */}
        <path d={OJ_OUTLINE} fill="none" stroke="#1e120a" strokeWidth="1.6" />
      </Art>
      <div className="oj-img" style={OJ_MASK}>
        <Img card={card} />
      </div>
      <i className="oj-candle l" />
      <i className="oj-candle r" />
      <div className="oj-digits">
        {"1234567890".split("").map((d) => (
          <span key={d} className={+d === day ? "is-day" : undefined}>
            {d}
          </span>
        ))}
      </div>
      <div className="oj-name" style={{ fontSize: fit(card.name, 1.4, 14) }}>{card.name}</div>
      <div className="oj-anime">{card.anime}</div>
      <div className="oj-bye">AU REVOIR</div>
      <div className="oj-planchette" style={{ "--dx": (10.84 + ((day + 9) % 10) * 8.7).toFixed(2) } as CSSProperties}>
        <svg viewBox="0 0 50 54" aria-hidden>
          <path d="M25 52 C14 44 2 34 2 18 C2 8 10 2 18 2 C22 2 24 4 25 6 C26 4 28 2 32 2 C40 2 48 8 48 18 C48 34 36 44 25 52 Z" fill="#f3e7cf" stroke="#1e120a" strokeWidth="1.4" />
          <circle cx="25" cy="22" r="10.5" fill="#2a1a0f" opacity="0.18" />
          <circle cx="25" cy="22" r="10" fill="none" stroke="#1e120a" strokeWidth="1.2" />
        </svg>
        <b style={{ fontSize: rankTxt(card).length > 4 ? "0.8em" : "0.95em" }}>{rankTxt(card)}</b>
      </div>
    </div>
  );
}

// Thanksgiving : voir frames/automne.tsx (Foret d'automne)

export const HOLIDAY_SKINS: Record<string, (p: P) => ReactElement> = {
  thanksgiving: Automne,
  noel: Noel,
  "nouvel-an": NouvelAn,
  epiphanie: Tresor,
  chandeleur: Phare,
  "saint-valentin": Valentin,
  paques: Paques,
  "fete-de-la-musique": Lutherie,
  "14-juillet": Medaille,
  halloween: Ouija,
};
