import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./daguerreotype-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Daguerreotype » (id passeport), version du 2026-12-11.
// Remplace la Station spatiale (archivee dans frames/archive/).
// Le perso sur une plaque d'argent de 1840 : image monochrome au ton
// d'argent froid, halo de ternissure irise sur les bords (bleu, magenta,
// or, puis brun), quelques piqures d'oxydation. Comme une vraie plaque,
// c'est un miroir : la ou la lumiere de la souris se reflete, l'image
// bascule en negatif. Nom grave en romain ancien en bas, anime en petites
// capitales, rang en numero de plaque.
// Animation : a l'apparition, l'image se developpe sur la plaque nue
// (vapeurs de mercure) ; ensuite un reflet passe en biais de temps en temps.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Piqures d'oxydation et rayures fines, rendues une fois */
const SPOTS = (() => {
  const r = rng(43);
  let s = "";
  for (let i = 0; i < 26; i++) {
    s += `<circle cx='${(r() * 220).toFixed(1)}' cy='${(r() * 307).toFixed(1)}' r='${(0.4 + r() * 1.6).toFixed(2)}' fill='#2a1c10' opacity='${(0.25 + r() * 0.5).toFixed(2)}'/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = r() * 220;
    const y = r() * 307;
    s += `<path d='M${x.toFixed(1)} ${y.toFixed(1)} q${(r() * 30 - 15).toFixed(1)} ${(r() * 8).toFixed(1)} ${(r() * 50 - 25).toFixed(1)} ${(r() * 14 - 7).toFixed(1)}' stroke='#fff' stroke-width='0.3' fill='none' opacity='0.35'/>`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='307' viewBox='0 0 220 307'>${s}</svg>`);
})();

export function DaguerreotypeDefs(): ReactElement {
  return <></>;
}

export function Daguerreotype({ card }: P) {
  const no = rankTxt(card.rank).replace("#", "N° ");
  return (
    <div className="sk sk-dg" style={{ "--dg-spots": SPOTS } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="dg-plate">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Le negatif, qui apparait la ou la lumiere se reflete */}
      <Win x={0} y={0} w={220} h={307} className="dg-neg">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="dg-tarnish" />
      <i className="dg-edge" />
      <i className="dg-spots" />
      <i className="dg-sheen" />
      <div className="dg-no">{no}</div>
      <div className="dg-title">
        <div className="dg-name fr-line" style={{ fontSize: fit(card.name, 1.7, 13, 1) }}>
          {card.name}
        </div>
        <div className="dg-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
