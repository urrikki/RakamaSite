import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./lucioles-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Lucioles » (id riso), version du 2026-12-11.
// Remplace Byzance (archivee dans frames/archive/).
// Un soir d'ete a l'heure bleue : l'image passe aux couleurs du
// crepuscule (ciel violet en haut, vert sombre en bas), des herbes hautes
// se decoupent en ombre dans le bas, et des lucioles flottent autour du
// perso, loin du visage. Quelques-unes, floues, passent tout pres
// (bokeh). Le nom en mincho, eclaire comme par les lucioles, dans les
// herbes ; l'anime et le rang dessous.
// Animation : a l'apparition les lucioles s'allument une a une ; chacune
// derive et clignote a son rythme, et toutes les 10 s elles s'allument
// ensemble, comme les essaims qui se synchronisent. Les herbes ondulent,
// les lucioles suivent un peu la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Herbes hautes en ombre chinoise, rendues une fois */
function grass(seed: number, n: number, hMin: number, hMax: number, color: string, blur: number) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = r() * 230 - 5;
    const h = hMin + r() * (hMax - hMin);
    const lean = (r() - 0.5) * 26;
    const w = 0.9 + r() * 1.4;
    const tipX = x + lean;
    const tipY = 100 - h;
    const cx = x + lean * 0.2;
    const cy = 100 - h * 0.55;
    s += `<path d='M${(x - w).toFixed(1)} 100 Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q${(cx + w * 0.6).toFixed(1)} ${cy.toFixed(1)} ${(x + w).toFixed(1)} 100 Z'/>`;
  }
  const f = blur ? `<filter id='b'><feGaussianBlur stdDeviation='${blur}'/></filter>` : "";
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 100' preserveAspectRatio='none' width='220' height='100'>${f}<g fill='${color}'${blur ? " filter='url(#b)'" : ""}>${s}</g></svg>`,
  );
}
const GRASS_BACK = grass(5, 90, 22, 55, "#1f3a2c", 0.8);
const GRASS_FRONT = grass(13, 70, 14, 42, "#08120c", 0);

/** Lucioles : position (%), derive (em), periodes, taille ; jamais sur le visage */
function swarm(seed: number) {
  const r = rng(seed);
  return Array.from({ length: 16 }, (_, i) => {
    let x = 4 + r() * 92;
    const y = 6 + r() * 78;
    if (x > 16 && x < 84 && y < 60) x = x < 50 ? 3 + r() * 12 : 85 + r() * 12;
    return {
      x,
      y,
      dx: (r() - 0.5) * 3,
      dy: (r() - 0.5) * 2.4,
      dur: 5 + r() * 6,
      bl: 2.2 + r() * 2.6,
      dl: -r() * 6,
      on: 0.4 + i * 0.12,
      s: 0.9 + r() * 0.9,
    };
  });
}
/** Lucioles floues au premier plan */
const BOKEH = [
  { x: 8, y: 66, s: 3.2, dur: 9 },
  { x: 88, y: 30, s: 2.4, dur: 11 },
  { x: 72, y: 74, s: 2.8, dur: 10 },
];

export function LuciolesDefs(): ReactElement {
  return <></>;
}

export function Lucioles({ card, seed }: P) {
  return (
    <div className="sk sk-lc" style={{ "--lc-back": GRASS_BACK, "--lc-front": GRASS_FRONT } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="lc-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="lc-dusk" />
      <i className="lc-grass lc-back" />
      <div className="lc-swarm">
        {swarm(seed).map((f, i) => (
          <i
            key={i}
            className="lc-ff"
            style={
              {
                left: `${f.x}%`,
                top: `${f.y}%`,
                "--dx": `${f.dx}em`,
                "--dy": `${f.dy}em`,
                "--s": `${f.s}em`,
                animationDuration: `${f.dur}s, 1s`,
                animationDelay: `${f.dl}s, ${f.on}s`,
              } as CSSProperties
            }
          >
            <i style={{ animationDuration: `${f.bl}s`, animationDelay: `${f.dl}s` } as CSSProperties} />
          </i>
        ))}
      </div>
      <i className="lc-grass lc-front" />
      {BOKEH.map((b, i) => (
        <i key={i} className="lc-bokeh" style={{ left: `${b.x}%`, top: `${b.y}%`, "--s": `${b.s}em`, animationDuration: `${b.dur}s` } as CSSProperties} />
      ))}
      <div className="lc-title">
        <div className="lc-name fr-line" style={{ fontSize: fit(card.name, 2, 11, 1.1) }}>
          {card.name}
        </div>
        <div className="lc-line">
          <span className="lc-anime fr-line">{card.anime || "—"}</span>
          <span className="lc-rank">{rankTxt(card.rank)}</span>
        </div>
      </div>
    </div>
  );
}
