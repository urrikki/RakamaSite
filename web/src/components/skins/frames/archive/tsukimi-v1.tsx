import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./tsukimi-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Clair de lune » (id fiche), version du 2026-12-13.
// Remplace l'Impressionnisme (vincent.tsx, 1/2 ; la meilleure, 3/2, dependait
// trop de l'image : « mega beau ou mega moche »).
// La phrase : la nuit de la lune d'automne (tsukimi) ; il est dehors sous la
// pleine lune, les herbes de pampa (susuki) au premier plan.
// Construction B : une lumiere (la lune, sa lueur froide sur l'image, la nuit
// en haut) et un motif fin d'une seule famille qui part du bord du bas : les
// herbes, en ombres, avec leurs plumets argentes par la lune.
// Le nom est ecrit en lettres d'argent sur les herbes sombres, en bas, avec
// « 月見 » au-dessus ; l'anime, la nuit et le rang dessous.
// Animation : les herbes ondulent ; des nuages fins passent devant la lune.
// A la souris, un coup de vent couche les herbes.
// Squelette : lune en haut a gauche, herbes et nom en bas, le visage libre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const [MX, MY, MR] = [52, 54, 32];
/** Mers de la lune : taches floues, a peine plus sombres */
const MARIA: [number, number, number][] = [
  [-12, -10, 13],
  [-4, -14, 9],
  [-16, 2, 8],
  [10, 8, 11],
  [16, -2, 7],
  [2, 16, 6],
];
/** Herbes : brins effiles qui partent du bas, plus hauts sur les cotes */
const GRASS = (() => {
  const r = rng(27);
  const blades: { d: string; g: number }[] = [];
  const plumes: { x: number; y: number; a: number; s: number; g: number }[] = [];
  for (let i = 0; i < 92; i++) {
    const x0 = -6 + r() * 232;
    const edge = Math.min(x0, 220 - x0) / 110;
    const h = 46 + (1 - edge) ** 1.6 * 120 + r() * 30;
    const lean = (r() - 0.5) * 50 + (x0 < 110 ? -8 : 8);
    const [x1, y1] = [x0 + lean, 312 - h];
    const [cx, cy] = [x0 + lean * 0.15, 312 - h * 0.6];
    const w = 1.2 + r() * 1.4;
    const g = Math.floor(r() * 4);
    blades.push({ d: `M${f2(x0 - w)} 312 Q${f2(cx - w * 0.6)} ${f2(cy)} ${f2(x1)} ${f2(y1)} Q${f2(cx + w * 0.6)} ${f2(cy)} ${f2(x0 + w)} 312 Z`, g });
    if (h > 105 && r() < 0.72) plumes.push({ x: x1, y: y1, a: (lean / 50) * 40 + (r() - 0.5) * 20, s: 0.8 + r() * 0.5, g });
  }
  return { blades, plumes };
})();
/** Un plumet de susuki : tige arquee, et une touffe de fils soyeux qui retombent d'un cote */
const PLUME = (() => {
  const r = rng(5);
  let d = "M0 0 Q-2 -16 6 -34";
  for (let i = 0; i < 26; i++) {
    const t = 0.5 + (i / 26) * 0.5;
    const u = 1 - t;
    const [x, y] = [2 * u * t * -2 + t * t * 6, 2 * u * t * -16 + t * t * -34];
    const [dx, dy] = [5 + r() * 9, 3 + r() * 12];
    d += ` M${f2(x)} ${f2(y)} q${f2(dx * 0.55)} ${f2(-2 - r() * 2)} ${f2(dx)} ${f2(dy)}`;
  }
  return d;
})();

export function TsukimiDefs(): ReactElement {
  return (
    <>
      <radialGradient id="tsu-moon" cx="0.42" cy="0.4" r="0.62">
        <Stops s={[[0, "#fffbec"], [0.55, "#f4ecd2"], [0.85, "#e2d6b4"], [1, "#cbbd98"]]} />
      </radialGradient>
      <radialGradient id="tsu-halo">
        <Stops s={[[0, "rgba(255,246,220,0.55)"], [0.35, "rgba(220,230,255,0.22)"], [1, "rgba(200,215,255,0)"]]} />
      </radialGradient>
      <radialGradient id="tsu-mare">
        <Stops s={[[0, "rgba(150,138,104,0.38)"], [0.6, "rgba(160,148,114,0.18)"], [1, "rgba(160,148,114,0)"]]} />
      </radialGradient>
      <linearGradient id="tsu-blade" x1="0" y1="1" x2="0" y2="0">
        <Stops s={[[0, "#03060f"], [0.7, "#0b1428"], [1, "#2a3a58"]]} />
      </linearGradient>
    </>
  );
}

export function Tsukimi({ card, day }: P) {
  return (
    <div className="sk sk-tsu">
      <Win x={0} y={0} w={220} h={307} className="tsu-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="tsu-night" />
      <i className="tsu-light" />
      <i className="tsu-ground" />

      {/* La lune et ses nuages */}
      <Layer className="tsu-sky">
        <circle cx={MX} cy={MY} r={MR * 3} fill="url(#tsu-halo)" className="tsu-halo" />
        <circle cx={MX} cy={MY} r={MR} fill="url(#tsu-moon)" />
        {MARIA.map(([x, y, s], i) => (
          <circle key={i} cx={MX + x} cy={MY + y} r={s} fill="url(#tsu-mare)" />
        ))}
        <g className="tsu-clouds">
          <path d="M-60 66 Q-30 58 0 64 T60 62 T120 66 M-40 76 Q-6 70 30 75 T96 74" className="tsu-cloud" />
          <path d="M150 40 Q180 34 210 39 T270 38" className="tsu-cloud tsu-cloud-b" />
        </g>
      </Layer>

      {/* Les herbes, au premier plan */}
      <Layer className="tsu-grass">
        <g className="tsu-gust">
          {[0, 1, 2, 3].map((g) => (
            <g key={g} className="tsu-sway" style={{ animationDelay: `${-g * 1.3}s`, "--t": `${5 + g * 0.7}s` } as CSSProperties}>
              {GRASS.blades
                .filter((b) => b.g === g)
                .map((b, i) => (
                  <path key={i} d={b.d} fill="url(#tsu-blade)" />
                ))}
              {GRASS.plumes
                .filter((p) => p.g === g)
                .map((p, i) => (
                  <path key={i} d={PLUME} transform={`translate(${f2(p.x)} ${f2(p.y)}) rotate(${f2(p.a)}) scale(${f2(p.s)})`} className="tsu-plume" />
                ))}
            </g>
          ))}
        </g>
      </Layer>

      <div className="tsu-title">
        <div className="tsu-kicker">月見</div>
        <div className="tsu-name fr-line" style={{ fontSize: fit(card.name, 2, 12, 1.1) }}>
          {card.name}
        </div>
        <div className="tsu-sub fr-line">
          {card.anime || "—"} · nuit {day} · {rankTxt(card.rank)}
        </div>
      </div>
    </div>
  );
}
