import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { cumulus, disc, f2, poly, trace, type Pt } from "../trace";
import "./iles-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Iles celestes » (id bureau), creee le 2026-12-12 a la place du
// Glitch (1/2 : un effet d'ecran, sans decor).
// Theme : un royaume qui flotte au-dessus des nuages, au soleil couchant.
// Emotion : l'envie de partir. Le perso est au milieu du ciel :
//   - haut gauche : un dirigeable, le rang peint sur sa toile ;
//   - haut droite : une petite ile et son moulin ;
//   - bas gauche : l'ile du chateau, ses cascades tombent dans le vide ;
//   - bas droite : l'ile au grand arbre ;
//   - bas : la mer de nuages, le nom dedans ; des oiseaux passent.
// Animation : les iles flottent chacune a leur rythme, les ailes du moulin et les
// helices tournent, l'eau tombe, les nuages glissent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
const INK = "#2c1a4a";

const cloud = (x: number, y: number, w: number, h: number, s: number, n = 12) => cumulus(x, y, w, h, rng(s), n);
const BACK = [cloud(6, 262, 110, 46, 4), cloud(214, 262, 110, 48, 9), cloud(110, 272, 120, 26, 13)];
const FRONT = [cloud(22, 306, 130, 40, 21), cloud(198, 306, 130, 40, 27), cloud(110, 312, 150, 34, 33)];
const HIGH = [cloud(212, 82, 50, 15, 47, 7), cloud(2, 100, 50, 15, 51, 7)];

function Cloud({ c, tone }: { c: ReturnType<typeof cumulus>; tone: number }) {
  const [edge, full, dark, pale] = [["#a0569a", "#ffb9a0", "#d97fa4", "#ffe3b8"], ["#8a5fae", "#fff0dc", "#e0b0cc", "#ffffff"]][tone];
  return (
    <g>
      <path d={c.body} fill={edge} stroke={edge} strokeWidth="2.4" />
      <path d={c.body} fill={full} />
      <path d={c.shade} fill={dark} opacity="0.55" />
      <path d={c.light} fill={pale} opacity="0.9" />
    </g>
  );
}

/** Roche suspendue : table d'herbe en haut, pointes en bas */
function rock(w: number, h: number, seed: number) {
  const r = rng(seed);
  const n = 7;
  const low: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n - 0.5;
    const d = h * (1 - (Math.abs(u) * 2) ** 1.5) * (0.75 + r() * 0.35);
    low.push([u * w, d * 0.62 + 2, 1], [(u + 0.5 / n) * w, d + 4, 1]);
  }
  low.pop();
  const pts: Pt[] = [[-w / 2, 0, 1], ...low, [w / 2, 0, 1]];
  let cracks = "";
  for (let i = 1; i < n; i++) {
    const x = (i / n - 0.5) * w;
    cracks += `M${f2(x)} 5 L${f2(x * 0.86 + 1)} ${f2(h * 0.28 * (1 + r()))} `;
  }
  const lit = poly([[-w / 2, 0], ...low.slice(0, 6), [-w * 0.02, 0]]);
  return { body: poly(pts), lit, cracks };
}
const R1 = rock(74, 58, 3);
const R2 = rock(58, 44, 8);
const R3 = rock(40, 26, 12);
const grass = (w: number) => trace([[-w / 2 - 2, 2, 1], [-w * 0.3, -4], [0, -5], [w * 0.3, -4], [w / 2 + 2, 2, 1], [w * 0.36, 6], [w * 0.2, 3.4], [0, 7], [-w * 0.2, 3.6], [-w * 0.36, 6.4]]);

/** Tour a toit pointu : x, pied, largeur, hauteur */
const TOWERS: [number, number, number, number][] = [[-16, -3, 8, 26], [15, -3, 8, 24], [-7, -4, 9, 40], [7, -4, 9, 34], [0, -4, 11, 56]];
const BIRDS: [number, number, number][] = [[150, 24, 1], [160, 31, 0.7], [146, 34, 0.6], [66, 66, 0.7], [58, 72, 0.5]];

export function IlesDefs(): ReactElement {
  return (
    <>
      <linearGradient id="il-rock" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#b98a7a"], [0.4, "#82588a"], [1, "#4a2f78"]]} />
      </linearGradient>
      <linearGradient id="il-grass" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#d8ec5a"], [0.5, "#7cc04a"], [1, "#2f8052"]]} />
      </linearGradient>
      <linearGradient id="il-wall" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#fffbe8"], [0.45, "#ffe3bc"], [1, "#c98fa4"]]} />
      </linearGradient>
      <linearGradient id="il-roof" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#58b8e8"], [0.5, "#2a74c4"], [1, "#1c3f8c"]]} />
      </linearGradient>
      <linearGradient id="il-ship" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff3cf"], [0.35, "#ffcf7a"], [0.7, "#e8873c"], [1, "#a84a30"]]} />
      </linearGradient>
      <linearGradient id="il-fall" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#e8ffff"], [0.5, "#9fe4fb"], [1, "rgba(220,250,255,0)"]]} />
      </linearGradient>
      <symbol id="il-castle" viewBox="-44 -70 88 136" overflow="visible">
        <path d={R1.body} fill="url(#il-rock)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={R1.lit} fill="#ffcf9a" opacity="0.32" />
        <path d={R1.cracks} stroke={INK} strokeWidth="0.9" opacity="0.55" />
        {TOWERS.map(([x, y, w, h], i) => (
          <g key={i} stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
            <path d={`M${x - w / 2} ${y} V${y - h * 0.62} H${x + w / 2} V${y} Z`} fill="url(#il-wall)" />
            <path d={`M${x - w / 2 - 1.8} ${y - h * 0.62} L${x} ${y - h - 5} L${x + w / 2 + 1.8} ${y - h * 0.62} Z`} fill="url(#il-roof)" />
            <path d={`M${x} ${y - h - 5} v-5 l5 1.6 l-5 1.8`} fill="#ff4a5a" strokeWidth="0.9" />
            <path d={`M${x - 1.3} ${y - h * 0.36} v-3 a1.3 1.3 0 0 1 2.6 0 v3 Z`} fill="#3a2460" strokeWidth="0.5" />
          </g>
        ))}
        <path d="M-22 -2 V-13 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 V-2 Z" fill="url(#il-wall)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M-4 -2 V-7 a4 4 0 0 1 8 0 V-2 Z" fill="#3a2460" stroke={INK} strokeWidth="0.8" />
        <path d={grass(74)} fill="url(#il-grass)" stroke={INK} strokeWidth="1.3" />
        {[[-31, -2, 5], [-26, -4, 4], [29, -3, 5.4], [24, -4.6, 4]].map(([x, y, s]) => (
          <g key={x}>
            <path d={disc(x, y - s, s)} fill="#3f9a50" stroke={INK} strokeWidth="1.1" />
            <path d={disc(x - s * 0.25, y - s * 1.3, s * 0.5)} fill="#b4e060" />
          </g>
        ))}
      </symbol>
      <symbol id="il-tree" viewBox="-40 -60 80 110" overflow="visible">
        <path d={R2.body} fill="url(#il-rock)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={R2.lit} fill="#ffcf9a" opacity="0.32" />
        <path d={R2.cracks} stroke={INK} strokeWidth="0.9" opacity="0.55" />
        <path d="M-4 0 C-2 -10 -8 -18 -14 -24 M4 0 C3 -10 8 -18 16 -24 M0 0 V-26" stroke={INK} strokeWidth="6.4" strokeLinecap="round" fill="none" />
        <path d="M-4 0 C-2 -10 -8 -18 -14 -24 M4 0 C3 -10 8 -18 16 -24 M0 0 V-26" stroke="#8a4a3c" strokeWidth="4" strokeLinecap="round" fill="none" />
        {(() => {
          const t = cumulus(0, -18, 60, 34, rng(71), 9);
          return (
            <>
              <path d={t.body} fill="#ff6f9c" stroke={INK} strokeWidth="2.4" />
              <path d={t.body} fill="#ff86ae" />
              <path d={t.shade} fill="#d0447e" opacity="0.55" />
              <path d={t.light} fill="#ffd0dc" opacity="0.8" />
            </>
          );
        })()}
        <path d={grass(58)} fill="url(#il-grass)" stroke={INK} strokeWidth="1.3" />
      </symbol>
      <symbol id="il-mill" viewBox="-26 -40 52 74" overflow="visible">
        <path d={R3.body} fill="url(#il-rock)" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <path d={R3.lit} fill="#ffcf9a" opacity="0.32" />
        <path d="M-7 -2 L-4.6 -20 H4.6 L7 -2 Z" fill="url(#il-wall)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M-6.4 -19 L0 -29 L6.4 -19 Z" fill="#e0485c" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M-1.8 -2 V-7 a1.8 1.8 0 0 1 3.6 0 V-2 Z" fill="#3a2460" />
        <path d={grass(40)} fill="url(#il-grass)" stroke={INK} strokeWidth="1.2" />
      </symbol>
      <symbol id="il-sails" viewBox="-20 -20 40 40" overflow="visible">
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 0 V-18" stroke={INK} strokeWidth="1.8" />
            <path d="M0.6 -5 H6 L5 -17.4 H0.6 Z" fill="#fff6dc" stroke={INK} strokeWidth="1" />
            <path d="M0.6 -9 H5.6 M0.6 -13 H5.4" stroke={INK} strokeWidth="0.6" />
          </g>
        ))}
        <circle r="2" fill="#ffcf7a" stroke={INK} strokeWidth="0.9" />
      </symbol>
      <symbol id="il-airship" viewBox="-44 -26 88 66" overflow="visible">
        <path d="M-32 -2 L-46 -15 L-42 2 L-46 16 L-32 6 Z" fill="#d8443c" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-22 15 L-12 27 M20 15 L12 27 M-8 18 L-6 27 M8 18 L6 27" stroke={INK} strokeWidth="1.1" />
        <path d="M40 0 C36 -17 14 -22 -4 -21 C-22 -20 -36 -10 -38 0 C-36 11 -22 19 -4 20 C14 21 36 16 40 0 Z" fill="url(#il-ship)" stroke={INK} strokeWidth="1.8" />
        <path d="M40 0 C30 -10 12 -13 -4 -12.6 C-20 -12 -32 -6 -38 0 M40 0 C30 9 12 12.6 -4 12.4 C-20 12 -32 6 -38 0" fill="none" stroke="#8a3a2c" strokeWidth="0.9" opacity="0.7" />
        <path d="M-26 -12 Q-8 -19 14 -15" fill="none" stroke="#fffdf0" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <path d="M-17 27 H17 L12 36 H-12 Z" fill="#8a4a3c" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={[-9, -3, 3, 9].map((x) => disc(x, 31, 1.6)).join("")} fill="#ffe98a" stroke={INK} strokeWidth="0.6" />
      </symbol>
    </>
  );
}

const Isle = ({ id, box, className, children }: { id: string; box: string; className: string; children?: ReactElement }) => {
  const [x, y, w, h] = box.split(" ");
  return (
    <div className={`il-isle ${className}`}>
      <svg viewBox={box} aria-hidden>
        <use href={`#${id}`} x={x} y={y} width={w} height={h} />
      </svg>
      {children}
    </div>
  );
};

export function Iles({ card }: P) {
  return (
    <div className="sk sk-il">
      <Win x={0} y={0} w={220} h={307}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="il-sky" />
      {HIGH.map((c, i) => (
        <Layer key={i} className="il-drift il-high">
          <Cloud c={c} tone={1} />
        </Layer>
      ))}
      <Layer className="il-birds">
        {BIRDS.map(([x, y, s], i) => (
          <path key={i} d={`M${x - 7 * s} ${y - 2 * s} Q${x - 3 * s} ${y - 5 * s} ${x} ${y} Q${x + 3 * s} ${y - 5 * s} ${x + 7 * s} ${y - 2 * s}`} fill="none" stroke={INK} strokeWidth={1.7 * s + 0.3} strokeLinecap="round" />
        ))}
      </Layer>
      <Layer className="il-drift">
        {BACK.map((c, i) => (
          <Cloud key={i} c={c} tone={0} />
        ))}
      </Layer>
      <Isle id="il-mill" box="-26 -40 52 74" className="il-a">
        <svg className="il-turn" viewBox="-20 -20 40 40" aria-hidden>
          <use href="#il-sails" x="-20" y="-20" width="40" height="40" />
        </svg>
      </Isle>
      <Isle id="il-castle" box="-44 -70 88 136" className="il-b">
        <>
          {[20, 67].map((x, i) => (
            <i key={x} className="il-fall" style={{ left: `${x}%`, "--i": i } as CSSProperties} />
          ))}
        </>
      </Isle>
      <Isle id="il-tree" box="-40 -60 80 110" className="il-c" />
      <div className="il-isle il-ship" title="Rang de favori AniList">
        <svg viewBox="-44 -26 88 66" aria-hidden>
          <use href="#il-airship" x="-44" y="-26" width="88" height="66" />
        </svg>
        <b style={{ fontSize: fit(rankTxt(card.rank), 1.7, 5, 1.25) }}>{rankTxt(card.rank)}</b>
      </div>
      <Layer className="il-drift il-front">
        {FRONT.map((c, i) => (
          <Cloud key={i} c={c} tone={1} />
        ))}
      </Layer>
      <div className="il-name fr-line" style={{ fontSize: fit(card.name, 2.5, 12, 1.4) }}>
        {card.name}
      </div>
      <div className="il-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
