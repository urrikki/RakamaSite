import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./grandbleu-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Grand bleu » (id hublot), version du 2026-12-11.
// Remplace Nacre et corail (archivee dans frames/archive/).
// Le perso sous l'eau, en pleine mer : l'image prend la couleur de l'eau
// (turquoise pres de la surface, bleu nuit vers le fond), la lumiere tombe
// en rais depuis la surface, et des caustiques (le reseau de lumiere que
// les vagues dessinent) dansent dessus. Des bulles montent sur les bords,
// la neige marine flotte. En haut a gauche, la profondeur (le rang) comme
// sur un ordinateur de plongee ; en bas, dans le bleu profond, le nom en
// capitales espacees et l'anime.
// Animation : a l'apparition, l'image plonge (la couleur de l'eau descend
// depuis la surface et un nuage de bulles remonte) ; ensuite caustiques,
// rais et bulles en boucle. Les caustiques suivent un peu la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Caustiques : les cretes d'un bruit raccordable, en lignes de lumiere */
function caustics(seed: number, freq: number): string {
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>` +
      `<filter id='c' x='0' y='0' width='100%' height='100%'>` +
      `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/>` +
      `<feColorMatrix type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0'/>` +
      `<feComponentTransfer><feFuncA type='table' tableValues='0 0 0 0 0 0 0 0 0.5 1 0.5 0 0 0 0 0 0 0 0'/></feComponentTransfer>` +
      `<feGaussianBlur stdDeviation='0.5'/>` +
      `</filter><rect width='200' height='200' fill='#fff' filter='url(#c)'/></svg>`,
  );
}

/** Neige marine : poussieres claires */
const SNOW = (() => {
  const r = rng(91);
  let dots = "";
  for (let i = 0; i < 30; i++) {
    dots += `<circle cx='${(r() * 140).toFixed(1)}' cy='${(r() * 140).toFixed(1)}' r='${(0.4 + r() * 0.9).toFixed(2)}' fill='#e6fbff' opacity='${(0.25 + r() * 0.5).toFixed(2)}'/>`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'>${dots}</svg>`);
})();

const VARS = {
  "--gb-c1": caustics(4, 0.018),
  "--gb-c2": caustics(9, 0.024),
  "--gb-snow": SNOW,
} as CSSProperties;

/** Bulles : colonnes sur les bords, loin du visage */
const BUBBLES = (() => {
  const r = rng(27);
  return Array.from({ length: 14 }, (_, i) => {
    const left = i % 2 ? 4 + r() * 16 : 80 + r() * 16;
    return {
      left,
      size: 0.35 + r() * 0.75,
      dur: 5 + r() * 4,
      delay: -r() * 9,
      sway: (r() - 0.5) * 1.6,
    };
  });
})();

export function GrandBleuDefs(): ReactElement {
  return <></>;
}

export function GrandBleu({ card }: P) {
  const depth = rankTxt(card.rank).replace("#", "−");
  return (
    <div className="sk sk-gb" style={VARS}>
      <Win x={0} y={0} w={220} h={307} className="gb-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="gb-water" />
      <div className="gb-rays">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <i className="gb-caustic gb-c1" />
      <i className="gb-caustic gb-c2" />
      <i className="gb-snow" />
      <div className="gb-bubbles">
        {BUBBLES.map((b, i) => (
          <i
            key={i}
            style={
              {
                left: `${b.left}%`,
                "--gb-s": `${b.size}em`,
                "--gb-sway": `${b.sway}em`,
                animationDuration: `${b.dur}s`,
                animationDelay: `${b.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="gb-splash">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ left: `${30 + i * 5}%`, animationDelay: `${(i % 4) * 0.08}s` } as CSSProperties} />
        ))}
      </div>
      <div className="gb-depth">
        <small>PROF.</small>
        <b>
          {depth}
          <span> m</span>
        </b>
      </div>
      <div className="gb-title">
        <div className="gb-name fr-line" style={{ fontSize: fit(card.name, 1.55, 12, 0.95) }}>
          {card.name}
        </div>
        <div className="gb-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
