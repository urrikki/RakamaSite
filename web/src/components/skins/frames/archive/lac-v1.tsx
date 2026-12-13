import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { MIRROR, bez, dir, disc, f2, rad, taper, trace, type Pt } from "../trace";
import "./lac-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Miroir d'eau » (id metro), refaite le 2026-12-12.
// Avant (1/4 et 2/1) : le reflet plaisait, mais il n'y avait rien autour.
// Theme : un etang sacre au crepuscule. Emotion : le calme.
//   - haut : les saules pleureurs tombent des deux cotes et s'ecartent ;
//   - cotes : le torii dans l'eau, la lanterne de pierre sur son rocher ;
//   - bas : le reflet du perso (garde), les lanternes qui flottent (la grande
//     porte le rang), les lotus, les iris et les roseaux ; le nom sur l'eau.
// Animation : le reflet ondule, les saules se balancent, les lanternes
// derivent, les carpes passent sous la surface.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#0a1a34";

/** Saule : rameaux qui pendent, feuilles fines de chaque cote */
const WILLOW = (() => {
  const r = rng(21);
  return [0, 1, 2].map((k) => {
    let stem = "";
    let leaf = "";
    for (let i = 0; i < 5; i++) {
      const x = -4 + i * 11 + k * 3.6 + r() * 3;
      const len = (150 - i * 25 - k * 12) * (0.85 + r() * 0.3);
      const line = bez([[x, -8], [x + 6 - r() * 4, len * 0.5], [x + 3 - r() * 9, len]], 22);
      stem += taper(line, (u) => 1.7 - u);
      for (let j = 2; j < 23; j++) {
        const side = j % 2 ? 1 : -1;
        const [px, py] = line[Math.min(22, j)];
        const l = 10 + r() * 4;
        leaf += taper(bez([[px, py], [px + side * 4.4, py + l * 0.4], [px + side * 4.2, py + l]], 8), (u) => 3.3 * Math.sin(Math.PI * Math.min(1, u * 0.88 + 0.1)));
      }
    }
    return { stem, leaf };
  });
})();

/** Roseaux et iris : lames qui montent du bas */
const REEDS = (() => {
  const r = rng(8);
  const out = ["", ""];
  for (let i = 0; i < 17; i++) {
    const x = -4 + i * 2.5;
    const h = 92 - i * 4 + r() * 16;
    const b = (r() - 0.35) * 16;
    out[i % 2] += taper(bez([[x, 312], [x + b * 0.1, 312 - h * 0.6], [x + b, 312 - h]], 12), (u) => 4.6 * (1 - u) ** 0.7 + 0.2);
  }
  return out;
})();
const CATTAILS = [[12, 212, 7], [25, 226, -5], [3, 226, 3]].map(([x, y, b]) => ({ d: taper(bez([[x - b, 312], [x - b * 0.4, 262], [x, y]], 12), () => 1.7), x, y }));

/** Petale : base, angle, longueur, largeur */
const petal = (a: number, l: number, w: number) => {
  const c: Pt = [Math.cos(rad(a)), Math.sin(rad(a))];
  return taper(bez([[0, 0], [c[0] * l * 0.5, c[1] * l * 0.5], [c[0] * l, c[1] * l]], 14), (u) => w * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08)) ** 0.8);
};
const LOTUS = { back: [-168, -146, -118, -90, -62, -34, -12].map((a) => petal(a, 19, 9)), front: [-156, -130, -104, -76, -50, -24].map((a) => petal(a, 13.5, 8)) };
/** Feuille de nenuphar, en perspective, avec son encoche */
const pad = (x: number, y: number, rx: number, a = 40) => {
  const at = (t: number): Pt => [x + Math.cos(rad(t)) * rx, y + Math.sin(rad(t)) * rx * 0.34];
  const p = Array.from({ length: 25 }, (_, i) => at(a + 12 + (i * 336) / 24));
  return `M${f2(x)} ${f2(y)} L${p.map(([u, v]) => `${f2(u)} ${f2(v)}`).join(" L")} Z`;
};
const PADS: [number, number, number, number][] = [[44, 298, 19, 300], [72, 303, 13, 200], [176, 300, 20, 220], [148, 304, 12, 330], [58, 262, 9, 20], [24, 252, 8, 180], [196, 258, 10, 130]];
const FLOWERS: [number, number, number][] = [[47, 297, 0.92], [174, 298, 1.05], [197, 257, 0.55], [25, 251, 0.46]];

/** Contour du petit iris */
const IRIS = [-90, -140, -40, 160, 20].map((a) => petal(a, 9.5, 5.6));

export function LacDefs(): ReactElement {
  return (
    <>
      <filter id="pv-wave" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.16" numOctaves="2" seed="8" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <linearGradient id="pv-red" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#ff7a4a"], [0.35, "#f0402c"], [1, "#a01830"]]} />
      </linearGradient>
      <linearGradient id="pv-stone" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#c4cfe0"], [0.5, "#8492b0"], [1, "#46527a"]]} />
      </linearGradient>
      <radialGradient id="pv-paper" cx="0.5" cy="0.65" r="0.75">
        <Stops s={[[0, "#fffbd6"], [0.5, "#ffd46a"], [1, "#ff8a30"]]} />
      </radialGradient>
      <linearGradient id="pv-petal" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-19">
        <Stops s={[[0, "#fff4fa"], [0.5, "#ffb6dc"], [1, "#f0509c"]]} />
      </linearGradient>
      <symbol id="pv-lotus" viewBox="-20 -20 40 24" overflow="visible">
        {LOTUS.back.map((d, i) => (
          <path key={i} d={d} fill="url(#pv-petal)" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        ))}
        {LOTUS.front.map((d, i) => (
          <path key={i} d={d} fill="url(#pv-petal)" stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
        ))}
        <path d="M-3.6 -3 Q0 -8 3.6 -3 Q0 0 -3.6 -3 Z" fill="#ffd84a" stroke={INK} strokeWidth="0.8" />
      </symbol>
      <symbol id="pv-lamp" viewBox="-20 -34 40 40" overflow="visible">
        <path d="M-18 -2 H18 L15 5 H-15 Z" fill="#8a4a24" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M-14 -31 H14 L15.4 -2 H-15.4 Z" fill="url(#pv-paper)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M-15.6 -33 H15.6 V-29 H-15.6 Z M-16.6 -4.6 H16.6 V-0.8 H-16.6 Z" fill="#a85c2c" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      </symbol>
      <symbol id="pv-koi" viewBox="-16 -7 32 14" overflow="visible">
        <path d="M-9 0 C-12 -5 -16 -6 -17 -5 C-15 -2 -15 2 -17 5 C-15 6 -12 5 -9 0 Z M2 -4 L-3 -8 L-3 -3 Z M2 4 L-3 8 L-3 3 Z" fill="#ffb27a" />
        <path d="M14 0 C11 -5 2 -5 -10 0 C2 5 11 5 14 0 Z" fill="#fff0e0" />
        <path d="M9 -3 C5 -4.4 2 -4 1 -2 C2 1 6 2 8 0 Z M-2 -2.6 C-5 -2 -6 1 -4 1.8 C-1 2 0 -1 -2 -2.6 Z" fill="#ff5a2a" />
      </symbol>
      {WILLOW.map((w, i) => (
        <symbol key={i} id={`pv-w${i}`} viewBox="0 0 220 307" overflow="visible">
          <path d={w.leaf} fill={["#1f7a68", "#3cab78", "#93d672"][i]} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
          <path d={w.stem} fill="#d6f0a0" stroke={INK} strokeWidth="0.5" />
        </symbol>
      ))}
      <symbol id="pv-shore" viewBox="0 0 220 307">
        {/* Torii dans l'eau */}
        <g stroke={INK} strokeWidth="1.7" strokeLinejoin="round">
          <path d="M6 150 L9.6 150 L9 219 H3 Z M36 150 L39.6 150 L42.6 219 H36.6 Z" fill="url(#pv-red)" />
          <path d="M-8 162 H50 V167.6 H-8 Z" fill="url(#pv-red)" />
          <path d="M19 152 H26.6 V163 H19 Z" fill="#ffd84a" />
          <path d="M-12 145 Q22 151 58 143 L56 151.6 Q22 157 -12 152.6 Z" fill="url(#pv-red)" />
          <path d="M-12 139 Q22 146 61 136.6 L58.6 144.6 Q22 151.6 -12 146.4 Z" fill="#2c3560" />
          <path d="M1.6 213 H10.6 V220 H1.6 Z M35.4 213 H44.4 V220 H35.4 Z" fill="#2c3560" />
        </g>
        {/* Lanterne de pierre sur son rocher */}
        <g stroke={INK} strokeWidth="1.7" strokeLinejoin="round">
          <path d={trace([[164, 220, 1], [170, 208], [182, 205], [192, 200], [206, 203], [216, 199], [228, 206, 1], [228, 222, 1]])} fill="url(#pv-stone)" />
          <path d="M192 202 L194 182 H206 L208 202 Z M189 182 H211 V177 H189 Z" fill="url(#pv-stone)" />
          <path d="M191.6 177 L192.6 160 H207.4 L208.4 177 Z" fill="url(#pv-stone)" />
          <path d="M195.6 174 V165 Q200 160.6 204.4 165 V174 Z" fill="#ffe07a" />
          <path d="M181 162 Q192 158 196 148 H204 Q208 158 219 162 Q200 157.6 181 162 Z" fill="#7486a8" />
          <path d="M200 148 C194 143 197 138 200 134 C203 138 206 143 200 148 Z" fill="url(#pv-stone)" />
          <path d="M170 210 Q180 206 190 204 M186 161 Q193 157 197 150" fill="none" stroke="#7fc08a" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </symbol>
      <symbol id="pv-front" viewBox="0 0 220 307">
        {["", MIRROR].map((t, i) => (
          <g key={i} transform={t}>
            <path d={REEDS[0]} fill="#146054" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
            {CATTAILS.map((c, j) => (
              <g key={j}>
                <path d={c.d} fill="#8cc070" stroke={INK} strokeWidth="0.7" />
                <rect x={c.x - 3} y={c.y - 2} width="6" height="20" rx="3" fill="#8a4a2a" stroke={INK} strokeWidth="1.4" />
                <path d={`M${c.x - 1} ${c.y + 2} v11`} stroke="#d89a62" strokeWidth="1.3" strokeLinecap="round" />
              </g>
            ))}
            <path d={REEDS[1]} fill="#37a06e" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
            {[[33, 246, 1], [16, 244, 1.15]].map(([x, y, s], j) => (
              <g key={j} transform={`translate(${x} ${y}) scale(${s})`}>
                {IRIS.map((d, k) => (
                  <path key={k} d={d} fill={k < 3 ? "#8a6cff" : "#5a3ad0"} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
                ))}
                <path d={disc(0, 0.6, 1.8)} fill="#ffd84a" />
              </g>
            ))}
          </g>
        ))}
        {PADS.map(([x, y, r, a], i) => (
          <g key={i}>
            <path d={pad(x, y + 1.6, r, a)} fill={INK} opacity="0.6" />
            <path d={pad(x, y, r, a)} fill={i % 2 ? "#4cb878" : "#2c9468"} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
            <path d={[60, 120, 180, 240, 300].map((t) => `M${f2(x)} ${f2(y)} L${f2(x + Math.cos(rad(a + t)) * r * 0.8)} ${f2(y + Math.sin(rad(a + t)) * r * 0.27)}`).join(" ")} stroke="#a8ecb0" strokeWidth="0.6" />
          </g>
        ))}
      </symbol>
    </>
  );
}

/** Rides claires sur l'eau : lignes fines */
const RIPPLES = (() => {
  const r = rng(5);
  return Array.from({ length: 26 }, () => {
    const y = 218 + r() * r() * 84;
    const l = 8 + r() * 26 + (y - 214) * 0.1;
    const x = r() * 220;
    const line = bez([[x - l, y], [x, y + (r() - 0.5) * 1.6], [x + l, y]], 10);
    return taper(line, (u) => 1.1 * Math.sin(Math.PI * u) + 0.02 * dir(line, 5).t[0]);
  }).join("");
})();

const LAMPS: [number, number, number][] = [[68, 226, 0.36], [98, 221, 0.24], [150, 228, 0.42], [124, 220, 0.22]];

export function Lac({ card }: P) {
  return (
    <div className="sk sk-pv">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pv-dusk" />
      <Layer>
        <use href="#pv-shore" />
      </Layer>
      <div className="pv-water">
        <div className="pv-flip">
          <Win x={0} y={0} w={220} h={307}>
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <Layer>
            <use href="#pv-shore" />
          </Layer>
        </div>
        <i className="pv-tint" />
        {[0, 1].map((i) => (
          <svg key={i} className={`pv-koi pv-koi${i}`} viewBox="-16 -7 32 14" aria-hidden>
            <use href="#pv-koi" x="-16" y="-7" width="32" height="14" />
          </svg>
        ))}
        <Layer className="pv-ripple">
          <path d={RIPPLES} fill="#e6fbff" />
        </Layer>
      </div>
      {LAMPS.map(([x, y, s], i) => (
        <div key={i} className="pv-lamp" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": s, "--i": i } as CSSProperties}>
          <i />
          <svg viewBox="-20 -34 40 40" aria-hidden>
            <use href="#pv-lamp" x="-20" y="-34" width="40" height="40" />
          </svg>
        </div>
      ))}
      <Layer>
        <use href="#pv-front" />
      </Layer>
      {FLOWERS.map(([x, y, s], i) => (
        <svg key={i} className="pv-lotus" viewBox="-20 -20 40 24" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": s, "--i": i } as CSSProperties} aria-hidden>
          <use href="#pv-lotus" x="-20" y="-20" width="40" height="24" />
        </svg>
      ))}
      <div className="pv-lamp pv-rank" style={{ "--s": 1.2, "--i": 2 } as CSSProperties} title="Rang de favori AniList">
        <i />
        <svg viewBox="-20 -34 40 40" aria-hidden>
          <use href="#pv-lamp" x="-20" y="-34" width="40" height="40" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.35, 3.7, 0.8) }}>{rankTxt(card.rank)}</b>
      </div>
      {["", MIRROR].map((t, s) => (
        <div key={s} className="pv-side" style={{ transform: t ? "scaleX(-1)" : undefined }}>
          {[0, 1, 2].map((i) => (
            <svg key={i} className="pv-willow" style={{ "--i": i + s * 1.5 } as CSSProperties} viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
              <use href={`#pv-w${i}`} />
            </svg>
          ))}
        </div>
      ))}
      <div className="pv-name fr-line" style={{ fontSize: fit(card.name, 2.3, 11.5, 1.3) }}>
        {card.name}
      </div>
      <div className="pv-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
