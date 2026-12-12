import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./ambre-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ambre » (id azulejo), version du 2026-12-12.
// Remplace l'Aurore boreale (archivee dans frames/archive/).
// Le perso est pris dans l'ambre depuis quarante millions d'annees : un
// filtre passe l'image dans les couleurs de la resine (brun brule, miel,
// or clair) en gardant un peu des siennes, et la deforme a peine, comme a
// travers une pierre polie. Dans l'epaisseur : des bulles d'air, des
// paillettes (les petites fractures en disque des ambres baltes), et un
// moustique fossile, annote comme une planche de museum, qui porte le
// rang. Le nom est grave dans la pierre.
// Animation : a l'apparition la resine coule sur l'image et la fige ;
// ensuite une lampe passe derriere la pierre, elle s'illumine et les
// paillettes s'allument sur son passage. Au survol, la lampe, c'est la
// souris, et les bulles glissent plus que l'image : on voit l'epaisseur.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Coulee de resine : bord bas en gouttes de longueurs inegales (2 cartes de haut) */
const POUR = (() => {
  const r = rng(40);
  let d = "M-5 -5 H225 V400";
  for (let x = 225; x > -5; ) {
    const w = 14 + r() * 22;
    const drop = 40 + r() * 130;
    d += ` C${x - w * 0.1} ${400 + drop} ${x - w * 0.75} ${400 + drop} ${x - w * 0.8} 400 Q${x - w * 0.9} 388 ${x - w} 400`;
    x -= w;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 614' preserveAspectRatio='none' width='440' height='1228'><path d='${d} Z'/></svg>`);
})();

/** Paillettes : disque de fracture, bord vif et fines stries qui rayonnent */
const SPANGLE = (() => {
  const r = rng(9);
  const rays = Array.from({ length: 46 }, () => {
    const a = r() * Math.PI * 2;
    const r0 = 12 + r() * 22;
    const r1 = r0 + 8 + r() * (44 - r0);
    return `<path d='M${(50 + Math.cos(a) * r0).toFixed(1)} ${(50 + Math.sin(a) * r0).toFixed(1)}L${(50 + Math.cos(a) * r1).toFixed(1)} ${(50 + Math.sin(a) * r1).toFixed(1)}' stroke-opacity='${(0.25 + r() * 0.6).toFixed(2)}'/>`;
  }).join("");
  return dataSvg(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='200' height='200'><defs><radialGradient id='g'><stop offset='0' stop-color='#ffd35a' stop-opacity='0.7'/><stop offset='0.55' stop-color='#ff9a1a' stop-opacity='0.3'/><stop offset='0.9' stop-color='#ffb938' stop-opacity='0.8'/><stop offset='1' stop-color='#fff6c8' stop-opacity='0'/></radialGradient></defs><circle cx='50' cy='50' r='48' fill='url(#g)'/><g stroke='#ffd257' stroke-width='1'>${rays}</g><path d='M16 22 A44 44 0 0 1 66 8' fill='none' stroke='#fffbe0' stroke-width='2.2' stroke-linecap='round'/></svg>`,
  );
})();
/** x, y (%), taille (em), aplatissement, angle, retard (s) */
const SPANGLES = [
  [7, 70, 5.4, 0.42, -24, 0.4],
  [93, 57, 4.4, 0.5, 38, 1.5],
  [8, 12, 3.6, 0.46, 28, 0.2],
  [74, 93, 3.2, 0.4, -12, 1.2],
];

/** Bulles : jamais sur le visage (x 18-82 %, au-dessus du nom) */
const BUBBLES = (() => {
  const r = rng(77);
  const out: { x: number; y: number; s: number }[] = [];
  while (out.length < 17) {
    const x = 3 + r() * 94;
    const y = 3 + r() * 92;
    if ((x > 18 && x < 82 && y > 6) || (y > 78 && x > 8 && x < 92) || (x > 70 && y < 26)) continue;
    out.push({ x, y, s: 0.22 + r() * r() * 1.05 });
  }
  return out;
})();

export function AmbreDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-ab{--ab-pour:${POUR};--ab-spangle:${SPANGLE}}`}</style>
      <filter id="ab-resin" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        {/* Refraction d'une pierre polie : grandes ondulations lentes */}
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.009" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
        {/* Rampe de la resine sur la luminance */}
        <feColorMatrix in="d" type="matrix" values="0.34 0.54 0.12 0 0.03  0.34 0.54 0.12 0 0.03  0.34 0.54 0.12 0 0.03  0 0 0 1 0" result="l" />
        <feComponentTransfer in="l" result="r">
          <feFuncR type="table" tableValues="0.16 0.56 0.88 0.97 1 1" />
          <feFuncG type="table" tableValues="0.04 0.18 0.41 0.6 0.75 0.87" />
          <feFuncB type="table" tableValues="0.01 0.02 0.04 0.09 0.22 0.46" />
        </feComponentTransfer>
        <feComposite in="r" in2="d" operator="arithmetic" k2="0.82" k3="0.2" k4="-0.01" />
      </filter>
      <radialGradient id="ab-wing" cx="0.2" cy="0.5" r="0.9">
        <stop offset="0" stopColor="#ffdf8a" stopOpacity="0.75" />
        <stop offset="1" stopColor="#7a3000" stopOpacity="0.35" />
      </radialGradient>
      <symbol id="ab-bug" viewBox="-30 -30 60 60" overflow="visible">
        <g fill="none" stroke="#1d0800" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.9">
          <path d="M-3 -3 L-12 -13 L-23 -9 L-27 -14" />
          <path d="M-1 -2 L-9 5 L-20 4 L-25 11" />
          <path d="M1 0 L-5 12 L-15 17 L-17 25" />
          <path d="M3 -4 L9 -16 L21 -17 L26 -23" />
          <path d="M4 -1 L14 -6 L23 1 L29 0" />
          <path d="M3 2 L11 9 L17 19 L25 22" />
        </g>
        <path d="M1 -3 C-9 2 -19 14 -17 21 C-10 22 0 10 3 0 Z" fill="url(#ab-wing)" stroke="#3a1400" strokeWidth="0.45" />
        <path d="M3 -2 C6 8 6 21 1 26 C-5 22 -3 8 0 -1 Z" fill="url(#ab-wing)" stroke="#3a1400" strokeWidth="0.45" />
        <path d="M0 2 C-3 8 -4.4 15 -4 21 C-1 20 2 12 3 4 Z" fill="#2a0c00" />
        <path d="M-2.4 8 l3.6 1.4 M-3.2 12 l3.4 1.3 M-3.8 16 l2.8 1" stroke="#a8551a" strokeWidth="0.6" />
        <ellipse cx="2" cy="-1.6" rx="3.6" ry="4.4" fill="#200900" />
        <circle cx="4.4" cy="-7" r="2.3" fill="#2a0c00" />
        <path d="M5 -9 L9 -20 M4 -9 L3 -15 M6 -8.4 L11 -13" stroke="#1d0800" strokeWidth="0.7" strokeLinecap="round" />
        <circle cx="3.6" cy="-7.8" r="0.7" fill="#e39b3a" />
      </symbol>
    </>
  );
}

export function Ambre({ card }: P) {
  return (
    <div className="sk sk-ab">
      {/* L'image telle quelle, avant la resine (visible seulement a l'apparition) */}
      <Win x={0} y={0} w={220} h={307} className="ab-raw">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="ab-stone">
        <Win x={0} y={0} w={220} h={307} className="ab-photo">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="ab-depth" />
        <i className="ab-lamp" />
        <i className="ab-torch" />
        <div className="ab-inside">
          {SPANGLES.map(([x, y, s, k, a, w], i) => (
            <i key={i} className="ab-spangle" style={{ left: `${x}%`, top: `${y}%`, width: `${s}em`, height: `${s}em`, rotate: `${a}deg`, scale: `1 ${k}`, animationDelay: `${3 + w}s` }} />
          ))}
          {BUBBLES.map((b, i) => (
            <i key={i} className="ab-bubble" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.s}em`, height: `${b.s}em` }} />
          ))}
          <i className="ab-pool" />
          <svg className="ab-bug" viewBox="-30 -30 60 60" aria-hidden>
            <use href="#ab-bug" x="-30" y="-30" width="60" height="60" />
          </svg>
        </div>
        <i className="ab-foot" />
        <i className="ab-polish" />
        <div className="ab-tag">{rankTxt(card.rank)}</div>
        <div className="ab-text">
          <div className="ab-name fr-line" style={{ fontSize: fit(card.name, 2.15, 13, 1.15) }}>
            {card.name}
          </div>
          <div className="ab-anime fr-line">{card.anime || "—"}</div>
        </div>
      </div>
    </div>
  );
}
