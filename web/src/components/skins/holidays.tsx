import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { Card as CardT } from "../../types";
import "./holidays.css";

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

// ═════════════════════════════ EPIPHANIE : la couronne des rois

const CROWN = (() => {
  const x0 = 19.8;
  const w = 180.4;
  const n = 7;
  const step = w / n;
  let d = `M${x0} 55 V37`;
  for (let i = 0; i < n; i++) {
    d += ` L${(x0 + (i + 0.5) * step).toFixed(1)} 14 L${(x0 + (i + 1) * step).toFixed(1)} 37`;
  }
  return d + ` V55 Z`;
})();

function Epiphanie({ card, day }: P) {
  const step = 180.4 / 7;
  return (
    <div className="sk sk-galette">
      <div className="ga-img">
        <Img card={card} />
      </div>
      <Art className="ga-crown">
        <path d={CROWN} transform="translate(0 2)" fill="#000" opacity="0.3" />
        <path d={CROWN} fill="url(#ga-paper)" stroke="#8a5a12" strokeWidth="1" strokeLinejoin="round" />
        {/* Pli clair et pointilles gaufres */}
        <path d="M21 39.4 H199" stroke="#fff6d6" strokeWidth="0.8" opacity="0.8" />
        <path d="M21 52.6 H199" stroke="#fff3c4" strokeWidth="1" strokeDasharray="0.1 2.2" strokeLinecap="round" />
        {/* Losanges imprimes sur les pointes */}
        {Array.from({ length: 7 }, (_, i) => {
          const x = 19.8 + (i + 0.5) * step;
          return <path key={i} d={`M${x} 22 L${x + 3.4} 28 L${x} 34 L${x - 3.4} 28 Z`} fill={i % 2 ? "#1e4fa8" : "#c62828"} stroke="#8a5a12" strokeWidth="0.4" />;
        })}
      </Art>
      <div className="ga-name" style={{ fontSize: fit(card.name, 1.1, 20) }}>{card.name}</div>
      <div className="ga-anime">{card.anime}</div>
      <div className="ga-title">Épiphanie {yearOf(card)}</div>
      <div className="ga-part">{ORD(day)} part de la galette</div>
      <div className="ga-feve" title="Rang AniList">
        <svg viewBox="0 0 34 24" aria-hidden>
          <ellipse cx="17" cy="12.6" rx="16" ry="10.8" fill="#8f877a" opacity="0.5" />
          <ellipse cx="17" cy="12" rx="16" ry="10.8" fill="url(#ga-porcelain)" stroke="#b8b0a0" strokeWidth="0.6" />
          <path d="M11.4 7.6 L12.4 3.6 L14.6 6 L17 2.6 L19.4 6 L21.6 3.6 L22.6 7.6 Z" fill="#1e4fa8" />
          <ellipse cx="11" cy="7" rx="4" ry="2" fill="#fff" opacity="0.7" transform="rotate(-20 11 7)" />
        </svg>
        <b>{rankTxt(card)}</b>
      </div>
    </div>
  );
}

// ═════════════════════════════ CHANDELEUR : plat de Quimper

/** Motifs peints au pinceau sur l'aile du plat */
function QuimperFlower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-1 3 C-4 5 -6 5 -8 4 M1 3 C4 5 6 5 8 4" stroke="#3a7d44" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      {[0, 90, 180, 270].map((a) => (
        <circle key={a} cx={2.6 * Math.cos((a * Math.PI) / 180)} cy={2.6 * Math.sin((a * Math.PI) / 180) - 1} r="1.7" fill="#23408e" />
      ))}
      <circle cx="0" cy="-1" r="1.3" fill="#e8b923" />
    </g>
  );
}
function QuimperSprig({ x, y, r = 0 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M-7 3 C-3 1 2 -1 7 -4" stroke="#3a7d44" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      {[-4, 0, 4].map((t, i) => (
        <ellipse key={i} cx={t} cy={-t * 0.4 - 1.6} rx="1.9" ry="0.9" transform={`rotate(-35 ${t} ${-t * 0.4 - 1.6})`} fill="#3a7d44" />
      ))}
      <circle cx="7.6" cy="-4.6" r="1.4" fill="#c0392b" />
    </g>
  );
}
/** Moucheture d'hermine */
function Ermine({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#23408e">
      <circle cx="0" cy="-4" r="1.1" />
      <circle cx="-2.4" cy="-2.6" r="1.1" />
      <circle cx="2.4" cy="-2.6" r="1.1" />
      <path d="M0 -2.4 C1.6 0 2.6 3 1.6 6 L0 4 L-1.6 6 C-2.6 3 -1.6 0 0 -2.4 Z" />
    </g>
  );
}

function Chandeleur({ card, day }: P) {
  const motifs: ReactElement[] = [];
  const top = [44, 82, 138, 176];
  top.forEach((x, i) => motifs.push(i % 2 ? <Ermine key={`t${i}`} x={x} y={13} /> : <QuimperFlower key={`t${i}`} x={x} y={13} />));
  [56, 104, 152, 200].forEach((y, i) => {
    motifs.push(i % 2 ? <Ermine key={`l${i}`} x={11.5} y={y} /> : <QuimperSprig key={`l${i}`} x={11.5} y={y} r={-70} />);
    motifs.push(i % 2 ? <QuimperSprig key={`r${i}`} x={208.5} y={y} r={110} /> : <Ermine key={`r${i}`} x={208.5} y={y} />);
  });
  motifs.push(<QuimperFlower key="b0" x={18} y={296} />, <QuimperFlower key="b1" x={202} y={296} />);
  return (
    <div className="sk sk-quimper">
      <Art className="qp-paint">
        <rect x="3" y="3" width="214" height="301" rx="9" fill="none" stroke="#e8b923" strokeWidth="2.2" />
        <rect x="6.6" y="6.6" width="206.8" height="293.8" rx="7" fill="none" stroke="#23408e" strokeWidth="1.2" />
        {motifs}
        {/* Filets doubles autour du medaillon */}
        <rect x="20.2" y="20.6" width="179.6" height="198.3" rx="10.5" fill="none" stroke="#23408e" strokeWidth="1.4" />
        <rect x="17.4" y="17.8" width="185.2" height="203.9" rx="12" fill="none" stroke="#23408e" strokeWidth="0.6" />
        {/* Crepe pliee et chandelle, peintes en deux aplats */}
        <g transform="translate(24 262)">
          <path d="M-10 6 L10 6 A20 20 0 0 0 -10 -14 Z" fill="#e9c46a" stroke="#b07a2a" strokeWidth="1" strokeLinejoin="round" />
          <path d="M-6 2 q3 -2 5 0 M0 -4 q3 -1 4 2 M-7 -6 q2 -1 3 1" stroke="#b07a2a" strokeWidth="0.9" fill="none" strokeLinecap="round" />
        </g>
        <g transform="translate(196 258)">
          <rect x="-2.6" y="-6" width="5.2" height="20" fill="#23408e" />
          <path d="M-6 14 H6" stroke="#23408e" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M0 -15 C3 -11 3 -8 0 -7 C-3 -8 -3 -11 0 -15 Z" fill="#e8b923" />
          <path d="M0 -12 C1.2 -10 1.2 -8.8 0 -8.2 C-1.2 -8.8 -1.2 -10 0 -12 Z" fill="#c0392b" />
        </g>
      </Art>
      <div className="qp-img">
        <Img card={card} />
      </div>
      <div className="qp-name" style={{ fontSize: fit(card.name, 1.5, 16) }}>{card.name}</div>
      <div className="qp-anime">{card.anime}</div>
      <div className="qp-label">Chandeleur · 2 février</div>
      <div className="qp-rank">
        {rankTxt(card)} · crêpe n° {day}
      </div>
    </div>
  );
}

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

// ═════════════════════════════ FETE DE LA MUSIQUE : partition ancienne

function staffLines(y: number, x0: number, x1: number) {
  return Array.from({ length: 5 }, (_, i) => <line key={i} x1={x0} x2={x1} y1={y + i * 3.1} y2={y + i * 3.1} />);
}

type Note = { x: number; s: number; beam?: boolean };

/** Notes : tete inclinee de -20 degres, hampe, croche si `beam` */
function Notes({ y, notes, from = 0 }: { y: number; notes: Note[]; from?: number }) {
  return (
    <g>
      {notes.map((n, i) => {
        const ny = y + 12.4 - n.s * 1.55;
        const up = n.s < 4;
        return (
          <g key={i} className="sc-note" style={{ "--i": from + i } as CSSProperties}>
            <ellipse cx={n.x} cy={ny} rx="2.3" ry="1.6" transform={`rotate(-20 ${n.x} ${ny})`} fill="#2a2420" />
            <line x1={up ? n.x + 2.1 : n.x - 2.1} y1={ny} x2={up ? n.x + 2.1 : n.x - 2.1} y2={up ? ny - 10 : ny + 10} stroke="#2a2420" strokeWidth="0.8" />
            {n.beam && <path d={up ? `M${n.x + 2.1} ${ny - 10} q3 2.4 2.6 6` : `M${n.x - 2.1} ${ny + 10} q3 -2.4 2.6 -6`} stroke="#2a2420" strokeWidth="1" fill="none" />}
          </g>
        );
      })}
    </g>
  );
}

function Musique({ card, day }: P) {
  return (
    <div className="sk sk-score">
      <Art className="sc-ink">
        <g stroke="#2a2420" strokeWidth="0.5">
          {staffLines(18.6, 8, 212)}
          {staffLines(266, 8, 212)}
        </g>
        <path d="M209 266 V278.4 M211.6 266 V278.4" stroke="#2a2420" strokeWidth="0.7" />
        <path d="M211.6 266 V278.4" stroke="#2a2420" strokeWidth="1.8" />
        <Notes
          y={18.6}
          notes={[
            { x: 52, s: 2 },
            { x: 62, s: 4, beam: true },
            { x: 72, s: 5 },
            { x: 86, s: 3 },
            { x: 100, s: 6, beam: true },
            { x: 150, s: 5 },
            { x: 162, s: 3, beam: true },
            { x: 176, s: 1 },
            { x: 190, s: 4 },
          ]}
        />
        <Notes
          y={266}
          from={9}
          notes={[
            { x: 34, s: 3 },
            { x: 46, s: 5, beam: true },
            { x: 58, s: 6 },
            { x: 72, s: 4 },
            { x: 86, s: 2, beam: true },
            { x: 100, s: 3 },
            { x: 116, s: 5 },
            { x: 130, s: 7, beam: true },
            { x: 144, s: 6 },
            { x: 158, s: 4 },
            { x: 172, s: 3, beam: true },
            { x: 186, s: 1 },
            { x: 198, s: 2 },
          ]}
        />
        {/* Filets fin et gras autour de l'image */}
        <rect x="16.8" y="36.9" width="186.4" height="187.1" fill="none" stroke="#2a2420" strokeWidth="0.5" />
        <rect x="18.8" y="38.9" width="182.4" height="183.1" fill="none" stroke="#2a2420" strokeWidth="1.8" />
      </Art>
      <div className="sc-clef" aria-hidden>
        𝄞
      </div>
      <div className="sc-opus">
        Op. {rankNum(card)} · n° {day}
      </div>
      <div className="sc-img">
        <Img card={card} />
      </div>
      <div className="sc-name" style={{ fontSize: fit(card.name, 1.45, 15) }}>{card.name}</div>
      <div className="sc-anime">d'après {card.anime}</div>
      <div className="sc-tempo">Allegro con brio</div>
    </div>
  );
}

// ═════════════════════════════ 14 JUILLET : bal populaire

const FLAGS = ["#1f3fbf", "#f4f1ea", "#e1262d"];

function Burst({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g className="bl-burst" stroke={color} strokeLinecap="round">
      <g strokeWidth="1.25" strokeDasharray="0.1 2.4">
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <line key={i} x1={x + Math.cos(a) * r * 0.22} y1={y + Math.sin(a) * r * 0.22} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} />;
        })}
      </g>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <circle key={i} cx={x + Math.cos(a) * r * 1.08} cy={y + Math.sin(a) * r * 1.08} r="0.9" fill={color} stroke="none" />;
      })}
    </g>
  );
}

function Juillet({ card, day }: P) {
  const at = (t: number) => ({ x: 4 + 212 * t, y: 6 + 4 * 9 * t * (1 - t) });
  return (
    <div className="sk sk-bal">
      <div className="bl-img">
        <Img card={card} />
      </div>
      <Art className="bl-art">
        <Burst x={38} y={54} r={21} color="#fff6d6" />
        <Burst x={184} y={50} r={16} color="#ff8a8f" />
        <Burst x={24} y={286} r={11} color="#9fb4ff" />
        <Burst x={196} y={288} r={12} color="#ff8a8f" />
        {/* Guirlande de 9 fanions */}
        <path d="M4 6 Q110 24 216 6" fill="none" stroke="#f4f1ea" strokeWidth="0.7" />
        {Array.from({ length: 9 }, (_, i) => {
          const p = at((i + 0.5) / 9);
          const c = FLAGS[i % 3];
          return (
            <g key={i}>
              <path d={`M${p.x - 8} ${p.y - 0.6} L${p.x + 8} ${p.y + 0.6} L${p.x} ${p.y + 20} Z`} transform={`translate(0 2)`} fill="#000" opacity="0.3" />
              <path d={`M${p.x - 8} ${p.y - 0.6} L${p.x + 8} ${p.y + 0.6} L${p.x} ${p.y + 20} Z`} fill={c} stroke="#0b1640" strokeWidth="0.6" strokeLinejoin="round" />
            </g>
          );
        })}
      </Art>
      <div className="bl-banner">
        <span>Bal du 14 Juillet</span>
        <b style={{ fontSize: fit(card.name, 1.5, 14) }}>{card.name}</b>
      </div>
      <div className="bl-anime">{card.anime}</div>
      <div className="bl-meta">
        <em>{rankTxt(card)}</em> · {yearOf(card)} · {ORD(day)} valse
      </div>
    </div>
  );
}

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

// ═════════════════════════════ THANKSGIVING : herbier d'automne

const MAPLE =
  "M12 1.5l1.7 4.4 3.1-1.7-.8 4.8 4.2-1-2.3 3.8 3.1 1.5-4.6 2.1.8 2.9-4.4-1.3V23h-1.6v-5.9l-4.4 1.3.8-2.9-4.6-2.1 3.1-1.5-2.3-3.8 4.2 1-.8-4.8 3.1 1.7z";
const OAK =
  "M0 -18 C4 -16 2 -12 6 -10 C10 -9 7 -5 9 -2 C12 0 8 3 9 6 C10 9 5 10 4 13 C3 16 1 17 0 18 C-1 17 -3 16 -4 13 C-5 10 -10 9 -9 6 C-8 3 -12 0 -9 -2 C-7 -5 -10 -9 -6 -10 C-2 -12 -4 -16 0 -18 Z";
const GINKGO = "M0 14 L0 3 C-9 1 -15 -7 -14 -14 C-8 -16 -2 -15 0 -12 C2 -15 8 -16 14 -14 C15 -7 9 1 0 3";
const BIRCH = "M0 -16 C7 -10 9 -2 7 6 C5 11 2 14 0 16 C-2 14 -5 11 -7 6 C-9 -2 -7 -10 0 -16 Z";

type Leaf = { kind: "maple" | "oak" | "ginkgo" | "birch"; x: number; y: number; r: number; s: number; c: string };

const LEAVES: Leaf[] = [
  { kind: "maple", x: 17, y: 20, r: -24, s: 1.35, c: "#b5541c" },
  { kind: "oak", x: 203, y: 24, r: 28, s: 1, c: "#7a2e0e" },
  { kind: "ginkgo", x: 128, y: 14, r: 8, s: 0.85, c: "#d98e04" },
  { kind: "birch", x: 16, y: 124, r: -20, s: 1, c: "#8a8a2b" },
  { kind: "maple", x: 205, y: 136, r: 22, s: 1.1, c: "#a63d2a" },
  { kind: "oak", x: 17, y: 206, r: 150, s: 0.95, c: "#d98e04" },
  { kind: "ginkgo", x: 204, y: 210, r: -150, s: 0.85, c: "#b5541c" },
];

function PressedLeaf({ l }: { l: Leaf }) {
  const vein = "#3a1a08";
  let body: ReactElement;
  if (l.kind === "maple") {
    body = (
      <g transform="translate(-12 -12)">
        <path d={MAPLE} fill={l.c} stroke={vein} strokeWidth="0.35" />
        <path d="M12 23 V5 M12 13 L5 7.6 M12 13 L19 7.6 M12 17 L5.6 15 M12 17 L18.4 15" stroke={vein} strokeWidth="0.5" fill="none" opacity="0.6" />
      </g>
    );
  } else if (l.kind === "oak") {
    body = (
      <g>
        <path d={OAK} fill={l.c} stroke={vein} strokeWidth="0.5" />
        <path d="M0 -16 V22 M0 -6 L5 -9 M0 -6 L-5 -9 M0 2 L6 0 M0 2 L-6 0 M0 9 L4 8 M0 9 L-4 8" stroke={vein} strokeWidth="0.5" fill="none" opacity="0.6" />
      </g>
    );
  } else if (l.kind === "ginkgo") {
    body = (
      <g>
        <path d={GINKGO} fill={l.c} stroke={vein} strokeWidth="0.5" />
        <path d="M0 3 L-10 -12 M0 3 L-5 -14 M0 3 L5 -14 M0 3 L10 -12" stroke={vein} strokeWidth="0.45" fill="none" opacity="0.55" />
      </g>
    );
  } else {
    body = (
      <g>
        <path d={BIRCH} fill={l.c} stroke={vein} strokeWidth="0.5" />
        <path d="M0 -14 V20 M0 -6 L5 -9 M0 -6 L-5 -9 M0 0 L6 -3 M0 0 L-6 -3 M0 6 L5 4 M0 6 L-5 4" stroke={vein} strokeWidth="0.5" fill="none" opacity="0.6" />
      </g>
    );
  }
  return (
    <g transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s})`}>
      <g transform="translate(0.8 1.2)" opacity="0.22">
        {body}
      </g>
      {body}
      {/* bande de papier gomme sur la tige */}
      <rect x="-6" y="11" width="12" height="4.4" rx="0.4" fill="#efe3c4" opacity="0.85" transform="rotate(-8 0 13)" />
    </g>
  );
}

function Thanksgiving({ card, day }: P) {
  return (
    <div className="sk sk-herbier">
      <div className="hv-board" />
      <div className="hv-img">
        <Img card={card} />
      </div>
      <Art className="hv-art">
        {/* Coins photo */}
        {[
          [24.2, 24.6, 0],
          [195.8, 24.6, 90],
          [195.8, 205.7, 180],
          [24.2, 205.7, 270],
        ].map(([x, y, r], i) => (
          <path key={i} d="M0 0 H15 L0 15 Z" transform={`translate(${x} ${y}) rotate(${r}) translate(-2.4 -2.4)`} fill="#5a3a1a" stroke="#3a240e" strokeWidth="0.5" />
        ))}
        {LEAVES.map((l, i) => (
          <PressedLeaf key={i} l={l} />
        ))}
      </Art>
      <div className="hv-label">
        <div className="hv-row hv-big">
          <i>Nom</i>
          <b style={{ fontSize: fit(card.name, 1.2, 16) }}>{card.name}</b>
        </div>
        <div className="hv-row">
          <i>Récolte</i>
          <span>
            {yearOf(card)} · feuille n° {day}
          </span>
        </div>
        <div className="hv-row">
          <i>Lieu</i>
          <span>{card.anime}</span>
        </div>
        <div className="hv-row">
          <i>N°</i>
          <span>{rankNum(card)}</span>
        </div>
      </div>
    </div>
  );
}

export const HOLIDAY_SKINS: Record<string, (p: P) => ReactElement> = {
  thanksgiving: Thanksgiving,
  noel: Noel,
  "nouvel-an": NouvelAn,
  epiphanie: Epiphanie,
  chandeleur: Chandeleur,
  "saint-valentin": Valentin,
  paques: Paques,
  "fete-de-la-musique": Musique,
  "14-juillet": Juillet,
  halloween: Ouija,
};
