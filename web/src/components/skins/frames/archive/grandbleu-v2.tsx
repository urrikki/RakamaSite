import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { bez, f2, rad, taper, trace, type Pt } from "../trace";
import "./grandbleu-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Grand bleu » (id hublot), refaite le 2026-12-12.
// Avant (2/3) : image trop sombre, reseau de lumiere sur le visage, rien autour.
// Theme : une plongee sur un recif. Emotion : l'emerveillement, le silence.
//   - haut : la surface, ses rais de soleil, et une tortue qui passe ;
//   - cotes : des laminaires et un banc de poissons ;
//   - bas : le recif (coraux calcules, gorgones, eponges, anemones), le sable ou
//     est pose le nom ;
//   - haut droite : une grosse bulle porte le rang.
// Animation : la tortue nage, le banc ondule, les algues se balancent, les
// bulles montent. Le visage reste net et en couleurs.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Corail : ramure qui se divise ; un chemin par epaisseur */
function coral(x: number, y: number, a: number, len: number, depth: number, seed: number, spread = 30) {
  const r = rng(seed);
  const out: string[] = Array.from({ length: depth }, () => "");
  const grow = (px: number, py: number, ang: number, l: number, d: number) => {
    const t = rad(ang);
    const q: Pt = [px + Math.cos(t) * l, py + Math.sin(t) * l];
    const c: Pt = [px + Math.cos(t + 0.25) * l * 0.5, py + Math.sin(t + 0.25) * l * 0.5];
    out[d] += `M${f2(px)} ${f2(py)} Q${f2(c[0])} ${f2(c[1])} ${f2(q[0])} ${f2(q[1])} `;
    if (d + 1 >= depth) return;
    const n = r() < 0.35 ? 3 : 2;
    for (let i = 0; i < n; i++) grow(q[0], q[1], ang + (i - (n - 1) / 2) * spread * (1.1 + r() * 0.5) + (r() - 0.5) * 14, l * (0.7 + r() * 0.16), d + 1);
  };
  grow(x, y, a, len, 0);
  return out;
}
function Coral({ p, w, c }: { p: string[]; w: number; c: [string, string, string] }) {
  const k = (i: number) => w * (1 - (i / p.length) * 0.62);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {p.map((d, i) => (
        <path key={`a${i}`} d={d} stroke={c[0]} strokeWidth={k(i) + 2} />
      ))}
      {p.map((d, i) => (
        <path key={`b${i}`} d={d} stroke={c[1]} strokeWidth={k(i)} />
      ))}
      {p.map((d, i) => (
        <path key={`c${i}`} d={d} stroke={c[2]} strokeWidth={k(i) * 0.3} transform={`translate(${f2(-k(i) * 0.18)} ${f2(-k(i) * 0.14)})`} />
      ))}
    </g>
  );
}
const RED: [string, string, string] = ["#6e0a2c", "#f0385e", "#ffb0b8"];
const SUN: [string, string, string] = ["#8a3a04", "#ff9a2a", "#ffe29a"];
const LILAC: [string, string, string] = ["#3a1470", "#a05af0", "#e2c4ff"];
const ROSE: [string, string, string] = ["#7a1450", "#ff77b4", "#ffd6e6"];

/** Laminaire : ruban ondulant et ses lames */
function kelp(x: number, y: number, h: number, seed: number, s: 1 | -1) {
  const r = rng(seed);
  const pts = Array.from({ length: 30 }, (_, i) => [x + Math.sin(i * 0.42 + seed) * 4 * (i / 30 + 0.3) + s * i * 0.12, y - (i / 29) * h] as Pt);
  let d = taper(pts, (u) => 2.6 - u * 1.4);
  for (let i = 2; i < 29; i += 2) {
    const q = (i / 2) % 2 ? 1 : -1;
    const l = 17 * (1 - (i / 29) * 0.5) * (0.85 + r() * 0.3);
    d += taper(bez([pts[i], [pts[i][0] + q * l * 0.6, pts[i][1] - l * 0.15], [pts[i][0] + q * l * 0.85, pts[i][1] - l * 0.95]], 10), (u) => Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * 5);
  }
  return d;
}
const KELP: [string, string, Pt][] = [
  [kelp(7, 268, 168, 3, 1), "#1c7a5c", [7, 268]], [kelp(20, 268, 112, 8, 1), "#2fa36a", [20, 268]],
  [kelp(213, 268, 150, 5, -1), "#1c7a5c", [213, 268]], [kelp(200, 268, 96, 11, -1), "#2fa36a", [200, 268]],
];
const SAND = trace([[-10, 258], [24, 250], [62, 254], [110, 248], [158, 254], [196, 249], [230, 257]], false);

/** Banc : x, y, taille */
const SHOAL: [number, number, number][] = [[196, 92, 1], [208, 104, 0.85], [188, 108, 0.8], [202, 120, 1.05], [214, 130, 0.8], [192, 128, 0.72], [206, 144, 0.9], [198, 80, 0.7]];
const BUBBLES = (() => {
  const r = rng(44);
  return Array.from({ length: 15 }, (_, i) => ({ x: i % 2 ? 1 + r() * 20 : 78 + r() * 20, s: 0.4 + r() ** 2 * 1.3, t: 6 + r() * 6, d: -i * 0.8, w: (r() - 0.5) * 2 }));
})();

/** Tortue vue de dessus, tete a droite */
const SHELL: Pt[] = [[24, 0], [17, -12], [2, -17], [-14, -13], [-25, 0], [-14, 13], [2, 17], [17, 12]];
const FLIP: Pt[] = [[14, -11], [22, -22], [18, -36], [6, -45, 1], [8, -32], [4, -22], [4, -14]];
const HIND: Pt[] = [[-16, -9], [-24, -16], [-34, -19, 1], [-29, -9], [-21, -4]];

export function GrandBleuDefs(): ReactElement {
  return (
    <>
      <linearGradient id="gb-shell" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#c9d66a"], [0.5, "#6f9a3c"], [1, "#27552c"]]} />
      </linearGradient>
      <linearGradient id="gb-sand" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffeec0"], [0.3, "#eac98c"], [1, "#8f7a6c"]]} />
      </linearGradient>
      <linearGradient id="gb-fish" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffb02a"], [0.6, "#ff7a12"], [1, "#d64a06"]]} />
      </linearGradient>
      <symbol id="gb-clown" viewBox="-22 -14 44 28" overflow="visible">
        <path d="M-11 0 L-20 -8 Q-17 0 -20 8 Z" fill="url(#gb-fish)" stroke="#2a1204" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M-4 -7 Q2 -14 9 -8 M-3 7 Q2 12 7 7" fill="#ff7a12" stroke="#2a1204" strokeWidth="1.1" />
        <path d="M16 0 C13 -8 2 -11 -12 -2 Q-13 0 -12 2 C2 11 13 8 16 0 Z" fill="url(#gb-fish)" stroke="#2a1204" strokeWidth="1.2" />
        <path d="M7.4 -6.6 Q4 0 7.4 6.6 L3 7.6 Q0 0 3 -7.6 Z M-4.6 -5.6 Q-7 0 -4.6 5.6 L-8 4 Q-9.6 0 -8 -4 Z" fill="#fff" stroke="#2a1204" strokeWidth="0.8" />
        <circle cx="11" cy="-1.6" r="1.7" fill="#fff" />
        <circle cx="11.4" cy="-1.6" r="1" fill="#14060a" />
      </symbol>
      <symbol id="gb-turtle" viewBox="-40 -48 80 96" overflow="visible">
        {[1, -1].map((s) => (
          <g key={s} transform={`scale(1 ${s})`}>
            <path d={trace(HIND)} fill="#7fae52" stroke="#12331c" strokeWidth="1.3" strokeLinejoin="round" />
          </g>
        ))}
        <path d="M22 -5 Q36 -9 39 0 Q36 9 22 5 Z" fill="#94c060" stroke="#12331c" strokeWidth="1.3" />
        <circle cx="33" cy="-4.4" r="1.3" fill="#12331c" />
        <circle cx="33" cy="4.4" r="1.3" fill="#12331c" />
        <path d={trace(SHELL)} fill="url(#gb-shell)" stroke="#12331c" strokeWidth="1.8" />
        <path d="M14 0 L7 -8 H-5 L-12 0 L-5 8 H7 Z M7 -8 L10 -14.6 M-5 -8 L-9 -14.6 M7 8 L10 14.6 M-5 8 L-9 14.6 M14 0 H23 M-12 0 H-24" fill="none" stroke="#1d4a26" strokeWidth="1.5" />
        <path d="M-12 -10 Q0 -16 13 -9" fill="none" stroke="#f3ffb8" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      </symbol>
      <symbol id="gb-flip" viewBox="-40 -48 80 96" overflow="visible">
        <path d={trace(FLIP)} fill="#7fae52" stroke="#12331c" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M12 -18 l4 -3 M11 -25 l5 -3 M9 -32 l4 -2" stroke="#12331c" strokeWidth="1" opacity="0.6" />
      </symbol>
      <symbol id="gb-reef" viewBox="0 0 220 307">
        <Coral p={coral(34, 262, -104, 17, 5, 21, 24)} w={5} c={LILAC} />
        <Coral p={coral(190, 262, -76, 17, 5, 33, 24)} w={5} c={SUN} />
        <Coral p={coral(10, 266, -78, 20, 5, 6, 27)} w={7} c={RED} />
        <Coral p={coral(212, 266, -102, 20, 5, 15, 27)} w={7} c={ROSE} />
        {/* Eponges tubes */}
        {([[50, 262, 22, 5], [58, 264, 15, 4.4], [42, 264, 13, 4], [170, 262, 24, 5], [162, 264, 16, 4.4], [178, 264, 13, 4]] as number[][]).map(([x, y, h, w], i) => (
          <g key={i}>
            <path d={`M${x - w * 0.8} ${y} L${x - w} ${y - h} Q${x} ${y - h - 3} ${x + w} ${y - h} L${x + w * 0.8} ${y} Z`} fill={i < 3 ? "#ffb52a" : "#37b6d8"} stroke={i < 3 ? "#7a3c04" : "#0a3f66"} strokeWidth="1.2" />
            <ellipse cx={x} cy={y - h} rx={w} ry="2.1" fill={i < 3 ? "#8a3a04" : "#0a3f66"} stroke={i < 3 ? "#ffe08a" : "#b4f0ff"} strokeWidth="1.1" />
            <path d={`M${x - w * 0.5} ${y - h + 4} V${y - 4}`} stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
          </g>
        ))}
        <path d={`${SAND} L230 312 L-10 312 Z`} fill="url(#gb-sand)" />
        <path d={SAND} fill="none" stroke="#fffbe4" strokeWidth="1.6" />
        <path d="M6 264 Q30 258 56 264 M150 264 Q178 258 214 265 M4 300 Q50 294 100 301 M120 302 Q170 295 216 301" fill="none" stroke="#b08c5c" strokeWidth="0.8" opacity="0.6" />
        {/* Etoile de mer et coquillage */}
        <path d={trace([[22, 283], [25, 290], [33, 291], [27, 296], [29, 303], [22, 299], [15, 303], [17, 296], [11, 291], [19, 290]])} fill="#ff5a4a" stroke="#7a140c" strokeWidth="1.2" />
        <path d="M188 301 Q186 287 199 286 Q212 287 210 301 Q199 305 188 301 Z" fill="#ffd9e6" stroke="#8a3a5c" strokeWidth="1.2" />
        <path d="M199 302 V287.4 M194 302 L192.6 289 M204 302 L205.4 289" stroke="#c9688e" strokeWidth="0.9" />
      </symbol>
    </>
  );
}

export function GrandBleu({ card }: P) {
  return (
    <div className="sk sk-gb">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gb-sea" />
      <div className="gb-rays">
        {[4, 24, 46, 70, 90].map((x, i) => (
          <i key={x} style={{ left: `${x}%`, "--i": i } as CSSProperties} />
        ))}
      </div>
      {KELP.map(([d, c, o], i) => (
        <Layer key={i} className="gb-kelp">
          <g style={{ transformOrigin: `${o[0]}px ${o[1]}px`, animationDelay: `${-i * 1.3}s` }}>
            <path d={d} fill={c} stroke="#06352c" strokeWidth="0.9" />
          </g>
        </Layer>
      ))}
      <Layer>
        <use href="#gb-reef" />
      </Layer>
      <div className="gb-turtle">
        <svg viewBox="-40 -48 80 96" aria-hidden>
          {[1, -1].map((s) => (
            <g key={s} transform={`scale(1 ${s})`}>
              <g className="gb-flap">
                <use href="#gb-flip" x="-40" y="-48" width="80" height="96" />
              </g>
            </g>
          ))}
          <use href="#gb-turtle" x="-40" y="-48" width="80" height="96" />
        </svg>
      </div>
      {SHOAL.map(([x, y, s], i) => (
        <div key={i} className="gb-fish" style={{ left: `${f2(x / 2.2)}%`, top: `${f2(y / 3.07)}%`, "--s": s, "--i": i } as CSSProperties}>
          <svg viewBox="-22 -14 44 28" aria-hidden>
            <use href="#gb-clown" x="-22" y="-14" width="44" height="28" />
          </svg>
        </div>
      ))}
      {BUBBLES.map((b, i) => (
        <i key={i} className="gb-bub" style={{ left: `${f2(b.x)}%`, width: `${f2(b.s)}em`, height: `${f2(b.s)}em`, "--t": `${f2(b.t)}s`, "--d": `${f2(b.d)}s`, "--w": `${f2(b.w)}em` } as CSSProperties} />
      ))}
      <div className="gb-rank" title="Rang de favori AniList">
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.5, 4.2, 1) }}>{rankTxt(card.rank)}</b>
      </div>
      <div className="gb-name fr-line" style={{ fontSize: fit(card.name, 2.3, 11, 1.2) }}>
        {card.name}
      </div>
      <div className="gb-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
