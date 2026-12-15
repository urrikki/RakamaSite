import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./pleinair-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Cinema en plein air » (id radio), version 1 du 2026-12-15.
// Remplace Figurine (Urrikki : « a aucun moment je ressens que c'est une
// figurine, c'est un PNG de personnage »). Ici l'image est a sa place : c'est
// le film qu'on projette.
// Planche de tendance (seance de cinema en plein air, un soir d'ete) : grand
// ecran blanc tendu entre deux mats, nuit d'ete et etoiles, guirlande
// d'ampoules de guinguette, faisceau du projecteur ou danse la poussiere,
// grain et rayures de la pellicule, image qui vacille, sous-titres, public en
// ombres chinoises, ticket d'entree.
// Construction :
//   - la nuit : ciel bleu profond, etoiles, guirlande d'ampoules en haut ;
//   - l'ecran, grand, entre ses deux mats : le perso est le film projete,
//     avec le grain, la lumiere qui vacille et les rayures ;
//   - le nom en sous-titre, en bas de l'ecran ;
//   - le public en ombres chinoises au premier plan, le faisceau du projecteur
//     qui passe au-dessus des tetes ;
//   - en bas : « ce soir » et l'anime, le ticket d'entree (le rang).
// Animations :
//   - entree : le projecteur s'allume, l'ecran blanc passe a l'image ;
//   - boucle : l'image vacille, des rayures passent, la poussiere danse dans
//     le faisceau, les ampoules et les etoiles scintillent, une tete bouge ;
//   - survol : le faisceau s'intensifie.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** L'ecran, dans le repere 220 x 307 */
const SCR = { x: 12, y: 30, w: 196, h: 198 };

const f1 = (n: number) => n.toFixed(1);

/** Guirlande : deux chainettes, ampoules le long */
const GARLAND = (() => {
  const paths: string[] = [];
  const bulbs: [number, number][] = [];
  for (const [x0, y0, x1, y1] of [
    [-6, 8, 112, 14],
    [112, 14, 226, 8],
  ]) {
    const cx = (x0 + x1) / 2;
    const cy = Math.max(y0, y1) + 12;
    paths.push(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`);
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      const m = 1 - t;
      bulbs.push([m * m * x0 + 2 * m * t * cx + t * t * x1, m * m * y0 + 2 * m * t * cy + t * t * y1]);
    }
  }
  return { paths, bulbs };
})();

/** Etoiles : x, y, rayon */
const STARS = (() => {
  const r = rng(808);
  return Array.from({ length: 16 }, () => [r() * 220, 2 + r() * 26, 0.4 + r() * 0.6] as [number, number, number]);
})();

/** Public en ombres chinoises : tetes et epaules (x, y du haut de la tete, taille) */
const CROWD: [number, number, number][] = [
  [10, 252, 1.15], [40, 262, 1], [70, 248, 1.2], [100, 266, 0.95], [128, 254, 1.1], [158, 262, 1], [186, 250, 1.2], [214, 260, 1.05],
  [24, 276, 1.3], [88, 280, 1.25], [146, 278, 1.3], [204, 282, 1.2],
];
/** Une silhouette : tete ronde et epaules, base au bas de la carte */
const person = (x: number, y: number, s: number) =>
  `M${f1(x - 26 * s)} 320 C${f1(x - 26 * s)} ${f1(y + 30 * s)} ${f1(x - 18 * s)} ${f1(y + 22 * s)} ${f1(x - 8 * s)} ${f1(y + 20 * s)} ` +
  `C${f1(x - 12 * s)} ${f1(y + 14 * s)} ${f1(x - 11 * s)} ${f1(y)} ${f1(x)} ${f1(y)} C${f1(x + 11 * s)} ${f1(y)} ${f1(x + 12 * s)} ${f1(y + 14 * s)} ${f1(x + 8 * s)} ${f1(y + 20 * s)} ` +
  `C${f1(x + 18 * s)} ${f1(y + 22 * s)} ${f1(x + 26 * s)} ${f1(y + 30 * s)} ${f1(x + 26 * s)} 320 Z`;

/** Poussiere dans le faisceau */
const DUST = (() => {
  const r = rng(99);
  return Array.from({ length: 12 }, (_, i) => ({ x: 70 + r() * 80, y: 200 + r() * 70, s: 0.4 + r() * 0.6, i }));
})();

export function PleinAirDefs(): ReactElement {
  return (
    <>
      <linearGradient id="oc-beam" gradientUnits="userSpaceOnUse" x1="110" y1="312" x2="110" y2="180">
        <Stops s={[[0, "rgba(255,250,225,0.75)"], [0.4, "rgba(240,236,255,0.25)"], [1, "rgba(240,236,255,0.02)"]]} />
      </linearGradient>
      <radialGradient id="oc-bulb" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "#fffbe0"], [0.3, "#ffd36a"], [0.6, "rgba(255,170,60,0.45)"], [1, "rgba(255,150,40,0)"]]} />
      </radialGradient>
    </>
  );
}

export function PleinAir({ card, day }: P) {
  return (
    <div className="sk sk-oc">
      {/* la nuit d'ete */}
      <Layer className="oc-sky">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className="oc-star" cx={f1(x)} cy={f1(y)} r={r.toFixed(2)} fill="#fff" style={{ "--i": i } as CSSProperties} />
        ))}
      </Layer>
      {/* mats de l'ecran */}
      <i className="oc-pole oc-pole-l" />
      <i className="oc-pole oc-pole-r" />
      {/* l'ecran et le film projete */}
      <div className="oc-screen">
        <Win x={SCR.x} y={SCR.y} w={SCR.w} h={SCR.h} className="oc-film">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="oc-grain" />
        <i className="oc-scratch" />
        <i className="oc-falloff" />
        <div className="oc-sub fr-line" style={{ fontSize: fit(card.name, 1.5, 16, 1) }}>
          {card.name}
        </div>
      </div>
      {/* guirlande de guinguette */}
      <Layer className="oc-garland">
        {GARLAND.paths.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#1a1410" strokeWidth="0.8" />
        ))}
        {GARLAND.bulbs.map(([x, y], i) => (
          <g key={i} transform={`translate(${f1(x)} ${f1(y)})`}>
            <path d="M0 0 V2" stroke="#1a1410" strokeWidth="0.8" />
            <circle className="oc-glow" cy="4.4" r="6" fill="url(#oc-bulb)" style={{ "--i": i } as CSSProperties} />
            <ellipse cy="4.4" rx="1.6" ry="2.1" fill="#fff1b8" />
          </g>
        ))}
      </Layer>
      {/* faisceau du projecteur au-dessus des tetes, poussiere */}
      <Layer className="oc-beam">
        <path d="M100 312 L120 312 L196 214 L24 214 Z" fill="url(#oc-beam)" />
        {DUST.map((d) => (
          <circle key={d.i} className="oc-dust" cx={f1(d.x)} cy={f1(d.y)} r={d.s.toFixed(2)} fill="#fffbe8" style={{ "--i": d.i } as CSSProperties} />
        ))}
      </Layer>
      {/* le public, en ombres chinoises */}
      <Layer className="oc-crowd">
        {CROWD.map(([x, y, s], i) => (
          <path key={i} className={i === 2 ? "oc-lean" : i === 9 ? "oc-lean oc-lean-2" : ""} d={person(x, y, s)} fill={i < 8 ? "#0d0f22" : "#05060f"} />
        ))}
      </Layer>
      <div className="oc-foot">
        <div className="oc-tonight fr-line">
          <small>Ce soir · séance {day}</small>
          {card.anime || "—"}
        </div>
        <div className="oc-ticket">
          <small>ENTRÉE</small>
          <b>{rankTxt(card.rank)}</b>
        </div>
      </div>
      <i className="oc-on" />
    </div>
  );
}
