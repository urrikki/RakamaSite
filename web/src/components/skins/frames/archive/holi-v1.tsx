import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./holi-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fete des couleurs » (id kintsugi), version du 2026-12-11.
// Remplace la Joaillerie (archivee dans frames/archive/).
// Le perso pris dans une bataille de poudres colorees, facon Holi : des
// nuages de poudre (rose, jaune, vert, bleu) se sont deposes sur les bords
// de l'image, loin du visage ; le nom est ecrit au pinceau dans le nuage
// rose du bas, le rang dans le nuage jaune du haut. Les nuages sont des
// images SVG rendues une fois (forme deformee par du bruit, grain de
// poudre), posees en fond : les animer ne coute qu'un deplacement.
// Animation : a l'apparition, les nuages eclatent des coins ; ensuite, de
// nouvelles poignees de poudre explosent tour a tour depuis les bords, et
// des grains flottent. Les nuages suivent un peu la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Un nuage de poudre : disques flous deformes par du bruit, puis grain */
function puff(color: string, light: string, seed: number): string {
  const blobs = [
    [100, 104, 62],
    [70, 120, 40],
    [132, 118, 42],
    [96, 76, 38],
    [124, 84, 30],
  ];
  const disc = blobs.map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='url(#g)'/>`).join("");
  const hi = blobs
    .slice(0, 4)
    .map(([x, y, r]) => `<circle cx='${x - r * 0.22}' cy='${y - r * 0.28}' r='${r * 0.55}' fill='url(#h)'/>`)
    .join("");
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' width='200' height='200'>` +
      `<radialGradient id='g'><stop offset='0' stop-color='${color}'/><stop offset='0.5' stop-color='${color}'/><stop offset='0.78' stop-color='${color}' stop-opacity='0.55'/><stop offset='1' stop-color='${color}' stop-opacity='0'/></radialGradient>` +
      `<radialGradient id='h'><stop offset='0' stop-color='${light}' stop-opacity='0.75'/><stop offset='1' stop-color='${light}' stop-opacity='0'/></radialGradient>` +
      `<filter id='f' x='-10%' y='-10%' width='120%' height='120%'>` +
      `<feTurbulence type='fractalNoise' baseFrequency='0.03' numOctaves='3' seed='${seed}' result='t'/>` +
      `<feDisplacementMap in='SourceGraphic' in2='t' scale='46' xChannelSelector='R' yChannelSelector='G' result='d'/>` +
      `<feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='1' seed='${seed + 7}' result='n'/>` +
      `<feColorMatrix in='n' type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.6 -0.9' result='na'/>` +
      `<feComposite in='d' in2='na' operator='arithmetic' k1='0.4' k2='0.72' result='grain'/>` +
      `</filter>` +
      `<g filter='url(#f)'>${disc}${hi}</g></svg>`,
  );
}

/** Grains de poudre qui flottent */
const DUST = (() => {
  const cols = ["#ff2d87", "#ffd400", "#19c37d", "#2f6bff", "#ff7a00", "#a83dff"];
  let dots = "";
  let s = 17;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) {
    dots += `<circle cx='${(r() * 120).toFixed(1)}' cy='${(r() * 120).toFixed(1)}' r='${(0.5 + r() * 1.3).toFixed(2)}' fill='${cols[i % cols.length]}' opacity='${(0.55 + r() * 0.45).toFixed(2)}'/>`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>${dots}</svg>`);
})();

const PUFFS = {
  "--ho-pink": puff("#ff2d87", "#ffb3d4", 3),
  "--ho-yellow": puff("#ffd000", "#fff4a8", 11),
  "--ho-green": puff("#14c27a", "#a8f5cf", 23),
  "--ho-blue": puff("#2f6bff", "#b5ccff", 31),
  "--ho-orange": puff("#ff7a00", "#ffd0a0", 41),
  "--ho-violet": puff("#a83dff", "#e2c2ff", 53),
  "--ho-dust": DUST,
} as CSSProperties;

export function HoliDefs(): ReactElement {
  return <></>;
}

export function Holi({ card }: P) {
  return (
    <div className="sk sk-ho" style={PUFFS}>
      <Win x={0} y={0} w={220} h={307} className="ho-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Poudre deposee sur les bords, loin du visage */}
      <i className="ho-puff ho-p-green" />
      <i className="ho-puff ho-p-blue" />
      <i className="ho-puff ho-p-yellow" />
      <i className="ho-puff ho-p-pink" />
      <i className="ho-puff ho-p-pink2" />
      {/* Poignees lancees en boucle */}
      <i className="ho-burst ho-b1" />
      <i className="ho-burst ho-b2" />
      <i className="ho-burst ho-b3" />
      <i className="ho-dust" />
      <div className="ho-rank">{rankTxt(card.rank)}</div>
      <div className="ho-title">
        <div className="ho-name fr-line" style={{ fontSize: fit(card.name, 2.5, 11, 1.3) }}>
          {card.name}
        </div>
        <div className="ho-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
