import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./mirage-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Mirage » (id cahier), version du 2026-12-11.
// Remplace l'Egypte (archivee dans frames/archive/).
// Le perso en plein desert, a midi : image chauffee et blanchie par le
// soleil, brume de chaleur. Le bas de la carte est un mirage : sous une
// ligne d'horizon brulante, l'image se reflete a l'envers, ondulee par un
// filtre de chaleur et bleuie par le ciel, comme une fausse etendue d'eau.
// Le soleil blanc en haut a droite ; le sable file en rafales au ras du
// sol. Le nom est pose sur le mirage, en capitales romaines, l'anime
// dessous ; le rang en haut a gauche.
// Animation : a l'apparition, le mirage se forme (le reflet apparait en
// tremblant) ; ensuite le reflet ondule, des rafales de sable passent, le
// halo du soleil palpite et suit un peu la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Grains et trainees de sable, rendus une fois */
const SAND = (() => {
  const r = rng(61);
  let s = "";
  for (let i = 0; i < 70; i++) {
    const x = r() * 240;
    const y = r() * 120;
    const len = 2 + r() * 14;
    const o = (0.25 + r() * 0.55).toFixed(2);
    s += `<path d='M${x.toFixed(1)} ${y.toFixed(1)} h${len.toFixed(1)}' stroke='${i % 3 ? "#c08440" : "#f6e2b4"}' stroke-width='${(0.5 + r() * 0.9).toFixed(2)}' stroke-linecap='round' opacity='${o}'/>`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='120'>${s}</svg>`);
})();

export function MirageDefs(): ReactElement {
  return (
    <>
      {/* Ondulation de chaleur : bruit etire a l'horizontale qui deplace l'image */}
      <filter id="mr-heat" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.16" numOctaves="2" seed="8" />
        <feDisplacementMap in="SourceGraphic" scale="14" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </>
  );
}

export function Mirage({ card }: P) {
  return (
    <div className="sk sk-mr" style={{ "--mr-sand": SAND } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="mr-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="mr-heat" />
      {/* Le mirage : l'image a l'envers sous l'horizon */}
      <div className="mr-mirror">
        <div className="mr-flip">
          <Win x={0} y={0} w={220} h={307} className="mr-refl">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
        </div>
        <i className="mr-sky" />
      </div>
      <i className="mr-horizon" />
      <i className="mr-sun" />
      <i className="mr-sand mr-sand1" />
      <i className="mr-sand mr-sand2" />
      <div className="mr-rank">{rankTxt(card.rank)}</div>
      <div className="mr-title">
        <div className="mr-name fr-line" style={{ fontSize: fit(card.name, 1.45, 13, 0.95) }}>
          {card.name}
        </div>
        <div className="mr-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
