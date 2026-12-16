import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./eclipse-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Eclipse » (id graffiti), version du 2026-12-13. Remplace la Rue
// (street art), le Pochoir et la Forge (jamais plus de 2).
// La phrase : le 2 aout 2027, l'eclipse totale passe au-dessus de lui ; en
// plein jour, la nuit tombe, la couronne du soleil s'allume.
// Construction B : une lumiere (le jour qui s'eteint, la lueur orange du
// couchant tout autour de l'horizon, la couronne blanche) et un motif fin
// d'une seule famille qui part du coin du haut : les filaments de la couronne
// et les etoiles qui apparaissent.
// Le nom est ecrit dans le ciel assombri, en capitales fines, avec la date
// de l'eclipse. Le rang et le jour sont dans la legende.
// Animation : la lune glisse sur le soleil ; a la totalite, la nuit tombe, la
// couronne et les etoiles s'allument ; a la fin, l'anneau de diamant
// eclate et le jour revient. A la souris, on reste en pleine totalite.
// Squelette : soleil noir en haut a droite, nom en haut a gauche, les cotes
// libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const [SX, SY, SR] = [172, 52, 16];
/** La couronne : filaments courbes, plus longs a l'equateur du soleil */
const corona = (seed: number, n: number, k: number) => {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.05;
    const eq = Math.abs(Math.cos(a - 0.3));
    const len = SR * (0.35 + r() * 0.9 * r() + eq ** 3 * 1.9) * k;
    const bend = (r() - 0.5) * 0.5 + Math.sin(a) * 0.25;
    const [x0, y0] = [SX + Math.cos(a) * (SR + 0.6), SY + Math.sin(a) * (SR + 0.6)];
    const am = a + bend * 0.5;
    const [x1, y1] = [SX + Math.cos(am) * (SR + len * 0.55), SY + Math.sin(am) * (SR + len * 0.55)];
    const ae = a + bend;
    const [x2, y2] = [SX + Math.cos(ae) * (SR + len), SY + Math.sin(ae) * (SR + len)];
    d += `M${f2(x0)} ${f2(y0)} Q${f2(x1)} ${f2(y1)} ${f2(x2)} ${f2(y2)} `;
  }
  return d;
};
const CORONA = corona(91, 150, 1);
const OUTER = corona(33, 70, 1.45);
/** Protuberances : petites flammes roses au bord de la lune */
const PROM = [
  [-0.4, 2.4],
  [0.9, 1.6],
  [2.3, 2.8],
  [3.6, 1.8],
  [4.9, 2.2],
]
  .map(([a, h]) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const [px, py] = [-s, c];
    const b = (k: number) => [SX + c * (SR + k), SY + s * (SR + k)];
    const [x0, y0] = b(0);
    const [x1, y1] = b(h);
    return `M${f2(x0 + px * 1.6)} ${f2(y0 + py * 1.6)} Q${f2(x1 + px * 2)} ${f2(y1 + py * 2)} ${f2(x1)} ${f2(y1)} Q${f2(x1 - px * 2)} ${f2(y1 - py * 2)} ${f2(x0 - px * 1.6)} ${f2(y0 - py * 1.6)} Z`;
  })
  .join(" ");
/** Petites etoiles en plus, au hasard dans le haut du ciel */
const DUST = (() => {
  const r = rng(14);
  let d = "";
  for (let i = 0; i < 170; i++) {
    const [x, y, s] = [r() * 220, r() * 130, 0.3 + r() * 0.45];
    if (Math.hypot((x - 110) / 1.2, y - 140) < 64) continue;
    d += `M${f2(x - s)} ${f2(y)} a${f2(s)} ${f2(s)} 0 1 0 ${f2(s * 2)} 0 a${f2(s)} ${f2(s)} 0 1 0 ${f2(-s * 2)} 0 `;
  }
  return d;
})();
/** Pose multiple : les phases d'avant, en arc jusqu'au soleil noir */
const PHASES = [0, 1, 2, 3, 4, 5].map((i) => {
  const t = i / 6;
  const x = 14 + t * 128;
  const y = 104 - Math.sin(t * 1.4) * 40;
  return { x, y, off: (1 - t) * 7.2 + 0.6 };
});
/** Etoiles et planetes qui apparaissent en pleine totalite */
const STARS: [number, number, number][] = [
  [24, 98, 1.3],
  [58, 14, 0.9],
  [104, 30, 1.1],
  [204, 120, 1.6],
  [130, 92, 0.8],
  [12, 34, 0.9],
  [196, 18, 1],
  [84, 62, 0.7],
];

export function EclipseDefs(): ReactElement {
  return (
    <radialGradient id="el-glow">
      <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.95" />
      <stop offset="0.5" stopColor="#e8f0ff" stopOpacity="0.5" />
      <stop offset="1" stopColor="#c8d8ff" stopOpacity="0" />
    </radialGradient>
  );
}

export function Eclipse({ card, day }: P) {
  return (
    <div className="sk sk-el">
      <Win x={0} y={0} w={220} h={307} className="el-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* La nuit qui tombe en plein jour, la lueur du couchant tout autour */}
      <i className="el-dark" />
      <i className="el-rim" />

      {/* Le ciel : etoiles, couronne, soleil et lune */}
      <Layer className="el-sky">
        <g className="el-stars">
          <path d={DUST} className="el-dust" />
          {STARS.map(([x, y, s], i) => (
            <circle key={i} cx={x} cy={y} r={s} style={{ animationDelay: `${-i * 0.4}s` } as CSSProperties} />
          ))}
        </g>
        <g className="el-phases">
          {PHASES.map((p, i) => (
            <g key={i}>
              <circle cx={f2(p.x)} cy={f2(p.y)} r="4" className="el-ph-sun" />
              <circle cx={f2(p.x - p.off)} cy={f2(p.y + p.off * 0.12)} r="4.1" className="el-ph-moon" />
            </g>
          ))}
        </g>
        <g className="el-corona">
          <circle cx={SX} cy={SY} r={SR * 2.6} fill="url(#el-glow)" />
          <path d={OUTER} className="el-outer" />
          <path d={CORONA} />
        </g>
        <circle cx={SX} cy={SY} r={SR} className="el-sun" />
        <g className="el-moon">
          <circle cx={SX} cy={SY} r={SR + 0.2} />
          <path d={PROM} className="el-prom" />
          <circle cx={SX} cy={SY} r={SR + 0.5} className="el-chromo" />
        </g>
        <circle cx={SX - SR * 0.72} cy={SY - SR * 0.68} r="2.2" className="el-diamond" />
      </Layer>

      {/* Le nom, dans le ciel */}
      <div className="el-title">
        <div className="el-date">éclipse totale · 2 août 2027</div>
        <div className="el-name" style={{ fontSize: fit(card.name, 1.9, 10, 1) }}>
          {card.name}
        </div>
      </div>
      <div className="el-sub fr-line">
        {card.anime || "—"} · jour {day} · {rankTxt(card.rank)}
      </div>
    </div>
  );
}
