import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./louvre.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Au Louvre » (id bureau, du 17 au 23 mai : la Nuit des musees),
// version 1 du 2026-12-19. Idee et consigne d'Urrikki, suivies a la lettre :
// on est d'abord loin, dans une salle du Louvre en 3D : le sol, la barriere
// au cordon rouge, et la carte est le tableau au mur. Zoom avant agreable
// jusqu'au tableau, avec dessous le cartel dore qui porte les informations.
// On reste un moment, puis zoom arriere. Rien d'autre que ces zooms.
// Remplace Fenetre de statut (1/3).
//
// Construction : une vraie scene en perspective CSS. Le plan du tableau est
// a z = 0 et a la taille de la vue proche (donc net quand on est devant) ;
// la vue lointaine recule la camera de FAR em. La barriere est entre les
// deux : en avancant, on passe au-dessus du cordon.
// Le zoom est regle sur la taille apparente (echelle geometrique), pas sur la
// distance : sinon il part mollement et s'ecrase a l'arrivee.
// Survol : le point de fuite suit la souris, le tableau ne bouge pas.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** distance de l'oeil au tableau, et recul de la vue lointaine (em) */
const EYE = 40;
const FAR = 48;

/** courbes d'avance et de recul de la camera : taille apparente a vitesse douce */
const ease = (back: boolean) => {
  const s0 = EYE / (EYE + FAR);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const e = t * t * t * (t * (t * 6 - 15) + 10);
    const s = Math.pow(s0, back ? e : 1 - e);
    const d = (EYE * (1 / s - 1)) / FAR;
    return (back ? d : 1 - d).toFixed(4);
  });
  return `linear(${pts.join(",")})`;
};
const CAMERA = `
@keyframes mu-cam {
  0%, 9% { transform: translateZ(-${FAR}em); animation-timing-function: ${ease(false)}; }
  33%, 78% { transform: translateZ(0); animation-timing-function: ${ease(true)}; }
  98%, 100% { transform: translateZ(-${FAR}em); }
}`;

// ── le cadre dore, calcule : un profil de moulure eclaire d'en haut a gauche ──
const FW = 202;
const FH = 246;
const FT = 18;
const RAMP: [number, number[]][] = [
  [0, [34, 18, 4]],
  [0.25, [98, 60, 16]],
  [0.5, [172, 122, 44]],
  [0.7, [222, 178, 88]],
  [0.86, [247, 222, 146]],
  [1, [255, 249, 220]],
];
const gold = (v: number) => {
  const x = Math.max(0, Math.min(1, v));
  const i = Math.max(1, RAMP.findIndex(([o]) => o >= x));
  const [a, ca] = RAMP[i - 1];
  const [b, cb] = RAMP[i];
  const k = (x - a) / (b - a);
  return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(",")})`;
};
/** pente de la moulure a la distance o du bord : > 0, elle regarde vers l'exterieur */
const slope = (o: number) => {
  if (o < 1.5) return 0.9;
  if (o < 5) return Math.cos(((o - 1.5) / 3.5) * Math.PI) * 0.95;
  if (o < 6) return -0.9;
  if (o < 12) return Math.cos(((o - 6) / 6) * Math.PI) * 0.55;
  if (o < 13) return 0.95;
  if (o < 15.6) return -0.1;
  return -0.75;
};
const STEP = 0.5;
const MOLD = Array.from({ length: FT / STEP }, (_, i) => {
  const o = i * STEP;
  const q = o + STEP + 0.12;
  const s = slope(o + STEP / 2);
  return [
    { d: `M${o} ${o} H${FW - o} L${FW - q} ${q} H${q} Z`, v: 0.56 + s * 0.4 },
    { d: `M${o} ${o} V${FH - o} L${q} ${FH - q} V${q} Z`, v: 0.53 + s * 0.28 },
    { d: `M${FW - o} ${o} V${FH - o} L${FW - q} ${FH - q} V${q} Z`, v: 0.46 - s * 0.26 },
    { d: `M${o} ${FH - o} H${FW - o} L${FW - q} ${FH - q} H${q} Z`, v: 0.44 - s * 0.36 },
  ];
}).flat();

/** une feuille d'acanthe : goutte de longueur l, depuis (x, y), dans la direction a */
const leaf = (x: number, y: number, a: number, l: number, w: number) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const p = (u: number, v: number) => `${(x + u * c - v * s).toFixed(2)} ${(y + u * s + v * c).toFixed(2)}`;
  return `M${p(0, 0)} C${p(l * 0.3, w)} ${p(l * 0.85, w)} ${p(l, 0)} C${p(l * 0.85, -w)} ${p(l * 0.3, -w)} ${p(0, 0)} Z`;
};
/** palmette : sept feuilles en eventail autour de la direction a */
const palm = (x: number, y: number, a: number, l: number, open: number) =>
  [-3, 3, -2, 2, -1, 1, 0].map((i) => leaf(x, y, a + (i / 3) * open, l * (1 - Math.abs(i) * 0.09), l * 0.15));

const CORNERS = [
  [14, 14, -135],
  [FW - 14, 14, -45],
  [FW - 14, FH - 14, 45],
  [14, FH - 14, 135],
].map(([x, y, a]) => ({ x, y, r: (a * Math.PI) / 180 }));
const MIDS = [
  [FW / 2, 13, -90],
  [FW / 2, FH - 13, 90],
  [13, FH / 2, 180],
  [FW - 13, FH / 2, 0],
].map(([x, y, a]) => ({ x, y, r: (a * Math.PI) / 180 }));
/** rinceau le long des quatre cotes : feuilles couchees qui se suivent, du milieu vers les coins */
const RINCEAU = (() => {
  const out: string[] = [];
  const run = (n: number, at: (u: number) => [number, number, number]) => {
    for (let i = 0; i < n; i++) {
      const [x, y, a] = at(i / n);
      out.push(leaf(x, y, a + 0.5, 6.4, 1.5), leaf(x, y, a - 0.5, 6.4, 1.5));
    }
  };
  for (const m of [1, -1]) {
    const hx = FW / 2 - 34;
    const hy = FH / 2 - 34;
    for (const y of [9, FH - 9]) run(11, (u) => [FW / 2 + m * (14 + u * hx), y, m > 0 ? 0 : Math.PI]);
    for (const x of [9, FW - 9]) run(14, (u) => [x, FH / 2 + m * (14 + u * hy), (m * Math.PI) / 2]);
  }
  return out;
})();

const B = 14.2;
const BEADS = `M${B} ${B} H${FW - B} V${FH - B} H${B} Z`;

/** Parquet en point de Hongrie : colonnes de lames inclinees, une teinte par lame */
const PARQUET = (() => {
  const tones = ["#8a5a2c", "#7a4c22", "#966534", "#6f4420", "#84552a", "#9d6c3a"];
  let s = "";
  for (let c = 0; c < 2; c++)
    for (let i = -6; i < 14; i++) {
      const x = c * 50;
      const y = i * 12;
      const [a, b] = c ? [40, 0] : [0, 40];
      const t = tones[(((i + 12) % 10) * 7 + c * 3) % 6];
      s += `<path d='M${x} ${y + a} L${x + 50} ${y + b} V${y + b + 12} L${x} ${y + a + 12} Z' fill='${t}' stroke='#3a200c' stroke-width='.9'/>`;
    }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 120' preserveAspectRatio='none'>${s}</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();

export function LouvreDefs() {
  return (
    <>
      {/* matiere de la peinture a l'huile : touches et relief de pate, tres legers */}
      <filter id="mu-oil" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
        <feTurbulence type="fractalNoise" baseFrequency="0.16 0.1" numOctaves="3" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0.9 0 0 -0.4" result="h" />
        <feDiffuseLighting in="h" surfaceScale="0.55" diffuseConstant="1.18" lightingColor="#fffaf0" result="l">
          <feDistantLight azimuth="235" elevation="58" />
        </feDiffuseLighting>
        <feComposite in="d" in2="l" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" />
      </filter>
      <linearGradient id="mu-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff6cf" />
        <stop offset="0.35" stopColor="#efcb78" />
        <stop offset="0.7" stopColor="#b07a28" />
        <stop offset="1" stopColor="#5f3a0c" />
      </linearGradient>
      <linearGradient id="mu-brass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4a2c08" />
        <stop offset="0.22" stopColor="#c99a42" />
        <stop offset="0.38" stopColor="#fff3c4" />
        <stop offset="0.55" stopColor="#d9a94c" />
        <stop offset="0.85" stopColor="#70480f" />
        <stop offset="1" stopColor="#b98a3a" />
      </linearGradient>
      <symbol id="mu-frame" viewBox={`0 0 ${FW} ${FH}`} preserveAspectRatio="none">
        {MOLD.map((m, i) => (
          <path key={i} d={m.d} fill={gold(m.v)} />
        ))}
        {RINCEAU.map((d, i) => (
          <path key={i} d={d} fill="url(#mu-leaf)" stroke="#4a2c08" strokeWidth="0.35" />
        ))}
        <path d={BEADS} fill="none" stroke="#5f3a0c" strokeWidth="2.7" strokeLinecap="round" strokeDasharray="0 2.995" />
        <path d={BEADS} fill="none" stroke="#f4d88c" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="0 2.995" transform="translate(-0.25 -0.3)" />
        {[...CORNERS.map((c) => palm(c.x, c.y, c.r, 19, 1.5)), ...MIDS.map((c) => palm(c.x, c.y, c.r, 13.5, 1.45))].map((g, i) => (
          <g key={i} stroke="#4a2c08" strokeWidth="0.5">
            {g.map((d, j) => (
              <path key={j} d={d} fill="url(#mu-leaf)" />
            ))}
          </g>
        ))}
        {[...CORNERS, ...MIDS].map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={i < 4 ? 3.2 : 2.4} fill="url(#mu-leaf)" stroke="#4a2c08" strokeWidth="0.5" />
        ))}
      </symbol>
      {/* barriere : un poteau de laiton, pied a y = 108 */}
      <symbol id="mu-post" viewBox="0 0 30 110" overflow="visible">
        <path d="M2 106 Q2 99 15 97 Q28 99 28 106 V108 Q28 110 15 110 Q2 110 2 108 Z" fill="url(#mu-brass)" />
        <path d="M2.4 106.4 Q15 110 27.6 106.4" fill="none" stroke="#fff0b8" strokeWidth="0.5" opacity="0.7" />
        <rect x="12.6" y="14" width="4.8" height="84" fill="url(#mu-brass)" />
        <rect x="10.6" y="92.5" width="8.8" height="5" rx="1.4" fill="url(#mu-brass)" />
        <rect x="9.6" y="12" width="10.8" height="7.6" rx="1.6" fill="url(#mu-brass)" />
        <path d="M11.4 12 Q11.4 9 13.4 8.6 H16.6 Q18.6 9 18.6 12 Z" fill="url(#mu-brass)" />
        <circle cx="15" cy="4.6" r="4.6" fill="url(#mu-leaf)" stroke="#5f3a0c" strokeWidth="0.3" />
      </symbol>
    </>
  );
}

/** poteaux a x = 270 et 530 (le tableau est centre a 400), cordon en chainette */
const POSTS = [10, 270, 530, 790];
const ROPE = POSTS.slice(1)
  .map((x, i) => `M${POSTS[i] + 6} 18 C${POSTS[i] + 70} 66 ${x - 70} 66 ${x - 6} 18`)
  .join(" ");

const SIDE = [4, 23, 42];

export function Louvre({ card, day }: P) {
  return (
    <div className="sk sk-mu">
      <style>{CAMERA}</style>
      <div className="mu-cam">
        <div className="mu-wall">
          <i className="mu-cornice" />
          <i className="mu-plinth" />
        </div>
        <div className="mu-side mu-left">
          {SIDE.map((x) => (
            <i key={x} style={{ left: `${x}em` }} />
          ))}
        </div>
        <div className="mu-side mu-right">
          {SIDE.map((x) => (
            <i key={x} style={{ right: `${x}em` }} />
          ))}
        </div>
        <div className="mu-ceil" />
        <div className="mu-mirror">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </div>
        <div className="mu-floor" style={{ backgroundImage: `var(--mu-shine), ${PARQUET}` }} />
        <div className="mu-work">
          <Win x={0} y={0} w={220} h={307} className="mu-canvas">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="mu-varnish" />
          <svg className="mu-frame" aria-hidden>
            <use href="#mu-frame" width="100%" height="100%" />
          </svg>
        </div>
        <div className="mu-plate">
          <b className="fr-line" style={{ fontSize: fit(card.name, 1.5, 15, 0.95) }}>
            {card.name}
          </b>
          <span className="fr-line">{card.anime || "—"}</span>
          <small>
            Rang {rankTxt(card.rank)} &nbsp;·&nbsp; Salle {day} sur 7
          </small>
        </div>
        <svg className="mu-rope" viewBox="0 0 800 120" aria-hidden>
          <g fill="none" strokeLinecap="round">
            <path d={ROPE} stroke="#3d0208" strokeWidth="11" />
            <path d={ROPE} stroke="#a80d1c" strokeWidth="8.6" />
            <path d={ROPE} stroke="#dc2a36" strokeWidth="4.4" transform="translate(0 -1.2)" />
            <path d={ROPE} stroke="#ff8d86" strokeWidth="1.1" transform="translate(0 -2.6)" opacity="0.75" />
          </g>
          {POSTS.map((x) => (
            <use key={x} href="#mu-post" x={x - 15} y="0" width="30" height="110" />
          ))}
        </svg>
      </div>
      <i className="mu-dusk" />
    </div>
  );
}
