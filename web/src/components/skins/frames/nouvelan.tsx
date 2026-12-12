import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Stops, Win, fit, frameMask, rankTxt, rng } from "./kit";
import "./nouvelan.css";

// ─────────────────────────────────────────────────────────────
// Fete du Nouvel An, version 3 du 2026-12-09, retouchee le 2026-12-12 : le
// reveillon Art deco. Avis : 4/5 et 3/5. Urrikki : le bas etait un rectangle
// avec un vide autour. Le socle va maintenant d'un bord a l'autre, et les feux
// d'artifice ne passent plus sur le visage.
// Theme : les annees folles, cent ans apres (1927 -> 2027). Un soir de
// reveillon facon Gatsby : laque noire et or, feux d'artifice, champagne.
// Emotion : le glamour et l'attente de minuit.
// Elements qui vont ensemble :
//   - le cadre Art deco tout autour (laque noire, double filet d'or,
//     losanges le long des cotes) : les cotes ne sont plus vides ;
//   - les eventails dores (soleils) dans les coins, motif roi du deco ;
//   - le fronton en gradins en haut, qui porte l'annee ;
//   - la plaque en gradins en bas, qui porte le rang (sur sa marche),
//     le nom en lettres deco dorees et l'anime ;
//   - la nuit et les feux d'artifice or et champagne sur l'image ;
//   - les bulles de champagne qui montent de la plaque.
// Animation : les fusees montent, eclatent et retombent en braises chacune
// son tour, les bulles montent, un eclat de lumiere fait le tour du filet
// d'or, et le reflet du cadre suit la souris.
// L'image couvre toute la carte ; le joueur la reduit s'il veut la loger
// dans l'ouverture. Ancienne version : frames/archive/nouvelan-v2.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f2 = (n: number) => n.toFixed(2);
const yearOf = (c: CardT) => c.eventId?.match(/(\d{4})$/)?.[1] ?? String(new Date().getFullYear());

const xy = (cx: number, cy: number, a: number, r: number): [string, string] => [
  f2(cx + Math.cos((a * Math.PI) / 180) * r),
  f2(cy + Math.sin((a * Math.PI) / 180) * r),
];
const pt = (cx: number, cy: number, a: number, r: number) => xy(cx, cy, a, r).join(" ");

/** Bords interieurs du cadre, rayon des eventails du haut, haut de la plaque */
const L = 11;
const R = 209;
const T = 8;
const FAN = 30;
const PL = 262;

/** Ouverture : coins hauts creuses par les eventails, fronton en gradins en
 *  haut, plaque en gradins en bas (sens horaire) */
const OPENING =
  `M${L + FAN} ${T} H60 V14 H72 V22 H148 V14 H160 V${T} H${R - FAN} ` +
  `A${FAN} ${FAN} 0 0 0 ${R} ${T + FAN} V${PL} H154 V254 H142 V246 H78 V254 H66 V${PL} H${L} V${T + FAN} ` +
  `A${FAN} ${FAN} 0 0 0 ${L + FAN} ${T} Z`;
/** Socle en gradins, d'un bord a l'autre et jusqu'en bas : pas de boite, pas de marge */
const STEPS = `M0 ${PL} H66 V254 H78 V246 H142 V254 H154 V${PL} H220`;
const BASE = `${STEPS} V307 H0 Z`;
/** Soleil deco qui monte du bas de la carte, derriere le nom */
const PLAQUE_RAYS = Array.from({ length: 33 }, (_, i) => {
  const a = 190 + i * 5 - 0.9;
  return `M${pt(110, 322, a, 20)} L${pt(110, 322, a, 130)} L${pt(110, 322, a + 1.8, 130)} L${pt(110, 322, a + 1.8, 20)} Z`;
}).join(" ");
const PERIM = `M2.6 ${PL} V10 A7.4 7.4 0 0 1 10 2.6 H210 A7.4 7.4 0 0 1 217.4 10 V${PL}`;
const MASK = frameMask(OPENING);


/** Eventail deco : rayons longs et courts en alternance sur un quart de cercle */
function fan(cx: number, cy: number, a0: number, r: number): { rays: string; hub: string; arc: string } {
  const n = 11;
  const slot = 90 / n;
  let rays = "";
  for (let i = 0; i < n; i++) {
    const a1 = a0 + i * slot + slot * 0.22;
    const a2 = a1 + slot * 0.56;
    const rr = i % 2 ? r * 0.78 : r;
    const r0 = r * 0.27;
    rays += `M${pt(cx, cy, a1, r0)} L${pt(cx, cy, a1, rr)} A${f2(rr)} ${f2(rr)} 0 0 1 ${pt(cx, cy, a2, rr)} L${pt(cx, cy, a2, r0)} A${f2(r0)} ${f2(r0)} 0 0 0 ${pt(cx, cy, a1, r0)} Z `;
  }
  const h = r * 0.19;
  const hub = `M${pt(cx, cy, a0, 0)} L${pt(cx, cy, a0, h)} A${f2(h)} ${f2(h)} 0 0 1 ${pt(cx, cy, a0 + 90, h)} Z`;
  const ra = r * 0.23;
  const arc = `M${pt(cx, cy, a0, ra)} A${f2(ra)} ${f2(ra)} 0 0 1 ${pt(cx, cy, a0 + 90, ra)}`;
  return { rays: rays.trim(), hub, arc };
}
const FANS = [fan(L, T, 0, 26), fan(R, T, 90, 26), fan(0, 307, 270, 37), fan(220, 307, 180, 37)];

/** Rangs de perles en guirlande, des eventails au fronton (deux par cote) */
type Pt = [number, number];
function festoon(a: Pt, b: Pt, sag: number, n: number): Pt[] {
  const c: Pt = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag];
  return Array.from({ length: n }, (_, i) => {
    const s = i / (n - 1);
    const u = 1 - s;
    return [u * u * a[0] + 2 * u * s * c[0] + s * s * b[0], u * u * a[1] + 2 * u * s * c[1] + s * s * b[1]];
  });
}
const PEARLS: { p: Pt; r: number }[] = [];
const DROPS: Pt[] = [];
for (const side of [1, -1]) {
  const a: Pt = [110 - side * 79, 30.3];
  const b: Pt = [110 - side * 50, 14];
  festoon(a, b, 7, 13).forEach((p) => PEARLS.push({ p, r: 1.2 }));
  const low = festoon(a, b, 15, 17);
  low.forEach((p) => PEARLS.push({ p, r: 1.0 }));
  DROPS.push(low[8]);
}

/** Losanges le long des cotes, avec une perle entre deux */
const SIDE = (() => {
  let gems = "";
  let beads = "";
  for (const x of [6.8, 213.2]) {
    for (let y = 56; y <= 236; y += 30) {
      gems += `M${x} ${y - 6.5} L${x + 2.7} ${y} L${x} ${y + 6.5} L${x - 2.7} ${y} Z `;
      beads += `M${x} ${y + 15} m-0.9 0 a0.9 0.9 0 1 0 1.8 0 a0.9 0.9 0 1 0 -1.8 0 `;
    }
  }
  return { gems: gems.trim(), beads: beads.trim() };
})();

/** Feux d'artifice : position, rayon, nombre de gerbes, couleur, retard (s) */
const BURSTS: { x: number; y: number; r: number; n: number; c: string; d: number }[] = [
  { x: 42, y: 66, r: 36, n: 28, c: "#ffd36b", d: 0 },
  { x: 182, y: 70, r: 36, n: 28, c: "#fff3d0", d: 1.5 },
  { x: 200, y: 205, r: 24, n: 20, c: "#ffb39a", d: 2.9 },
  { x: 20, y: 200, r: 24, n: 20, c: "#d6e8ff", d: 3.9 },
];
const SPARKS = BURSTS.map((b, k) => {
  const r = rng(2027 + k);
  return Array.from({ length: b.n }, (_, i) => {
    const a = (i / b.n) * 360 + (r() - 0.5) * 9;
    const len = b.r * (0.78 + r() * 0.22);
    return { a, len, ring: i % 2 === 0 };
  });
});

/** Confettis d'or qui tombent en tournoyant */
const CONFETTI = (() => {
  const r = rng(3112);
  return Array.from({ length: 18 }, (_, i) => ({
    x: 16 + r() * 188,
    t: 6 + r() * 5,
    d: -r() * 11,
    a: r() * 360,
    c: ["#ffd36b", "#fff1c8", "#e8b840", "#ffb39a"][i % 4],
  }));
})();

/** Bulles de champagne qui montent de la plaque, sur les cotes */
const BUBBLES = (() => {
  const r = rng(1927);
  return Array.from({ length: 16 }, (_, i) => ({
    x: i % 2 ? 180 + r() * 22 : 18 + r() * 22,
    y: 252 - r() * 8,
    s: 0.7 + r() * 1.1,
    t: 4 + r() * 4,
    d: -r() * 8,
    w: (r() - 0.5) * 7,
  }));
})();

export function NouvelAnDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ny-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="26" y2="34" spreadMethod="reflect">
        <Stops s={[[0, "#7a5210"], [0.28, "#e8b840"], [0.48, "#fff3c4"], [0.62, "#f2c450"], [0.82, "#a8741c"], [1, "#6a440c"]]} />
      </linearGradient>
      <linearGradient id="ny-lacq" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="307">
        <Stops s={[[0, "#1c1828"], [0.3, "#0a0912"], [0.55, "#15121f"], [0.8, "#07060c"], [1, "#100d18"]]} />
      </linearGradient>
      <radialGradient id="ny-flash" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,248,225,0.95)"], [0.35, "rgba(255,220,150,0.45)"], [1, "rgba(255,200,120,0)"]]} />
      </radialGradient>
      <linearGradient id="ny-tail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="14">
        <Stops s={[[0, "#fffbe8"], [0.3, "rgba(255,214,120,0.8)"], [1, "rgba(255,180,80,0)"]]} />
      </linearGradient>
      <radialGradient id="ny-pearl" cx="0.35" cy="0.3" r="0.75">
        <Stops s={[[0, "#ffffff"], [0.35, "#f4ede2"], [0.75, "#b9ad9a"], [1, "#5e5446"]]} />
      </radialGradient>
      <clipPath id="ny-plq">
        <path d={BASE} />
      </clipPath>
      <radialGradient id="ny-hush" cx="50%" cy="62%" r="50%" gradientTransform="translate(0 0)">
        <Stops s={[[0, "rgba(7,6,12,0.95)"], [0.55, "rgba(7,6,12,0.75)"], [1, "rgba(7,6,12,0)"]]} />
      </radialGradient>
      <clipPath id="ny-open">
        <path d={OPENING} />
      </clipPath>

      <symbol id="ny-frame" viewBox="0 0 220 307">
        {/* Laque noire du cadre, ombre portee sur l'image */}
        <InnerShadow d={OPENING} clip="ny-open" />
        <path d={`${FULL} ${OPENING}`} fillRule="evenodd" fill="url(#ny-lacq)" />
        {/* Filet d'or du pourtour */}
        <path d={BASE} fill="url(#ny-lacq)" />
        <g clipPath="url(#ny-plq)">
          <path d={PLAQUE_RAYS} fill="url(#ny-gold)" opacity="0.42" />
          <ellipse cx="110" cy="256" rx="34" ry="13" fill="url(#ny-hush)" />
          <ellipse cx="110" cy="283" rx="92" ry="34" fill="url(#ny-hush)" />
        </g>
        <path d={PERIM} fill="none" stroke="url(#ny-gold)" strokeWidth="0.9" />
        {/* Losanges et perles le long des cotes */}
        <path d="M6.8 44 V248 M213.2 44 V248" stroke="#a8741c" strokeWidth="0.45" opacity="0.8" />
        <path d={SIDE.gems} fill="url(#ny-gold)" stroke="#3a2606" strokeWidth="0.3" />
        <path d={SIDE.beads} fill="#f2c450" />
        {/* Eventails des quatre coins */}
        {FANS.map((f, i) => (
          <g key={i}>
            <path d={f.rays} fill="url(#ny-gold)" />
            <path d={f.arc} fill="none" stroke="url(#ny-gold)" strokeWidth="0.7" />
            <path d={f.hub} fill="url(#ny-gold)" />
          </g>
        ))}
        {/* Fronton : traits de vitesse de part et d'autre de l'annee */}
        <path d="M75 10 H87 M78 13.5 H87 M81 17 H87 M133 10 H145 M133 13.5 H142 M133 17 H139" stroke="url(#ny-gold)" strokeWidth="1" strokeLinecap="round" />
        {/* Double filet d'or le long de l'ouverture ; celui du socle file jusqu'aux deux bords */}
        <path d={OPENING} fill="none" stroke="url(#ny-gold)" strokeWidth="3.8" strokeLinejoin="miter" />
        <path d={OPENING} fill="none" stroke="#0c0a14" strokeWidth="2.2" strokeLinejoin="miter" />
        <path d={STEPS} fill="none" stroke="url(#ny-gold)" strokeWidth="3.8" strokeLinejoin="miter" />
        <path d={STEPS} fill="none" stroke="#0c0a14" strokeWidth="2.2" strokeLinejoin="miter" />
        <path d={STEPS} fill="none" stroke="url(#ny-gold)" strokeWidth="0.6" transform="translate(0 4.4)" />
        {/* Rangs de perles, posees sur l'image avec leur ombre */}
        {PEARLS.map(({ p, r }, i) => (
          <circle key={`s${i}`} cx={f2(p[0] + 0.4)} cy={f2(p[1] + 0.7)} r={r} fill="#000" opacity="0.35" />
        ))}
        {PEARLS.map(({ p, r }, i) => (
          <circle key={i} cx={f2(p[0])} cy={f2(p[1])} r={r} fill="url(#ny-pearl)" />
        ))}
        {DROPS.map(([x, y], i) => (
          <g key={`d${i}`}>
            <path d={`M${f2(x)} ${f2(y + 1)} V${f2(y + 4)}`} stroke="url(#ny-gold)" strokeWidth="0.5" />
            <path d={`M${f2(x)} ${f2(y + 4)} C${f2(x + 2.6)} ${f2(y + 7.5)} ${f2(x + 2)} ${f2(y + 10)} ${f2(x)} ${f2(y + 10)} C${f2(x - 2)} ${f2(y + 10)} ${f2(x - 2.6)} ${f2(y + 7.5)} ${f2(x)} ${f2(y + 4)} Z`} fill="url(#ny-pearl)" />
          </g>
        ))}
      </symbol>
    </>
  );
}

export function NouvelAn({ card }: P) {
  return (
    <div className="sk sk-ny">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* Nuit en haut pour les feux, lumiere de champagne en bas */}
      <i className="ny-night" />
      <i className="ny-warm" />

      {/* Feux d'artifice : la fusee monte, eclate, les braises retombent */}
      <Layer className="ny-fw">
        {BURSTS.map((b, k) => (
          <g key={k} transform={`translate(${b.x} ${b.y})`} className="ny-b" style={{ "--d": `${b.d}s`, color: b.c } as CSSProperties}>
            <path className="ny-rk" d="M0 0 V14" stroke="url(#ny-tail)" strokeWidth="1.1" strokeLinecap="round" />
            <circle className="ny-fl" r={f2(b.r * 0.95)} fill="url(#ny-flash)" />
            {SPARKS[k].filter((s) => s.ring).map((s, i) => {
              const [x1, y1] = xy(0, 0, s.a + 7, 1.5);
              const [x2, y2] = xy(0, 0, s.a + 7, s.len * 0.52);
              return <line key={`i${i}`} className="ny-tr ny-in" x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} />;
            })}
            {SPARKS[k].map((s, i) => {
              const [x1, y1] = xy(0, 0, s.a, 2.5);
              const [x2, y2] = xy(0, 0, s.a, s.len);
              return <line key={i} className="ny-tr" x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} />;
            })}
            {SPARKS[k].map((s, i) => {
              const [x, y] = xy(0, 0, s.a, s.len + 1.5);
              return <circle key={`e${i}`} className="ny-em" cx={x} cy={y} r="1.1" />;
            })}
          </g>
        ))}
      </Layer>

      {/* Confettis d'or */}
      <Layer className="ny-conf">
        {CONFETTI.map((c, i) => (
          <g key={i} transform={`translate(${f2(c.x)} 0)`}>
            <rect className="ny-cf" style={{ "--t": `${f2(c.t)}s`, "--d": `${f2(c.d)}s`, "--a": `${f2(c.a)}deg` } as CSSProperties} x="-1.4" y="-0.8" width="2.8" height="1.6" fill={c.c} />
          </g>
        ))}
      </Layer>

      {/* Bulles de champagne */}
      <Layer className="ny-bubbles">
        {BUBBLES.map((b, i) => (
          <circle key={i} className="ny-bub" style={{ "--t": `${f2(b.t)}s`, "--d": `${f2(b.d)}s`, "--w": `${f2(b.w)}px` } as CSSProperties} cx={f2(b.x)} cy={f2(b.y)} r={f2(b.s)} />
        ))}
      </Layer>

      {/* Cadre Art deco, puis l'eclat qui fait le tour du filet d'or */}
      <Layer>
        <use href="#ny-frame" />
      </Layer>
      <Layer className="ny-shine">
        <path className="ny-glint ny-glint-halo" d={PERIM} pathLength={1} />
        <path className="ny-glint" d={PERIM} pathLength={1} />
      </Layer>
      <i className="fr-sheen ny-sheen" style={{ "--fr-mask": MASK } as CSSProperties} />

      <div className="ny-year">{yearOf(card)}</div>
      <div className="ny-rank" title="Rang de favori AniList">
        {rankTxt(card.rank)}
      </div>
      <div className="ny-name fr-line" style={{ fontSize: fit(card.name, 1.8, 13, 1.05) }}>
        {card.name}
      </div>
      <div className="ny-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
