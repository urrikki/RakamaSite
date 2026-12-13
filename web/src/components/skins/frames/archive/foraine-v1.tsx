import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "../kit";
import { bez, curl, dir, disc, f2, poly, rad, star, taper, trace, type Pt } from "../trace";
import "./foraine-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fete foraine » (id vinyle), creee le 2026-12-12.
// Elle remplace « Bulles de savon » (1/2) : des bulles devant le perso,
// accrochees a rien.
// Theme : la fete foraine, un soir d'ete, quand les ampoules s'allument.
// Emotion : la joie d'etre gosse.
//   - haut : guirlandes d'ampoules et fanions, d'un bord a l'autre ;
//   - gauche : la grande roue ; droite : la grappe de ballons, le plus gros
//     porte le rang ;
//   - bas : le chapiteau, le pop-corn, la barbe a papa, les montagnes russes ;
//   - le nom est sur l'enseigne a ampoules.
// Animation : la roue tourne, le petit train file sur ses rails, les ballons
// se balancent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#2b0d45";
const COLORS = ["#ff4d6d", "#ffc531", "#2fd3d0", "#ff8a2b", "#9a6bff", "#5ad35a", "#ff6fb5", "#3a9bff"];

/** Grande roue : rayon 50, 8 nacelles */
const R = 50;
const SPOKES = Array.from({ length: 16 }, (_, i) => `M0 0 L${f2(Math.cos(rad(i * 22.5)) * R)} ${f2(Math.sin(rad(i * 22.5)) * R)}`).join(" ");
const BRACES = Array.from({ length: 32 }, (_, i) => {
  const a = rad(i * 11.25);
  const b = rad((i + 1) * 11.25);
  const [p, q] = i % 2 ? [R, R - 8] : [R - 8, R];
  return `M${f2(Math.cos(a) * p)} ${f2(Math.sin(a) * p)} L${f2(Math.cos(b) * q)} ${f2(Math.sin(b) * q)}`;
}).join(" ");

/** Montagnes russes : deux bosses au-dessus de l'enseigne */
const RAIL = bez([[-14, 250], [24, 252], [34, 222], [62, 222]], 22)
  .concat(bez([[62, 222], [92, 222], [92, 246], [120, 246]], 22).slice(1))
  .concat(bez([[120, 246], [146, 246], [148, 228], [172, 228]], 22).slice(1))
  .concat(bez([[172, 228], [198, 228], [204, 250], [236, 250]], 22).slice(1));
const offset = (d: number) => RAIL.map((p, i) => {
  const [dx, dy] = dir(RAIL, i).t;
  return [p[0] - dy * d, p[1] + dx * d] as Pt;
});
const TIES = RAIL.filter((_, i) => i % 3 === 0)
  .map((_, k) => `M${offset(-2.4)[k * 3].slice(0, 2).map((v) => f2(v!)).join(" ")} L${offset(2.4)[k * 3].slice(0, 2).map((v) => f2(v!)).join(" ")}`)
  .join(" ");
const POSTS = RAIL.filter((_, i) => i % 6 === 2).map(([x, y], i, all) => {
  const n = all[i + 1];
  return `M${f2(x)} ${f2(y)} V262${n ? ` M${f2(x)} ${f2(y + 4)} L${f2(n[0])} 262 M${f2(n[0])} ${f2(n[1] + 4)} L${f2(x)} 262` : ""}`;
}).join(" ");
const PATH = poly(offset(-2.4), false);

/** Guirlande : fil, ampoules et fanions */
const WIRES: Pt[][] = [bez([[-6, 8], [26, 40], [84, 34], [112, 4]], 40), bez([[112, 4], [134, 34], [190, 36], [226, 6]], 40)];
const FLAGS = WIRES.flatMap((w, k) => [4, 9, 14, 19, 24, 29, 34].map((i, j) => ({ p: w[i], a: (Math.atan2(dir(w, i).t[1], dir(w, i).t[0]) * 180) / Math.PI, c: COLORS[(j + k * 3) % 8] })));

/** Ballons : x, y, taille, couleur, duree */
const BALLOONS: [number, number, number, string, number][] = [
  [207, 104, 0.82, "#2fd3d0", 4.6],
  [180, 100, 0.66, "#ffc531", 5.4],
  [214, 136, 0.62, "#9a6bff", 5],
  [191, 60, 1.24, "#ff4d6d", 6],
];
const KNOT: Pt = [206, 206];

/** Barbe a papa : boules de sucre */
const FLOSS: [number, number, number][] = [[37, 214, 9], [60, 214, 9], [41, 202, 9], [56, 202, 9], [48.6, 195, 8.4], [48.6, 209, 12], [43, 222, 8.6], [55, 222, 8.6]];

/** Enseigne et ses ampoules */
const SIGN: Pt[] = [[-8, 258, 1], [40, 258], [72, 252], [110, 247], [148, 252], [180, 258], [228, 258, 1], [228, 320, 1], [-8, 320, 1]];
const BULBS = bez([[6, 262], [60, 262], [72, 252], [110, 252]], 9).concat(bez([[110, 252], [148, 252], [160, 262], [214, 262]], 9).slice(1)).map(([x, y]) => [x, y] as Pt);
const BOKEH = (() => {
  const r = rng(41);
  return Array.from({ length: 26 }, (_, i) => {
    const side = i % 2 ? 1 : 0;
    return { x: side ? 176 + r() * 44 : r() * 44, y: 20 + r() * 210, s: 2.4 + r() * 5.4, c: COLORS[Math.floor(r() * 8)] };
  });
})();
const POP: [number, number, number][] = [[-11, -19, 5], [-4, -23, 5.6], [4, -22, 5.4], [11, -19, 5], [0, -28, 5], [-7, -28, 4], [8, -27, 4.2]];

export function ForaineDefs(): ReactElement {
  return (
    <>
      <linearGradient id="fo-steel" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff8e0"], [0.5, "#ffd36a"], [1, "#e0762a"]]} />
      </linearGradient>
      <linearGradient id="fo-sign" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ff5a7a"], [0.4, "#e0234f"], [1, "#8c0f4a"]]} />
      </linearGradient>
      <radialGradient id="fo-bulb" cx="0.4" cy="0.35" r="0.7">
        <Stops s={[[0, "#ffffff"], [0.5, "#fff0a0"], [1, "#ffb52a"]]} />
      </radialGradient>
      <radialGradient id="fo-shade" cx="0.34" cy="0.28" r="0.85">
        <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.7" stopColor={INK} stopOpacity="0.05" />
        <stop offset="1" stopColor={INK} stopOpacity="0.5" />
      </radialGradient>
      <linearGradient id="fo-fold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor={INK} stopOpacity="0.5" />
      </linearGradient>
      <symbol id="fo-wheel" viewBox="-60 -60 120 120" overflow="visible">
        {[[INK, 3.4], ["url(#fo-steel)", 1.4]].map(([c, w], i) => (
          <g key={i} fill="none" stroke={c as string} strokeWidth={w} strokeLinecap="round">
            <path d={SPOKES + BRACES} strokeWidth={(w as number) * 0.62} stroke={i ? "#ffe2a0" : INK} />
            <circle r={R} strokeWidth={(w as number) * 1.4} />
            <circle r={R - 8} />
            <circle r="18" />
          </g>
        ))}
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={f2(Math.cos(rad(i * 15 + 7.5)) * R)} cy={f2(Math.sin(rad(i * 15 + 7.5)) * R)} r="2" fill="url(#fo-bulb)" stroke={INK} strokeWidth="0.7" />
        ))}
        <circle r="9" fill="#ff4d6d" stroke={INK} strokeWidth="1.8" />
        <path d={star(starPts(0, 0, 5, 6.4, 2.8))} fill="#ffe27a" />
      </symbol>
      <symbol id="fo-cabin" viewBox="-12 -4 24 26" overflow="visible">
        <path d="M0 0 V5 M-7 12 V6 M7 12 V6" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M-9.5 6.4 Q0 -2 9.5 6.4 Z" fill="currentColor" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-8.4 11.4 H8.4 C8.4 18 5 20 0 20 C-5 20 -8.4 18 -8.4 11.4 Z" fill="currentColor" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-7 13.6 H7" stroke="#fff6d8" strokeWidth="1.8" />
      </symbol>
      <symbol id="fo-balloon" viewBox="-18 -22 36 46" overflow="visible">
        <path d="M0 19 L-3.6 24 H3.6 Z" fill="currentColor" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M0 19.6 C-9 14 -16.4 6 -16.4 -4 C-16.4 -14 -9 -20.6 0 -20.6 C9 -20.6 16.4 -14 16.4 -4 C16.4 6 9 14 0 19.6 Z" fill="currentColor" stroke={INK} strokeWidth="1.7" />
        <path d="M0 19.6 C-9 14 -16.4 6 -16.4 -4 C-16.4 -14 -9 -20.6 0 -20.6 C9 -20.6 16.4 -14 16.4 -4 C16.4 6 9 14 0 19.6 Z" fill="url(#fo-shade)" />
        <path d={taper(bez([[-11.6, -4], [-12, -12], [-6, -15.6]], 10), (u) => 3.2 * Math.sin(Math.PI * u))} fill="#fff" opacity="0.9" />
      </symbol>
      <symbol id="fo-back" viewBox="0 0 220 307">
        {BOKEH.map((b, i) => (
          <circle key={i} cx={f2(b.x)} cy={f2(b.y)} r={f2(b.s)} fill={b.c} opacity="0.5" />
        ))}
        {/* Pied de la grande roue */}
        <path d="M14 116 L-12 260 M14 116 L38 260 M2 184 H26 M-4 220 H32" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <path d="M14 116 L-12 260 M14 116 L38 260 M2 184 H26 M-4 220 H32" fill="none" stroke="#ff8a4a" strokeWidth="3.6" strokeLinecap="round" />
      </symbol>
      <symbol id="fo-front" viewBox="0 0 220 307">
        {/* Guirlandes et fanions */}
        {FLAGS.map((f, i) => (
          <path key={i} d="M-6 0 H6 L0 13 Z" transform={`translate(${f2(f.p[0])} ${f2(f.p[1])}) rotate(${f2(f.a)})`} fill={f.c} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        ))}
        {WIRES.map((w, i) => (
          <path key={i} d={poly(w, false)} fill="none" stroke={INK} strokeWidth="2" />
        ))}
        {/* Chapiteau */}
        <g stroke={INK} strokeLinejoin="round">
          <path d="M186 178 V162" strokeWidth="2.4" />
          <path d="M186 162 L203 167 L186 172 Z" fill="#2fd3d0" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const x0 = 150 + i * 10.6;
            const x1 = x0 + 10.6;
            const c = i % 2 ? "#fff3d8" : "#ff4d6d";
            return (
              <g key={i} fill={c} strokeWidth="1.2">
                <path d={`M${f2(x0 + 3)} 208 L${f2(x0 + 1)} 262 H${f2(x1 + 1)} L${f2(x1 + 3)} 208 Z`} />
                <path d={`M186 177 Q${f2(186 + (x0 - 186) * 0.42)} 199 ${f2(x0)} 206 Q${f2((x0 + x1) / 2)} 218 ${f2(x1)} 206 Q${f2(186 + (x1 - 186) * 0.42)} 199 186 177 Z`} />
              </g>
            );
          })}
          <path d="M150 206 Q172 198 186 177 Q202 199 224 206 V262 H150 Z" fill="url(#fo-fold)" stroke="none" />
          <path d="M177 262 C179 240 184 228 187 220 C190 228 196 240 198 262 Z" fill="#3a1058" strokeWidth="1.5" />
        </g>
        {/* Montagnes russes */}
        <path d={POSTS} fill="none" stroke={INK} strokeWidth="2.6" />
        <path d={POSTS} fill="none" stroke="#c9b6ff" strokeWidth="1" />
        <path d={TIES} stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        {[-2.4, 2.4].map((d) => (
          <g key={d} fill="none">
            <path d={poly(offset(d), false)} stroke={INK} strokeWidth="3.4" />
            <path d={poly(offset(d), false)} stroke="#2fe0dc" strokeWidth="1.5" />
          </g>
        ))}
      </symbol>
      <symbol id="fo-car" viewBox="-11 -16 22 18" overflow="visible">
        <path d="M-8.6 -11 C-9 -4 -8 -2 -6 -2 H8 C10.6 -2 10.4 -8 8.6 -8 L3 -8 C2 -11 -1 -12 -3 -12 Z" fill="currentColor" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-5.6 -6 H7" stroke="#fff6d8" strokeWidth="1.5" strokeLinecap="round" />
        <path d={disc(-4.4, -1.4, 2) + disc(5, -1.4, 2)} fill="#ffe27a" stroke={INK} strokeWidth="1.1" />
      </symbol>
      <symbol id="fo-sweets" viewBox="0 0 220 307">
        {/* Barbe a papa */}
        <g stroke={INK} strokeLinejoin="round">
          <path d="M44 228 L49 264 H53 L53 228 Z" fill="#fff3d8" strokeWidth="1.5" />
          <path d={FLOSS.map(([x, y, r]) => disc(x, y, r)).join(" ")} fill="#ff9ad0" strokeWidth="3.4" />
          <path d={FLOSS.map(([x, y, r]) => disc(x, y, r)).join(" ")} fill="#ff9ad0" stroke="none" />
          <path d={FLOSS.map(([x, y, r]) => disc(x - r * 0.18, y - r * 0.22, r * 0.66)).join(" ")} fill="#ffc4e6" stroke="none" />
          <path d={[0, 1, 2].map((i) => poly(curl(48 + [-8, 7, 0][i], 208 + [4, 6, -7][i], i * 110, 20, (u) => 3 + u * 13), false)).join(" ")} fill="none" stroke="#e0559c" strokeWidth="1.3" strokeLinecap="round" />
        </g>
        {/* Pop-corn */}
        <g transform="translate(17 240)" stroke={INK} strokeLinejoin="round">
          {POP.map(([x, y, s], i) => (
            <g key={i}>
              <path d={disc(x - s * 0.4, y, s * 0.62) + disc(x + s * 0.4, y, s * 0.62) + disc(x, y - s * 0.5, s * 0.62)} fill="#fff6d0" strokeWidth="1.6" />
              <path d={disc(x - s * 0.36, y, s * 0.5) + disc(x + s * 0.36, y, s * 0.5) + disc(x, y - s * 0.42, s * 0.5)} fill="#fffbe8" stroke="none" />
              <circle cx={x} cy={y + 0.6} r={s * 0.3} fill="#ffc84a" stroke="none" />
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((i) => {
            const a = -16 + i * 6.4;
            const b = -12 + i * 4.8;
            return <path key={i} d={`M${a} -15 q3.2 -3.4 6.4 0 L${f2(b + 4.8)} 24 H${b} Z`} fill={i % 2 ? "#fff3d8" : "#ff3a5e"} strokeWidth="1.5" />;
          })}
        </g>
      </symbol>
      <symbol id="fo-sign-art" viewBox="0 0 220 307">
        <path d={trace(SIGN)} fill="url(#fo-steel)" stroke={INK} strokeWidth="2.4" />
        <path d={trace(SIGN)} transform="translate(0 8)" fill="url(#fo-sign)" stroke={INK} strokeWidth="1.7" />
        {[0, 1].map((k) => (
          <g key={k} transform={k ? "translate(220 0) scale(-1 1)" : undefined}>
            <path d={star(starPts(13, 293, 5, 7.6, 3.4))} fill="#ffd84a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        ))}
      </symbol>
    </>
  );
}

const bulb = (p: Pt, i: number, s = 1) => (
  <i key={i} className="fo-bulb" style={{ left: `${f2(p[0] / 2.2)}%`, top: `${f2(p[1] / 3.07)}%`, "--s": s, "--i": i % 3 } as CSSProperties} />
);

export function Foraine({ card }: P) {
  return (
    <div className="sk sk-fo">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="fo-night" />
      <Layer>
        <use href="#fo-back" />
      </Layer>
      <div className="fo-wheel">
        <svg viewBox="-60 -60 120 120" aria-hidden>
          <use href="#fo-wheel" x="-60" y="-60" width="120" height="120" />
        </svg>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="fo-cabin" style={{ left: `${f2(50 + Math.cos(rad(i * 45)) * (R / 1.2))}%`, top: `${f2(50 + Math.sin(rad(i * 45)) * (R / 1.2))}%`, color: COLORS[i] }}>
            <svg viewBox="-12 -4 24 26" aria-hidden>
              <use href="#fo-cabin" x="-12" y="-4" width="24" height="26" />
            </svg>
          </div>
        ))}
      </div>
      <Layer>
        {BALLOONS.map(([x, y, s], i) => (
          <path key={i} d={`M${x} ${f2(y + 22 * s)} Q${f2(x + 4)} ${f2((y + KNOT[1]) / 2 + 12)} ${KNOT[0]} ${KNOT[1]}`} fill="none" stroke={INK} strokeWidth="1.3" />
        ))}
      </Layer>
      {BALLOONS.map(([x, y, s, c, t], i) => (
        <div key={i} className="fo-balloon" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, color: c, "--s": s, "--t": `${t}s` } as CSSProperties} title={i === 3 ? "Rang de favori AniList" : undefined}>
          <div>
            <svg viewBox="-18 -22 36 46" aria-hidden>
              <use href="#fo-balloon" x="-18" y="-22" width="36" height="46" />
            </svg>
            {i === 3 && <b style={{ fontSize: fit(rankTxt(card.rank), 1.5, 4, 0.98) }}>{rankTxt(card.rank)}</b>}
          </div>
        </div>
      ))}
      <Layer>
        <use href="#fo-front" />
      </Layer>
      <Layer>
        {[0, 1, 2].map((i) => (
          <g key={i} className="fo-car" style={{ offsetPath: `path("${PATH}")`, color: ["#ff4d6d", "#ffc531", "#ff8a2b"][i], "--i": i } as CSSProperties}>
            <use href="#fo-car" x="-11" y="-16" width="22" height="18" />
          </g>
        ))}
      </Layer>
      <Layer>
        <use href="#fo-sweets" />
        <use href="#fo-sign-art" />
      </Layer>
      {BULBS.map((p, i) => bulb(p, i))}
      {WIRES.flatMap((w) => [1, 6.5, 11.5, 16.5, 21.5, 26.5, 31.5, 37].map((i) => w[Math.floor(i)])).map((p, i) => bulb([p[0], p[1] + 3], i, 1.15))}
      <div className="fo-name fr-line" style={{ fontSize: fit(card.name, 2.8, 10, 1.4) }}>
        {card.name}
      </div>
      <div className="fo-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
