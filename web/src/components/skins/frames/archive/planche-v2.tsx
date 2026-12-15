import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Stops, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./planche-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Grimoire » (id polaroid), version du 2026-12-13.
// Remplace les Sorts (sorts.tsx, 1/3 : « on voit rien et ca fait cheap »).
// Part de la meilleure (4/3, couverture de cuir), et de ce qu'en disait
// Urrikki : aller au bout du style (livre OU grimoire, pas un melange), pas
// de sangle sur l'image, une vraie ecriture de livre au lieu d'un rectangle.
// La phrase : le perso est la planche gravee d'un grimoire, qu'on decouvre
// en soulevant le papier de soie qui la protege.
// Construction A : une vraie page de livre ancien. Titre courant et folio
// (le jour) en haut ; la planche a fond perdu sur les cotes, imprimee sur
// le velin (grain et rousseurs) ; un cercle magique trace a l'encre
// ferro-gallique dans le coin ; le signet de soie rouge ; la legende de la
// planche en caracteres anciens (numero = rang, le nom, l'anime).
// Animation : a l'apparition le papier de soie se souleve et se replie en
// haut de la planche. Ensuite le cercle magique s'eveille par moments. A la
// souris, la lueur de la bougie suit la main.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
const svgDoc = (body: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 307' preserveAspectRatio='none' width='660' height='921'>${body}</svg>`;

/** Velin : teinte, grain, rousseurs */
const VELLUM = (() => {
  const r = rng(23);
  const fox = Array.from({ length: 26 }, () => `<circle cx='${f2(r() * 220)}' cy='${f2(r() * 307)}' r='${f2(0.8 + r() * 3.2)}' opacity='${f2(0.08 + r() * 0.2)}'/>`).join("");
  return dataSvg(
    svgDoc(
      `<defs><radialGradient id='v' cx='0.5' cy='0.45' r='0.75'><stop offset='0' stop-color='#f3e7cb'/><stop offset='0.7' stop-color='#e8d6ae'/><stop offset='1' stop-color='#d2b884'/></radialGradient><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='3' seed='5'/><feColorMatrix values='0 0 0 0 0.42 0 0 0 0 0.3 0 0 0 0 0.16 0 0 0 0.55 -0.2'/></filter><filter id='b'><feGaussianBlur stdDeviation='0.9'/></filter></defs><rect width='220' height='307' fill='url(#v)'/><rect width='220' height='307' filter='url(#g)' opacity='0.5'/><g fill='#8a5a24' filter='url(#b)'>${fox}</g>`,
    ),
  );
})();
/** Fibres du papier de soie */
const TISSUE = (() => {
  const r = rng(5);
  let s = "";
  for (let i = 0; i < 40; i++) {
    const [x, y] = [r() * 220, r() * 307];
    s += `<path d='M${f2(x)} ${f2(y)} q${f2((r() - 0.5) * 12)} ${f2((r() - 0.5) * 6)} ${f2((r() - 0.5) * 16)} ${f2((r() - 0.5) * 8)}'/>`;
  }
  return dataSvg(svgDoc(`<g fill='none' stroke='#b9a88a' stroke-width='0.3' opacity='0.6'>${s}</g>`));
})();

/** Cercle magique : deux cercles, heptagramme, petits signes entre les cercles */
const SIGIL = (() => {
  const [cx, cy, R] = [34, 224, 23];
  const pt = (k: number, r: number) => [cx + r * Math.cos((k / 7) * Math.PI * 2 - Math.PI / 2), cy + r * Math.sin((k / 7) * Math.PI * 2 - Math.PI / 2)];
  let star = "";
  for (let i = 0; i <= 7; i++) {
    const [x, y] = pt((i * 3) % 7, R * 0.72);
    star += `${i ? "L" : "M"}${f2(x)} ${f2(y)}`;
  }
  let marks = "";
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    const [x, y] = [cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86];
    marks += `M${f2(x - 1)} ${f2(y - 1)} l2 2 M${f2(x + 1)} ${f2(y - 1)} l-2 2 `;
  }
  return {
    rings: `M${cx - R} ${cy} a${R} ${R} 0 1 0 ${2 * R} 0 a${R} ${R} 0 1 0 ${-2 * R} 0 M${cx - R * 0.74} ${cy} a${R * 0.74} ${R * 0.74} 0 1 0 ${R * 1.48} 0 a${R * 0.74} ${R * 0.74} 0 1 0 ${-R * 1.48} 0`,
    star,
    marks,
  };
})();

/** Fleuron du titre courant */
const FLEURON = "M104 15 C107 11 109 11 110 13.5 C111 11 113 11 116 15 C113 14 111 14.5 110 17 C109 14.5 107 14 104 15 Z M98 15 H102 M118 15 H122";

export function PlancheDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-pq{--pq-vellum:${VELLUM};--pq-tissue:${TISSUE}}`}</style>
      <linearGradient id="pq-silk" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#5e0c12"], [0.35, "#b3242c"], [0.55, "#d9484e"], [0.75, "#9e1b22"], [1, "#4a080d"]]} />
      </linearGradient>
    </>
  );
}

export function Planche({ card, day }: P) {
  return (
    <div className="sk sk-pq">
      {/* La planche, imprimee sur le velin */}
      <Win x={0} y={30} w={220} h={220} className="pq-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pq-print" />
      <i className="pq-candle" />
      <svg className="pq-art" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        {/* Cuvette de la planche et filets du titre courant */}
        <path d="M-2 29.6 H222 M-2 250.4 H222" stroke="#5a3a1c" strokeWidth="0.9" />
        <path d="M-2 27.4 H222 M-2 252.6 H222" stroke="#fff6e0" strokeWidth="0.6" opacity="0.7" />
        <path d="M8 21.5 H212" stroke="#3b2412" strokeWidth="0.5" />
        <path d={FLEURON} fill="#3b2412" stroke="#3b2412" strokeWidth="0.4" />
        {/* Cercle magique a l'encre */}
        <g className="pq-sigil">
          <path d={SIGIL.rings} />
          <path d={SIGIL.star} />
          <path d={SIGIL.marks} />
        </g>
        <g className="pq-sigil pq-wake">
          <path d={SIGIL.rings} />
          <path d={SIGIL.star} />
        </g>
        {/* Signet de soie */}
        <g className="pq-ribbon">
          <path d="M185 -2 H192.4 V256 L188.7 251.4 L185 256 Z" fill="url(#pq-silk)" />
          <path d="M187 -2 V252 M190.4 -2 V252" stroke="#ff9a8a" strokeWidth="0.25" opacity="0.45" />
        </g>
      </svg>

      {/* Le papier de soie : se souleve, puis reste replie en haut */}
      <i className="pq-tissue" />
      <i className="pq-fold" />

      <div className="pq-head">
        <span>Livre des sorts</span>
        <span>fol. {day}</span>
      </div>
      <div className="pq-legend">
        <div className="pq-plate">Planche {rankTxt(card.rank).replace("#", "")}.</div>
        <div className="pq-name fr-line" style={{ fontSize: fit(card.name, 2, 12, 1.1) }}>
          {card.name}
        </div>
        <div className="pq-anime fr-line">d'après {card.anime || "—"}</div>
      </div>
    </div>
  );
}
