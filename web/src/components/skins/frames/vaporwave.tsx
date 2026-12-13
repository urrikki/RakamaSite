import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rng } from "./kit";
import { bez, dir, f2, poly, rad, taper, type Pt } from "./trace";
import "./vaporwave.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Vaporwave » (id pixel), creee le 2026-12-09, completee le 2026-12-12,
// palmiers rabattus le 2026-12-13 (« les palmiers cachent un peu trop le perso »).
// Avis : Urrikki 3/5, Sigeir 4/5. Le soleil et l'horizon cachaient la bouche du
// perso, et le haut etait vide.
// Theme : un coucher de soleil de cassette VHS. Emotion : la nostalgie d'un ete
// qu'on n'a pas vecu.
//   - cotes et coins du haut : deux grands palmiers, le tronc longe le bord,
//     les palmes retombent dans les coins, au-dessus du perso ;
//   - bas : montagnes en fil de fer, soleil raye pose sur l'horizon (82 %),
//     sol de neon en perspective, nom en chrome ;
//   - incrustation du magnetoscope en haut a droite (CH = rang).
// Animation : le sol avance, les palmes se balancent, le soleil respire.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Horizon et soleil pose dessus */
const HORIZON = 250;
const SUN_R = 31;
const SUN_BANDS: [number, number][] = [
  [HORIZON - SUN_R - 1, 233],
  [234.6, 238],
  [240, 242.6],
  [245, 246.8],
  [249, 250],
];

/** Palme : nervure arquee, folioles effilees que leur poids tire vers le bas */
function frond(from: Pt, a: number, len: number, drop: number) {
  const d: Pt = [Math.cos(rad(a)), Math.sin(rad(a))];
  const end: Pt = [from[0] + d[0] * len, from[1] + d[1] * len + len * drop];
  const mid: Pt = [from[0] + d[0] * len * 0.6, from[1] + d[1] * len * 0.6 - len * 0.16];
  const spine = bez([from, mid, end], 26);
  let leaf = "";
  for (let i = 2; i <= 25; i++) {
    const u = i / 26;
    const { t, n } = dir(spine, i);
    const ll = len * 0.36 * Math.sin(Math.PI * Math.min(1, 0.2 + u * 0.74)) ** 0.8;
    for (const s of [1, -1]) {
      const vx = n[0] * s * 0.8 + t[0] * 0.6;
      const vy = n[1] * s * 0.8 + t[1] * 0.6;
      const p = spine[i];
      const tip: Pt = [p[0] + vx * ll, p[1] + vy * ll + ll * 0.42];
      const c: Pt = [p[0] + vx * ll * 0.62, p[1] + vy * ll * 0.62 + ll * 0.06];
      leaf += `M${f2(p[0] - t[0])} ${f2(p[1] - t[1])} Q${f2(c[0])} ${f2(c[1])} ${f2(tip[0])} ${f2(tip[1])} Q${f2(c[0] + t[0] * 1.5)} ${f2(c[1] + t[1] * 1.5 + 0.9)} ${f2(p[0] + t[0] * 1.3)} ${f2(p[1] + t[1] * 1.3)} Z `;
    }
  }
  return { leaf, spine: taper(spine, (u) => 1.7 - 1.3 * u) };
}

/** Palmier : tronc a anneaux, couronne de palmes */
function palm(base: Pt, crown: Pt, bow: number, w: number, L: number, angles: number[]) {
  const trunk = bez([base, [(base[0] + crown[0]) / 2 + bow, (base[1] + crown[1]) / 2], crown], 40);
  const width = (u: number) => w * (1 - 0.5 * u);
  let rings = "";
  for (let i = 1; i < 40; i++) {
    const { t, n } = dir(trunk, i);
    const p = trunk[i];
    const h = width(i / 40) / 2;
    rings += `M${f2(p[0] + n[0] * h)} ${f2(p[1] + n[1] * h)} Q${f2(p[0] + t[0] * 2.4)} ${f2(p[1] + t[1] * 2.4)} ${f2(p[0] - n[0] * h)} ${f2(p[1] - n[1] * h)} `;
  }
  return { trunk: taper(trunk, width), rings, fronds: angles.map((a, i) => frond(crown, a, L * (i % 2 ? 0.84 : 1), 0.4)) };
}
const PALMS = {
  l: palm([3, 312], [-3, 30], -6, 10, 44, [-230, -190, 60, -150, -104, -72, -44, -20]),
  r: palm([217, 312], [223, 44], 6, 9, 38, [50, 10, 120, -30, -76, -108, -136, -160]),
};

/** Montagnes en fil de fer, au pied de l'horizon */
const PEAKS = (() => {
  const r = rng(414);
  const cols = 8;
  const at = (i: number, j: number): Pt => {
    const u = i / cols;
    const h = [10, 25, 17, 31, 20, 24, 12, 5, 0][i];
    return [-4 + u * 88 + (j ? (r() - 0.5) * 5 : 0), HORIZON - (j === 0 ? 0 : (h * j) / 2 + (j === 1 ? r() * 3 : 0))];
  };
  const rows = [0, 1, 2].map((j) => Array.from({ length: cols + 1 }, (_, i) => at(i, j)));
  let wire = "";
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < cols; i++) {
      const [a, b, c, e] = [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]];
      wire += poly([a, c, e], false) + poly([b, c], false) + poly([a, e], false);
    }
  return { fill: poly([...rows[0], ...[...rows[2]].reverse()]), wire, ridge: poly(rows[2], false) };
})();

/** Fuyantes du sol, vers le point de fuite pose sur l'horizon */
const RAYS = Array.from({ length: 27 }, (_, i) => `M110 ${HORIZON} L${110 + (i - 13) * 34} 309`).join(" ");
const RUNNERS = Array.from({ length: 8 }, (_, i) => i);
/** Etoiles du haut du ciel */
const STARS = (() => {
  const r = rng(90);
  return Array.from({ length: 26 }, () => ({ x: r() * 220, y: r() ** 1.6 * 74, s: 0.35 + r() * 0.7 }));
})();

export function VaporwaveDefs(): ReactElement {
  return (
    <>
      <linearGradient id="vw-sun" gradientUnits="userSpaceOnUse" x1="0" y1={HORIZON - SUN_R} x2="0" y2={HORIZON}>
        <Stops s={[[0, "#fffcc4"], [0.3, "#ffd980"], [0.62, "#ff8fa8"], [1, "#ff3fb8"]]} />
      </linearGradient>
      <radialGradient id="vw-glow" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(255,150,205,0.8)"], [0.4, "rgba(255,113,206,0.34)"], [1, "rgba(185,103,255,0)"]]} />
      </radialGradient>
      <clipPath id="vw-sunclip">
        {SUN_BANDS.map(([a, b], i) => (
          <rect key={i} x="0" y={a} width="220" height={b - a} />
        ))}
      </clipPath>
      {/* Contre-jour des palmiers : nuit en haut, rose pres du soleil */}
      <linearGradient id="vw-trunk" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="307">
        <Stops s={[[0, "#1c0b45"], [0.5, "#3a0f5e"], [0.8, "#7a1f7c"], [1, "#16042c"]]} />
      </linearGradient>
      <linearGradient id="vw-leaf" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="130">
        <Stops s={[[0, "#0f0730"], [0.45, "#241054"], [1, "#5a1a78"]]} />
      </linearGradient>
      <linearGradient id="vw-rim" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="260">
        <Stops s={[[0, "#35d6ff"], [0.3, "#b98bff"], [0.6, "#ff71ce"], [1, "#ffb0e0"]]} />
      </linearGradient>
      <linearGradient id="vw-peak" gradientUnits="userSpaceOnUse" x1="0" y1="218" x2="0" y2="250">
        <Stops s={[[0, "#3c1272"], [1, "#12032a"]]} />
      </linearGradient>
      {(Object.keys(PALMS) as (keyof typeof PALMS)[]).map((k) => {
        const p = PALMS[k];
        return (
          <symbol key={k} id={`vw-palm-${k}`} viewBox="0 0 220 307" overflow="visible">
            <path d={p.trunk} fill="url(#vw-trunk)" stroke="url(#vw-rim)" strokeWidth="0.9" />
            <path d={p.rings} fill="none" stroke="url(#vw-rim)" strokeWidth="0.6" opacity="0.6" />
            {p.fronds.map((f, i) => (
              <g key={i}>
                <path d={f.leaf} fill="url(#vw-leaf)" stroke="url(#vw-rim)" strokeWidth="0.26" />
                <path d={f.spine} fill="url(#vw-rim)" />
              </g>
            ))}
          </symbol>
        );
      })}
      <symbol id="vw-peaks" viewBox="0 0 220 307" overflow="visible">
        <path d={PEAKS.fill} fill="url(#vw-peak)" />
        <path d={PEAKS.wire} fill="none" stroke="#b06bff" strokeWidth="0.5" opacity="0.9" />
        <path d={PEAKS.ridge} fill="none" stroke="#7ef0ff" strokeWidth="0.9" strokeLinejoin="round" />
      </symbol>
    </>
  );
}

export function Vaporwave({ card }: P) {
  return (
    <div className="sk sk-vw">
      <Win x={0} y={0} w={220} h={307} className="vw-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="vw-tint" />
      <i className="vw-dusk" />

      <Layer>
        {STARS.map((s, i) => (
          <circle key={i} cx={f2(s.x)} cy={f2(s.y)} r={f2(s.s)} fill="#eaf6ff" opacity="0.85" />
        ))}
      </Layer>

      {/* Soleil raye pose sur l'horizon, montagnes en fil de fer */}
      <i className="vw-halo" />
      <Layer>
        <circle cx="110" cy={HORIZON} r={SUN_R} fill="url(#vw-sun)" clipPath="url(#vw-sunclip)" />
        <use href="#vw-peaks" />
        <use href="#vw-peaks" transform="translate(220 0) scale(-1 1)" />
      </Layer>

      {/* Sol de neon : fuyantes fixes, traverses qui avancent vers nous */}
      <div className="vw-ground">
        {RUNNERS.map((i) => (
          <i key={i} className="vw-run" style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <Layer>
        <path d={RAYS} fill="none" stroke="#ff71ce" strokeWidth="0.9" opacity="0.75" />
      </Layer>
      <i className="vw-horizon" />

      {/* Palmiers, legere parallaxe */}
      <div className="vw-palms">
        <Layer className="vw-sway">
          <use href="#vw-palm-l" />
        </Layer>
        <Layer className="vw-sway vw-sway-r">
          <use href="#vw-palm-r" />
        </Layer>
      </div>

      <i className="vw-scan" />
      <div className="vw-ch" title="Rang de favori AniList">
        <small>CH</small> {card.rank ?? "5000+"}
      </div>
      <div className="vw-name" style={{ fontSize: fit(card.name, 1.95, 11, 0.95) }}>
        {card.name}
      </div>
      <div className="vw-anime fr-line">{card.anime || "—"}</div>
    </div>
  );
}
