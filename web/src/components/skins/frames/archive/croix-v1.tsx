import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./croix-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Point de croix » (id broderie), version du 2026-12-12.
// Remplace l'Azteque (archive dans frames/archive/).
// Le perso est brode au point de croix sur une toile aida, plein cadre. Un
// filtre ramene l'image a une seule couleur par case, dans une gamme courte
// comme un nuancier de fils ; un calque de brins y dessine les croix
// (creux sombres, premier brin dans l'ombre, second dessus, eclaire). Au pied, la broderie s'arrete sur la toile nue avec un bord pas
// fini, une frise de coeurs au point rouge, et le nom en lettres d'abecedaire
// ou chaque pixel de la police est une petite croix.
// Animation : a l'apparition l'ouvrage se brode rang par rang ; ensuite,
// toutes les 11 s, une aiguille et son fil rouge rebrodent la frise. La
// lumiere rasante sur les fils suit la souris.
// Taille de case : --c en px (7 sur une grande carte, 5 puis 3 sur les petites),
// la meme pour le filtre, les croix et la toile.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
const tile = (inner: string) => dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 7 7' width='7' height='7'>${inner}</svg>`);

/** Brins : creux sombres entre les bras, un brin dessous dans l'ombre, un dessus torsade et eclaire */
const STRAND = tile(
  "<path d='M0 0.9L2.5 3.5L0 6.1ZM7 0.9L4.5 3.5L7 6.1ZM0.9 0L3.5 2.5L6.1 0ZM0.9 7L3.5 4.5L6.1 7Z' fill='#1c0f04' opacity='0.4'/><g stroke-linecap='round' fill='none'><path d='M5.9 1.1L1.1 5.9' stroke='#000' stroke-width='2.2' opacity='0.2'/><path d='M6 0.7L4.3 2.4M2.6 4.1L0.9 5.8' stroke='#fff' stroke-width='0.6' opacity='0.3'/><path d='M0.8 1.9L5.1 6.2M1.9 0.8L6.2 5.1' stroke='#000' stroke-width='0.45' opacity='0.35'/><path d='M1.2 1L6 5.8' stroke='#fff' stroke-width='0.9' opacity='0.42'/></g>",
);
/** Toile aida : quatre fils par case, un trou a chaque coin */
const AIDA = tile(
  "<rect width='7' height='7' fill='#efe5cd'/><path d='M1.8 0V7M3.5 0V7M5.2 0V7' stroke='#d9caa8' stroke-width='0.4'/><path d='M0 1.8H7M0 3.5H7M0 5.2H7' stroke='#fbf5e4' stroke-width='0.5'/><g fill='#8d774f'><circle r='0.95'/><circle cx='7' r='0.95'/><circle cy='7' r='0.95'/><circle cx='7' cy='7' r='0.95'/></g>",
);
/** Petite croix des lettres, une par pixel de police */
const LETTER = tile("<rect width='7' height='7' fill='#b3122c' opacity='0.72'/><path d='M0.8 0.8L6.2 6.2M6.2 0.8L0.8 6.2' stroke='#b3122c' stroke-width='3' stroke-linecap='round'/><path d='M0.9 0.5L6.4 6' stroke='#ff8d94' stroke-width='0.9' stroke-linecap='round' opacity='0.8'/>");

/** Bord bas pas fini : 20 colonnes x 3 rangs, de moins en moins de points */
const RAGGED = (() => {
  const r = rng(58);
  let d = "";
  for (let x = 0; x < 20; x++) {
    const h = Math.floor(r() * 3.6);
    for (let y = 0; y < 3; y++) if (y < h && !(y > 0 && r() < 0.2)) d += `M${x} ${y}h1v1h-1z`;
  }
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 3' width='140' height='21' shape-rendering='crispEdges'><path d='${d}'/></svg>`);
})();

/** Frise : coeurs et losanges, 50 cases de large, 5 de haut (case 4.4 u) */
const FRIEZE = (() => {
  const rows = [".X.X......", "XXXXX..o..", "XXXXX.ooo.", ".XXX...o..", "..X......."];
  const put = (ch: string, a: boolean) => {
    let d = "";
    for (let k = 0; k < 5; k++)
      rows.forEach((row, y) =>
        [...row].forEach((c, x) => {
          if (c !== ch) return;
          const X = (k * 10 + x) * 7;
          const Y = y * 7;
          d += a ? `M${X + 1.1} ${Y + 1.1}l4.8 4.8` : `M${X + 5.9} ${Y + 1.1}l-4.8 4.8`;
        }),
      );
    return d;
  };
  const stitch = (ch: string, dark: string, mid: string, light: string) =>
    `<path d='${put(ch, false)}' stroke='${dark}' stroke-width='2.5'/><path d='${put(ch, true)}' stroke='${mid}' stroke-width='2.6'/><path d='${put(ch, true)}' stroke='${light}' stroke-width='0.7' transform='translate(0.3 -0.35)'/>`;
  return dataSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 350 35' width='700' height='70'><g fill='none' stroke-linecap='round'>${stitch("X", "#8d0d22", "#c9183a", "#ff8d94")}${stitch("o", "#1d4a37", "#2f7a5b", "#9ad9b6")}</g></svg>`);
})();

/** Mosaique : un point au centre de chaque case, dilate a la taille de la case ; r : demi-case */
function Mosaic({ id, r }: { id: string; r: number }) {
  const c = r * 2 + 1;
  const steps = "0.04 0.2 0.34 0.48 0.62 0.76 0.88 1";
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      {/* Les traits sont plus fins qu'une case : on les epaissit, et on appuie les demi-teintes */}
      <feMorphology in="SourceGraphic" operator="erode" radius={Math.max(1, c * 0.2)} result="e" />
      <feGaussianBlur in="e" stdDeviation={c * 0.2} result="b" />
      <feComponentTransfer in="b" result="g">
        <feFuncR type="gamma" exponent="1.3" amplitude="1.06" />
        <feFuncG type="gamma" exponent="1.3" amplitude="1.06" />
        <feFuncB type="gamma" exponent="1.3" amplitude="1.06" />
      </feComponentTransfer>
      <feColorMatrix in="g" type="saturate" values="1.4" result="s" />
      <feComponentTransfer in="s" result="q">
        <feFuncR type="discrete" tableValues={steps} />
        <feFuncG type="discrete" tableValues={steps} />
        <feFuncB type="discrete" tableValues={steps} />
      </feComponentTransfer>
      <feFlood x={r} y={r} width="1" height="1" floodColor="#000" result="dot" />
      <feComposite in="dot" in2="dot" operator="over" x="0" y="0" width={c} height={c} result="cell" />
      <feTile in="cell" result="grid" />
      <feComposite in="q" in2="grid" operator="in" result="pts" />
      <feMorphology in="pts" operator="dilate" radius={r} />
    </filter>
  );
}

export function CroixDefs(): ReactElement {
  return (
    <>
      <style>{`.sk-cx{--cx-strand:${STRAND};--cx-aida:${AIDA};--cx-letter:${LETTER};--cx-ragged:${RAGGED};--cx-frieze:${FRIEZE}}`}</style>
      <Mosaic id="cx-m7" r={3} />
      <Mosaic id="cx-m5" r={2} />
      <Mosaic id="cx-m3" r={1} />
      <linearGradient id="cx-steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.4" stopColor="#c9d0d8" />
        <stop offset="1" stopColor="#5d6672" />
      </linearGradient>
      <symbol id="cx-needle" viewBox="0 0 60 20" overflow="visible">
        <path d="M-60 16 C-34 22 -18 2 8 9.6" fill="none" stroke="#8d0d22" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M-60 15.6 C-34 21.6 -18 1.6 8 9.2" fill="none" stroke="#dc2a4a" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M4 10 C4 7.4 10 7.6 16 8.2 L60 10 L16 11.8 C10 12.4 4 12.6 4 10 Z M7 10 C7 11 12 10.8 14 10 C12 9.2 7 9 7 10 Z" fillRule="evenodd" fill="url(#cx-steel)" stroke="#4b535e" strokeWidth="0.35" />
      </symbol>
    </>
  );
}

export function Croix({ card }: P) {
  return (
    <div className="sk sk-cx">
      <i className="cx-aida" />
      <div className="cx-work">
        <Win x={0} y={0} w={220} h={307} className="cx-photo">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="cx-strand" />
      </div>
      <i className="cx-frieze" />
      <svg className="cx-needle" viewBox="0 0 60 20" aria-hidden>
        <use href="#cx-needle" width="60" height="20" />
      </svg>
      <i className="cx-rake" />
      <div className="cx-text">
        <div className="cx-name fr-line" style={{ fontSize: fit(card.name, 1.75, 11, 0.86) }}>
          {card.name}
        </div>
        <div className="cx-line">
          <span className="cx-anime fr-line">{card.anime || "—"}</span>
          <span className="cx-rank">{rankTxt(card.rank)}</span>
        </div>
      </div>
    </div>
  );
}
